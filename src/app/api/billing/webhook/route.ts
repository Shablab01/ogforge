import { NextRequest, NextResponse } from 'next/server';
import {
  handleStripeEvent,
  verifyStripeWebhookSignature,
  type StripeEventPayload,
} from '@/lib/billing';

export async function POST(request: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!secret) {
    return NextResponse.json(
      { error: 'Stripe webhook secret not configured' },
      { status: 503 }
    );
  }

  const sigHeader = request.headers.get('stripe-signature') || '';
  const rawBody = await request.text();

  if (!verifyStripeWebhookSignature(rawBody, sigHeader, secret)) {
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 400 });
  }

  try {
    const event = JSON.parse(rawBody) as StripeEventPayload;
    const result = handleStripeEvent(event);
    return NextResponse.json({ received: true, ...result });
  } catch (err) {
    console.error('Webhook parse error:', err);
    return NextResponse.json({ error: 'Malformed webhook payload' }, { status: 400 });
  }
}
