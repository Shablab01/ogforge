import { NextRequest, NextResponse } from 'next/server';
import {
  handlePaddleEvent,
  verifyPaddleWebhookSignature,
  type PaddleWebhookEvent,
} from '@/lib/billing';

export async function POST(request: NextRequest) {
  const secret = process.env.PADDLE_WEBHOOK_SECRET?.trim();
  if (!secret) {
    return NextResponse.json(
      { error: 'Paddle webhook secret not configured' },
      { status: 503 }
    );
  }

  const sigHeader = request.headers.get('paddle-signature') || '';
  const rawBody = await request.text();

  if (!verifyPaddleWebhookSignature(rawBody, sigHeader, secret)) {
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 400 });
  }

  try {
    const event = JSON.parse(rawBody) as PaddleWebhookEvent;
    const result = handlePaddleEvent(event);
    return NextResponse.json({ received: true, ...result });
  } catch (err) {
    console.error('Webhook parse error:', err);
    return NextResponse.json({ error: 'Malformed webhook payload' }, { status: 400 });
  }
}
