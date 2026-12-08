import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  getPaddleApiBaseUrl,
  handlePaddleEvent,
  verifyPaddleWebhookSignature,
} from './billing';
import { createUser, findUserById, hasProcessedWebhook } from './store';

describe('paddle billing & webhook security', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ogforge-billing-'));
    process.env.OGFORGE_DATA_DIR = tmpDir;
  });

  afterEach(() => {
    delete process.env.OGFORGE_DATA_DIR;
    delete process.env.PADDLE_ENV;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('selects sandbox or production Paddle API base URL', () => {
    expect(getPaddleApiBaseUrl()).toBe('https://api.paddle.com');
    process.env.PADDLE_ENV = 'sandbox';
    expect(getPaddleApiBaseUrl()).toBe('https://sandbox-api.paddle.com');
  });

  it('verifies valid Paddle-Signature HMAC-SHA256 headers and rejects stale or tampered payloads', () => {
    const secret = 'pdl_ntfset_test_secret_123';
    const rawBody = JSON.stringify({ event_id: 'evt_1', event_type: 'transaction.completed' });
    const now = 1_750_000_000;
    const h1 = crypto
      .createHmac('sha256', secret)
      .update(`${now}:${rawBody}`, 'utf8')
      .digest('hex');

    const header = `ts=${now};h1=${h1}`;
    expect(verifyPaddleWebhookSignature(rawBody, header, secret, 300, now + 10)).toBe(true);
    expect(verifyPaddleWebhookSignature(rawBody, header, secret, 300, now + 600)).toBe(false);
    expect(verifyPaddleWebhookSignature(`${rawBody} `, header, secret, 300, now)).toBe(false);
    expect(verifyPaddleWebhookSignature(rawBody, `ts=${now};h1=deadbeef`, secret, 300, now)).toBe(
      false
    );
  });

  it('processes transaction.completed idempotently and upgrades user plan', () => {
    const user = createUser({ email: 'buyer@acme.dev', passwordHash: 'a:b' });

    const event = {
      event_id: 'evt_paddle_upgrade_1',
      event_type: 'transaction.completed',
      data: {
        id: 'txn_01abc',
        customer_id: 'ctm_paddle_999',
        custom_data: {
          userId: user.id,
          planId: 'founder_pass',
        },
      },
    };

    const first = handlePaddleEvent(event);
    expect(first).toEqual({ handled: true, reason: 'upgraded' });
    expect(findUserById(user.id)?.plan).toBe('founder_pass');
    expect(findUserById(user.id)?.billingCustomerId).toBe('ctm_paddle_999');
    expect(hasProcessedWebhook('evt_paddle_upgrade_1')).toBe(true);

    // Duplicate delivery is ignored idempotently
    const second = handlePaddleEvent(event);
    expect(second).toEqual({ handled: true, reason: 'already_processed' });
  });
});
