import { describe, expect, it } from 'vitest';
import {
  createSessionToken,
  hashPassword,
  signOgUrlParams,
  verifyOgUrlSignature,
  verifyPassword,
  verifySessionToken,
} from './auth';

describe('auth & URL signing', () => {
  it('hashes and verifies passwords with timing-safe scrypt', () => {
    const hash = hashPassword('super-secret-password');
    expect(verifyPassword('super-secret-password', hash)).toBe(true);
    expect(verifyPassword('wrong-password', hash)).toBe(false);
    expect(verifyPassword('super-secret-password', 'malformed')).toBe(false);
  });

  it('creates and verifies HMAC session tokens and rejects tampering', () => {
    const token = createSessionToken('usr_123456', 3600);
    expect(verifySessionToken(token)).toBe('usr_123456');

    const tampered = `${token.slice(0, -1)}${token.endsWith('a') ? 'b' : 'a'}`;
    expect(verifySessionToken(tampered)).toBeNull();

    const expired = createSessionToken('usr_123456', -10);
    expect(verifySessionToken(expired)).toBeNull();
  });

  it('signs and verifies dynamic OG URL overrides canonically', () => {
    const secret = 'ogsec_test_secret_value';
    const sig = signOgUrlParams(secret, 'tpl_abc', {
      title: 'Hello World',
      theme: 'dark',
    });
    expect(sig).toHaveLength(24);

    // Order-independent verification
    const sp = new URLSearchParams('theme=dark&title=Hello+World&templateId=tpl_abc');
    expect(verifyOgUrlSignature(secret, 'tpl_abc', sp, sig)).toBe(true);

    // Tampered query param fails
    const tamperedSp = new URLSearchParams('theme=dark&title=Hacked&templateId=tpl_abc');
    expect(verifyOgUrlSignature(secret, 'tpl_abc', tamperedSp, sig)).toBe(false);

    // Wrong templateId fails
    expect(verifyOgUrlSignature(secret, 'tpl_other', sp, sig)).toBe(false);
  });
});
