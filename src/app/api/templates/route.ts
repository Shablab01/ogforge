import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/auth';
import { PLANS } from '@/lib/plans';
import { createTemplate, listTemplatesByUser } from '@/lib/store';
import { OgCardParamsSchema } from '@/lib/templates';

const CreateTemplateSchema = z.object({
  name: z.string().trim().min(1, 'Template name is required').max(60),
  params: OgCardParamsSchema,
  allowUnsignedPublic: z.boolean().optional(),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const templates = listTemplatesByUser(user.id);
  return NextResponse.json({ templates });
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = CreateTemplateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid template payload' },
        { status: 400 }
      );
    }

    const existing = listTemplatesByUser(user.id);
    const limit = PLANS[user.plan].maxTemplates;
    if (existing.length >= limit) {
      return NextResponse.json(
        {
          error: `Your ${PLANS[user.plan].name} plan allows up to ${limit} saved templates. Upgrade to save more.`,
        },
        { status: 403 }
      );
    }

    const template = createTemplate({
      userId: user.id,
      name: parsed.data.name,
      params: parsed.data.params,
      allowUnsignedPublic: parsed.data.allowUnsignedPublic,
    });

    return NextResponse.json({ template }, { status: 201 });
  } catch (err) {
    console.error('Create template error:', err);
    return NextResponse.json({ error: 'Failed to save template' }, { status: 500 });
  }
}
