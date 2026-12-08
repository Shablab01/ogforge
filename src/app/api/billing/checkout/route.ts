import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import {
  createPaddleCheckoutTransaction,
  getPaddlePriceId,
  isPaidPlanId,
} from '@/lib/billing';
import { updateUserPlan } from '@/lib/store';

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Please sign in to upgrade' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { planId?: unknown };
    if (!isPaidPlanId(body.planId)) {
      return NextResponse.json({ error: 'Invalid plan selected' }, { status: 400 });
    }
    const planId = body.planId;

    const hasPaddle =
      Boolean(process.env.PADDLE_API_KEY?.trim()) && Boolean(getPaddlePriceId(planId));

    if (hasPaddle) {
      const session = await createPaddleCheckoutTransaction({
        userId: user.id,
        planId,
      });
      return NextResponse.json({ url: session.url, transactionId: session.transactionId });
    }

    if (process.env.BILLING_MODE === 'demo' && process.env.NODE_ENV !== 'production') {
      updateUserPlan(user.id, planId);
      return NextResponse.json({
        demoUpgraded: true,
        plan: planId,
        url: '/dashboard?upgraded=1',
      });
    }

    return NextResponse.json(
      {
        error:
          'Live payments are not configured yet. Configure Paddle credentials to enable checkout.',
      },
      { status: 503 }
    );
  } catch (err) {
    console.error('Checkout error:', err);
    return NextResponse.json({ error: 'Failed to initiate checkout' }, { status: 500 });
  }
}
