import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { handleStripeEvent, verifyStripeWebhookSignature } from './billing';
import { createUser, findUserById, hasProcessedWebhook } from './store';

describe('stripe billing & webhook security', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ogforge-billing-'));
    process.env.OGFORGE_DATA_DIR = tmpDir;
  });

  afterEach(() => {
    delete process.env.OGFORGE_DATA_DIR;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('verifies valid Stripe HMAC-SHA256 signatures and rejects stale or tampered payloads', () => {
    const secret = 'whsec_test_secret_123';
    const rawBody = JSON.stringify({ id: 'evt_1', type: 'checkout.session.completed' });
    const now = 1_750_000_000;
    const v1 = crypto
      .createHmac('sha256', secret)
      .update(`${now}.${rawBody}`, 'utf8')
      .digest('hex');

    const header = `t=${now},v1=${v1}`;
    expect(verifyStripeWebhookSignature(rawBody, header, secret, 300, now + 10)).toBe(true);
    expect(verifyStripeWebhookSignature(rawBody, header, secret, 300, now + 600)).toBe(false);
    expect(verifyStripeWebhookSignature(`${rawBody} `, header, secret, 300, now)).toBe(false);
    expect(verifyStripeWebhookSignature(rawBody, `t=${now},v1=deadbeef`, secret, 300, now)).toBe(
      false
    );
  });

  it('processes checkout.session.completed idempotently and upgrades user plan', () => {
    const user = createUser({ email: 'buyer@acme.dev', passwordHash: 'a:b' });

    const event = {
      id: 'evt_upgrade_1',
      type: 'checkout.session.completed',
      data: {
        object: {
          customer: 'cus_stripe_999',
          metadata: {
            userId: user.id,
            planId: 'founder_pass',
          },
        },
      },
    };

    const first = handleStripeEvent(event);
    expect(first).toEqual({ handled: true, reason: 'upgraded' });
    expect(findUserById(user.id)?.plan).toBe('founder_pass');
    expect(findUserById(user.id)?.stripeCustomerId).toBe('cus_stripe_999');
    expect(hasProcessedWebhook('evt_upgrade_1')).toBe(true);

    // Duplicate delivery is ignored idempotently
    const second = handleStripeEvent(event);
    expect(second).toEqual({ handled: true, reason: 'already_processed' });
  });
});
