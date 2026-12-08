import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser, signOgUrlParams } from '@/lib/auth';
import { getTemplateById } from '@/lib/store';
import { generateMetaTags } from '@/lib/templates';

const SignOverridesSchema = z.object({
  template: z.string().optional(),
  title: z.string().max(120).optional(),
  subtitle: z.string().max(220).optional(),
  badge: z.string().max(40).optional(),
  domain: z.string().max(60).optional(),
  author: z.string().max(50).optional(),
  accent: z.string().optional(),
  theme: z.enum(['dark', 'light']).optional(),
  logo: z.string().max(4).optional(),
});

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const tpl = getTemplateById(id);
  if (!tpl || tpl.userId !== user.id) {
    return NextResponse.json({ error: 'Template not found' }, { status: 404 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const parsed = SignOverridesSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid override parameters' }, { status: 400 });
    }

    const overrides = parsed.data;
    const sp = new URLSearchParams();
    sp.set('templateId', tpl.id);
    for (const [k, v] of Object.entries(overrides)) {
      if (typeof v === 'string' && v.trim().length > 0) {
        sp.set(k, v.trim());
      }
    }

    if (!tpl.allowUnsignedPublic) {
      const sig = signOgUrlParams(user.signingSecret, tpl.id, sp);
      sp.set('sig', sig);
    }

    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, '') ||
      new URL(request.url).origin;
    const path = `/api/og?${sp.toString()}`;
    const fullUrl = `${baseUrl}${path}`;

    const meta = generateMetaTags({
      imageUrl: fullUrl,
      title: overrides.title || tpl.params.title,
      subtitle: overrides.subtitle || tpl.params.subtitle,
      domain: overrides.domain || tpl.params.domain,
    });

    return NextResponse.json({
      path,
      url: fullUrl,
      meta,
    });
  } catch (err) {
    console.error('Sign template error:', err);
    return NextResponse.json({ error: 'Failed to sign URL' }, { status: 500 });
  }
}
