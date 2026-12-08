import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { PlanId } from './plans';
import type { OgCardParams } from './templates';

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  plan: PlanId;
  signingSecret: string;
  apiKey: string;
  billingCustomerId?: string;
  createdAt: string;
}

export interface SavedTemplate {
  id: string;
  userId: string;
  name: string;
  params: OgCardParams;
  allowUnsignedPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

interface StoreData {
  users: User[];
  templates: SavedTemplate[];
  usage: Record<string, number>;
  processedWebhooks: string[];
}

function getDataFilePath(): string {
  const dir = process.env.OGFORGE_DATA_DIR || path.join(process.cwd(), 'data');
  return path.join(dir, 'ogforge.json');
}

function emptyStore(): StoreData {
  return {
    users: [],
    templates: [],
    usage: {},
    processedWebhooks: [],
  };
}

function readStore(): StoreData {
  const filePath = getDataFilePath();
  if (!fs.existsSync(filePath)) {
    return emptyStore();
  }
  const raw = fs.readFileSync(filePath, 'utf8');
  if (!raw.trim()) {
    return emptyStore();
  }
  const parsed = JSON.parse(raw) as Partial<StoreData>;
  return {
    users: Array.isArray(parsed.users) ? parsed.users : [],
    templates: Array.isArray(parsed.templates) ? parsed.templates : [],
    usage: parsed.usage && typeof parsed.usage === 'object' ? parsed.usage : {},
    processedWebhooks: Array.isArray(parsed.processedWebhooks)
      ? parsed.processedWebhooks
      : [],
  };
}

function writeStore(data: StoreData): void {
  const filePath = getDataFilePath();
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const serialized = JSON.stringify(data, null, 2);
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;

  try {
    fs.writeFileSync(tmpPath, serialized, 'utf8');
    fs.renameSync(tmpPath, filePath);
  } catch {
    // Windows fallback when destination file is briefly locked by AV/indexer
    try {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    } catch {
      // ignore cleanup error
    }
    fs.writeFileSync(filePath, serialized, 'utf8');
  }
}

export function getMonthKey(date = new Date()): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function randomSecret(prefix: string, bytes = 24): string {
  return `${prefix}_${crypto.randomBytes(bytes).toString('hex')}`;
}

export function createUser(input: {
  email: string;
  passwordHash: string;
  plan?: PlanId;
}): User {
  const data = readStore();
  const normalizedEmail = input.email.trim().toLowerCase();
  if (data.users.some((u) => u.email === normalizedEmail)) {
    throw new Error('EMAIL_EXISTS');
  }

  const user: User = {
    id: `usr_${crypto.randomBytes(8).toString('hex')}`,
    email: normalizedEmail,
    passwordHash: input.passwordHash,
    plan: input.plan ?? 'free',
    signingSecret: randomSecret('ogsec', 20),
    apiKey: randomSecret('ogk', 16),
    createdAt: new Date().toISOString(),
  };

  data.users.push(user);
  writeStore(data);
  return user;
}

export function findUserByEmail(email: string): User | undefined {
  const normalized = email.trim().toLowerCase();
  return readStore().users.find((u) => u.email === normalized);
}

export function findUserById(id: string): User | undefined {
  return readStore().users.find((u) => u.id === id);
}

export function findUserByApiKey(apiKey: string): User | undefined {
  return readStore().users.find((u) => u.apiKey === apiKey);
}

export function updateUserPlan(
  userId: string,
  plan: PlanId,
  billingCustomerId?: string
): User | undefined {
  const data = readStore();
  const idx = data.users.findIndex((u) => u.id === userId);
  if (idx === -1) return undefined;

  data.users[idx] = {
    ...data.users[idx],
    plan,
    ...(billingCustomerId ? { billingCustomerId } : {}),
  };
  writeStore(data);
  return data.users[idx];
}

export function rotateUserSecret(userId: string): User | undefined {
  const data = readStore();
  const idx = data.users.findIndex((u) => u.id === userId);
  if (idx === -1) return undefined;

  data.users[idx] = {
    ...data.users[idx],
    signingSecret: randomSecret('ogsec', 20),
    apiKey: randomSecret('ogk', 16),
  };
  writeStore(data);
  return data.users[idx];
}

export function listTemplatesByUser(userId: string): SavedTemplate[] {
  return readStore()
    .templates.filter((t) => t.userId === userId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function createTemplate(input: {
  userId: string;
  name: string;
  params: OgCardParams;
  allowUnsignedPublic?: boolean;
}): SavedTemplate {
  const data = readStore();
  const now = new Date().toISOString();
  const tpl: SavedTemplate = {
    id: `tpl_${crypto.randomBytes(6).toString('hex')}`,
    userId: input.userId,
    name: input.name.trim().slice(0, 60) || 'Untitled Template',
    params: input.params,
    allowUnsignedPublic: Boolean(input.allowUnsignedPublic),
    createdAt: now,
    updatedAt: now,
  };
  data.templates.push(tpl);
  writeStore(data);
  return tpl;
}

export function getTemplateById(id: string): SavedTemplate | undefined {
  return readStore().templates.find((t) => t.id === id);
}

export function updateTemplate(
  id: string,
  userId: string,
  patch: Partial<Pick<SavedTemplate, 'name' | 'params' | 'allowUnsignedPublic'>>
): SavedTemplate | undefined {
  const data = readStore();
  const idx = data.templates.findIndex((t) => t.id === id && t.userId === userId);
  if (idx === -1) return undefined;

  const existing = data.templates[idx];
  data.templates[idx] = {
    ...existing,
    ...(patch.name !== undefined ? { name: patch.name.trim().slice(0, 60) || existing.name } : {}),
    ...(patch.params !== undefined ? { params: patch.params } : {}),
    ...(patch.allowUnsignedPublic !== undefined
      ? { allowUnsignedPublic: patch.allowUnsignedPublic }
      : {}),
    updatedAt: new Date().toISOString(),
  };
  writeStore(data);
  return data.templates[idx];
}

export function deleteTemplate(id: string, userId: string): boolean {
  const data = readStore();
  const prevLen = data.templates.length;
  data.templates = data.templates.filter((t) => !(t.id === id && t.userId === userId));
  if (data.templates.length === prevLen) return false;
  writeStore(data);
  return true;
}

export function getMonthlyUsage(userId: string, monthKey = getMonthKey()): number {
  const data = readStore();
  return data.usage[`${userId}:${monthKey}`] ?? 0;
}

export function incrementMonthlyUsage(userId: string, monthKey = getMonthKey()): number {
  const data = readStore();
  const key = `${userId}:${monthKey}`;
  const next = (data.usage[key] ?? 0) + 1;
  data.usage[key] = next;
  writeStore(data);
  return next;
}

export function hasProcessedWebhook(eventId: string): boolean {
  return readStore().processedWebhooks.includes(eventId);
}

export function markWebhookProcessed(eventId: string): void {
  const data = readStore();
  if (!data.processedWebhooks.includes(eventId)) {
    data.processedWebhooks.push(eventId);
    if (data.processedWebhooks.length > 1000) {
      data.processedWebhooks = data.processedWebhooks.slice(-1000);
    }
    writeStore(data);
  }
}
