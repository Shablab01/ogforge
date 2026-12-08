import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { PLANS, type PlanConfig } from './plans';
import { findUserById, getMonthlyUsage, type User } from './store';

export const SESSION_COOKIE_NAME = 'ogforge_session';

const OVERRIDE_KEYS = [
  'template',
  'title',
  'subtitle',
  'badge',
  'domain',
  'author',
  'accent',
  'theme',
  'logo',
] as const;

function getAppSecret(): string {
  return process.env.APP_SECRET || 'ogforge-dev-secret-change-in-prod';
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const expected = Buffer.from(keyHex, 'hex');
  const actual = crypto.scryptSync(password, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

export function createSessionToken(userId: string, ttlSeconds = 60 * 60 * 24 * 14): string {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payload = Buffer.from(JSON.stringify({ uid: userId, exp })).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getAppSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getAppSecret())
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      uid?: string;
      exp?: number;
    };
    if (!parsed.uid || typeof parsed.exp !== 'number') return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed.uid;
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;
    const userId = verifySessionToken(token);
    if (!userId) return null;
    return findUserById(userId) ?? null;
  } catch {
    return null;
  }
}

export function canonicalizeOgOverrides(
  overrides: Record<string, string | undefined | null> | URLSearchParams
): string {
  const entries: Array<[string, string]> = [];
  for (const key of OVERRIDE_KEYS) {
    const raw =
      overrides instanceof URLSearchParams ? overrides.get(key) : overrides[key];
    if (typeof raw === 'string' && raw.length > 0) {
      entries.push([key, raw]);
    }
  }
  entries.sort((a, b) => a[0].localeCompare(b[0]));
  return entries.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
}

export function signOgUrlParams(
  signingSecret: string,
  templateId: string,
  overrides: Record<string, string | undefined | null> | URLSearchParams
): string {
  const canonical = canonicalizeOgOverrides(overrides);
  const payload = `${templateId}:${canonical}`;
  return crypto
    .createHmac('sha256', signingSecret)
    .update(payload)
    .digest('hex')
    .slice(0, 24);
}

export function verifyOgUrlSignature(
  signingSecret: string,
  templateId: string,
  overrides: Record<string, string | undefined | null> | URLSearchParams,
  providedSig: string
): boolean {
  if (!providedSig || providedSig.length !== 24) return false;
  const expected = signOgUrlParams(signingSecret, templateId, overrides);
  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export interface PublicUserProfile {
  id: string;
  email: string;
  plan: User['plan'];
  planConfig: PlanConfig;
  apiKey: string;
  signingSecret: string;
  monthlyUsage: number;
  createdAt: string;
}

export function toPublicUser(user: User): PublicUserProfile {
  return {
    id: user.id,
    email: user.email,
    plan: user.plan,
    planConfig: PLANS[user.plan],
    apiKey: user.apiKey,
    signingSecret: user.signingSecret,
    monthlyUsage: getMonthlyUsage(user.id),
    createdAt: user.createdAt,
  };
}
