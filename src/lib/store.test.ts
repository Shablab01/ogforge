import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  createTemplate,
  createUser,
  deleteTemplate,
  findUserByEmail,
  getMonthlyUsage,
  getTemplateById,
  hasProcessedWebhook,
  incrementMonthlyUsage,
  listTemplatesByUser,
  markWebhookProcessed,
  rotateUserSecret,
  updateTemplate,
  updateUserPlan,
} from './store';
import { TEMPLATE_PRESETS } from './templates';

describe('file-backed store', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ogforge-store-'));
    process.env.OGFORGE_DATA_DIR = tmpDir;
  });

  afterEach(() => {
    delete process.env.OGFORGE_DATA_DIR;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('creates users, updates plans, and rotates secrets', () => {
    const user = createUser({
      email: 'Founder@Example.com',
      passwordHash: 'salt:hash',
    });

    expect(user.email).toBe('founder@example.com');
    expect(user.plan).toBe('free');
    expect(findUserByEmail('founder@example.com')?.id).toBe(user.id);

    expect(() =>
      createUser({ email: 'founder@example.com', passwordHash: 'x:y' })
    ).toThrow('EMAIL_EXISTS');

    const upgraded = updateUserPlan(user.id, 'pro_annual', 'ctm_123');
    expect(upgraded?.plan).toBe('pro_annual');
    expect(upgraded?.billingCustomerId).toBe('ctm_123');

    const rotated = rotateUserSecret(user.id);
    expect(rotated?.signingSecret).not.toBe(user.signingSecret);
    expect(rotated?.apiKey).not.toBe(user.apiKey);
  });

  it('creates, updates, lists, and deletes templates + tracks monthly usage & webhooks', () => {
    const user = createUser({ email: 'dev@ogforge.dev', passwordHash: 'a:b' });
    const tpl = createTemplate({
      userId: user.id,
      name: 'Blog Header',
      params: TEMPLATE_PRESETS['tech-blog'].defaults,
    });

    expect(listTemplatesByUser(user.id)).toHaveLength(1);
    expect(getTemplateById(tpl.id)?.name).toBe('Blog Header');

    const updated = updateTemplate(tpl.id, user.id, {
      name: 'Updated Blog Header',
      allowUnsignedPublic: true,
    });
    expect(updated?.allowUnsignedPublic).toBe(true);
    expect(updated?.name).toBe('Updated Blog Header');

    expect(getMonthlyUsage(user.id, '2026-12')).toBe(0);
    expect(incrementMonthlyUsage(user.id, '2026-12')).toBe(1);
    expect(incrementMonthlyUsage(user.id, '2026-12')).toBe(2);
    expect(getMonthlyUsage(user.id, '2026-12')).toBe(2);

    expect(hasProcessedWebhook('evt_1')).toBe(false);
    markWebhookProcessed('evt_1');
    expect(hasProcessedWebhook('evt_1')).toBe(true);

    expect(deleteTemplate(tpl.id, user.id)).toBe(true);
    expect(listTemplatesByUser(user.id)).toHaveLength(0);
  });
});
