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

export function getPaddleApiBaseUrl(): string {
  return process.env.PADDLE_ENV?.trim().toLowerCase() === 'sandbox'
    ? 'https://sandbox-api.paddle.com'
    : 'https://api.paddle.com';
}

export function getPaddlePriceId(planId: PaidPlanId): string | undefined {
  switch (planId) {
    case 'pro_monthly':
      return process.env.PADDLE_PRICE_PRO_MONTHLY?.trim() || undefined;
    case 'pro_annual':
      return process.env.PADDLE_PRICE_PRO_ANNUAL?.trim() || undefined;
    case 'founder_pass':
      return process.env.PADDLE_PRICE_FOUNDER_PASS?.trim() || undefined;
  }
}

export function verifyPaddleWebhookSignature(
  rawBody: string,
  signatureHeader: string,
  secret: string,
  toleranceSeconds = 300,
  nowSeconds = Math.floor(Date.now() / 1000)
): boolean {
  if (!signatureHeader || !secret) return false;

  const parts = signatureHeader.split(';').map((p) => p.trim());
  let timestamp: number | null = null;
  const h1Signatures: string[] = [];

  for (const part of parts) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx);
    const val = part.slice(eqIdx + 1);
    if (key === 'ts') {
      const parsed = Number(val);
      if (Number.isFinite(parsed)) timestamp = parsed;
    } else if (key === 'h1' && val) {
      h1Signatures.push(val);
    }
  }

  if (timestamp === null || h1Signatures.length === 0) return false;
  if (Math.abs(nowSeconds - timestamp) > toleranceSeconds) return false;

  const signedPayload = `${timestamp}:${rawBody}`;
  const expectedHex = crypto
    .createHmac('sha256', secret)
    .update(signedPayload, 'utf8')
    .digest('hex');
  const expectedBuf = Buffer.from(expectedHex, 'utf8');

  return h1Signatures.some((sig) => {
    const sigBuf = Buffer.from(sig, 'utf8');
    if (sigBuf.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(sigBuf, expectedBuf);
  });
}

export interface PaddleWebhookEvent {
  event_id: string;
  event_type: string;
  data?: {
    id?: string;
    customer_id?: string;
    custom_data?: Record<string, string | undefined>;
  };
}

export function handlePaddleEvent(event: PaddleWebhookEvent): {
  handled: boolean;
  reason?: string;
} {
  if (!event.event_id || !event.event_type) {
    return { handled: false, reason: 'invalid_event' };
  }

  if (hasProcessedWebhook(event.event_id)) {
    return { handled: true, reason: 'already_processed' };
  }

  if (event.event_type === 'transaction.completed') {
    const obj = event.data;
    const userId = obj?.custom_data?.userId;
    const planId = obj?.custom_data?.planId;
    if (!userId || !isPaidPlanId(planId)) {
      return { handled: false, reason: 'missing_metadata' };
    }

    const user = findUserById(userId);
    if (!user) {
      return { handled: false, reason: 'user_not_found' };
    }

    updateUserPlan(user.id, planId as PlanId, obj?.customer_id);
    markWebhookProcessed(event.event_id);
    return { handled: true, reason: 'upgraded' };
  }

  markWebhookProcessed(event.event_id);
  return { handled: true, reason: 'ignored_event_type' };
}

export async function createPaddleCheckoutTransaction(opts: {
  userId: string;
  planId: PaidPlanId;
}): Promise<{ url: string; transactionId: string }> {
  const apiKey = process.env.PADDLE_API_KEY?.trim();
  const priceId = getPaddlePriceId(opts.planId);
  if (!apiKey || !priceId) {
    throw new Error('PADDLE_NOT_CONFIGURED');
  }

  const res = await fetch(`${getPaddleApiBaseUrl()}/transactions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      items: [{ price_id: priceId, quantity: 1 }],
      collection_mode: 'automatic',
      custom_data: {
        userId: opts.userId,
        planId: opts.planId,
      },
    }),
  });

  const json = (await res.json()) as {
    data?: { id?: string; checkout?: { url?: string } };
    error?: { detail?: string };
  };
  const url = json.data?.checkout?.url;
  const transactionId = json.data?.id;
  if (!res.ok || !url || !transactionId) {
    throw new Error(json.error?.detail || 'Paddle checkout creation failed');
  }

  return { url, transactionId };
}
