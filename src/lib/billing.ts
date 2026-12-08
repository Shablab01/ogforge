import crypto from 'node:crypto';
import type { PlanId } from './plans';
import {
  findUserById,
  hasProcessedWebhook,
  markWebhookProcessed,
  updateUserPlan,
} from './store';

export type PaidPlanId = 'pro_monthly' | 'pro_annual' | 'founder_pass';

export function isPaidPlanId(value: unknown): value is PaidPlanId {
  return value === 'pro_monthly' || value === 'pro_annual' || value === 'founder_pass';
}

export function getStripePriceId(planId: PaidPlanId): string | undefined {
  switch (planId) {
    case 'pro_monthly':
      return process.env.STRIPE_PRICE_PRO_MONTHLY?.trim() || undefined;
    case 'pro_annual':
      return process.env.STRIPE_PRICE_PRO_ANNUAL?.trim() || undefined;
    case 'founder_pass':
      return process.env.STRIPE_PRICE_FOUNDER_PASS?.trim() || undefined;
  }
}

export function verifyStripeWebhookSignature(
  rawBody: string,
  signatureHeader: string,
  secret: string,
  toleranceSeconds = 300,
  nowSeconds = Math.floor(Date.now() / 1000)
): boolean {
  if (!signatureHeader || !secret) return false;

  const parts = signatureHeader.split(',').map((p) => p.trim());
  let timestamp: number | null = null;
  const v1Signatures: string[] = [];

  for (const part of parts) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx);
    const val = part.slice(eqIdx + 1);
    if (key === 't') {
      const parsed = Number(val);
      if (Number.isFinite(parsed)) timestamp = parsed;
    } else if (key === 'v1' && val) {
      v1Signatures.push(val);
    }
  }

  if (timestamp === null || v1Signatures.length === 0) return false;
  if (Math.abs(nowSeconds - timestamp) > toleranceSeconds) return false;

  const signedPayload = `${timestamp}.${rawBody}`;
  const expectedHex = crypto
    .createHmac('sha256', secret)
    .update(signedPayload, 'utf8')
    .digest('hex');
  const expectedBuf = Buffer.from(expectedHex, 'utf8');

  return v1Signatures.some((sig) => {
    const sigBuf = Buffer.from(sig, 'utf8');
    if (sigBuf.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(sigBuf, expectedBuf);
  });
}

export interface StripeEventPayload {
  id: string;
  type: string;
  data?: {
    object?: {
      customer?: string;
      client_reference_id?: string;
      metadata?: Record<string, string | undefined>;
    };
  };
}

export function handleStripeEvent(event: StripeEventPayload): {
  handled: boolean;
  reason?: string;
} {
  if (!event.id || !event.type) {
    return { handled: false, reason: 'invalid_event' };
  }

  if (hasProcessedWebhook(event.id)) {
    return { handled: true, reason: 'already_processed' };
  }

  if (event.type === 'checkout.session.completed') {
    const obj = event.data?.object;
    const userId = obj?.metadata?.userId || obj?.client_reference_id;
    const planId = obj?.metadata?.planId;
    if (!userId || !isPaidPlanId(planId)) {
      return { handled: false, reason: 'missing_metadata' };
    }

    const user = findUserById(userId);
    if (!user) {
      return { handled: false, reason: 'user_not_found' };
    }

    updateUserPlan(user.id, planId as PlanId, obj?.customer);
    markWebhookProcessed(event.id);
    return { handled: true, reason: 'upgraded' };
  }

  markWebhookProcessed(event.id);
  return { handled: true, reason: 'ignored_event_type' };
}

export async function createStripeCheckoutSession(opts: {
  userId: string;
  email: string;
  planId: PaidPlanId;
  origin: string;
}): Promise<{ url: string }> {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  const priceId = getStripePriceId(opts.planId);
  if (!secretKey || !priceId) {
    throw new Error('STRIPE_NOT_CONFIGURED');
  }

  const mode = opts.planId === 'founder_pass' ? 'payment' : 'subscription';
  const body = new URLSearchParams({
    mode,
    'line_items[0][price]': priceId,
    'line_items[0][quantity]': '1',
    customer_email: opts.email,
    client_reference_id: opts.userId,
    'metadata[userId]': opts.userId,
    'metadata[planId]': opts.planId,
    success_url: `${opts.origin}/dashboard?upgraded=1`,
    cancel_url: `${opts.origin}/pricing?canceled=1`,
  });

  const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: body.toString(),
  });

  const data = (await res.json()) as { url?: string; error?: { message?: string } };
  if (!res.ok || !data.url) {
    throw new Error(data.error?.message || 'Stripe checkout creation failed');
  }

  return { url: data.url };
}
