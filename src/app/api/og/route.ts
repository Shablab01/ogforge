import { ImageResponse } from 'next/og';
import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser, verifyOgUrlSignature } from '@/lib/auth';
import { renderOgCardElement } from '@/lib/og-renderer';
import { PLANS } from '@/lib/plans';
import {
  findUserByApiKey,
  findUserById,
  getMonthlyUsage,
  getTemplateById,
  incrementMonthlyUsage,
} from '@/lib/store';
import { parseOgParams } from '@/lib/templates';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const sp = url.searchParams;
    const templateId = sp.get('templateId')?.trim();
    const isDownload = sp.get('download') === '1';

    let params = parseOgParams(sp);
    let watermark = true;

    if (templateId) {
      const saved = getTemplateById(templateId);
      if (!saved) {
        return NextResponse.json({ error: 'Template not found' }, { status: 404 });
      }

      const owner = findUserById(saved.userId);
      if (!owner) {
        return NextResponse.json({ error: 'Template owner not found' }, { status: 404 });
      }

      const sig = sp.get('sig')?.trim();
      const apiKey = sp.get('key')?.trim();
      const sessionUser = await getCurrentUser();

      const authorizedBySig = sig
        ? verifyOgUrlSignature(owner.signingSecret, saved.id, sp, sig)
        : false;
      const authorizedByKey = apiKey ? findUserByApiKey(apiKey)?.id === owner.id : false;
      const authorizedBySession = sessionUser?.id === owner.id;
      const authorizedPublic = saved.allowUnsignedPublic;

      if (
        !authorizedBySig &&
        !authorizedByKey &&
        !authorizedBySession &&
        !authorizedPublic
      ) {
        return NextResponse.json(
          { error: 'Invalid or missing URL signature for dynamic template' },
          { status: 403 }
        );
      }

      const plan = PLANS[owner.plan];
      const used = getMonthlyUsage(owner.id);
      if (used >= plan.monthlyRenders) {
        return NextResponse.json(
          {
            error: `Monthly render quota (${plan.monthlyRenders}) exceeded. Upgrade your plan.`,
          },
          { status: 429 }
        );
      }

      incrementMonthlyUsage(owner.id);
      params = parseOgParams(sp, saved.params);
      watermark = plan.watermark;
    } else {
      const sessionUser = await getCurrentUser();
      if (sessionUser) {
        watermark = PLANS[sessionUser.plan].watermark;
      }
    }

    const headers: Record<string, string> = {
      'Cache-Control': templateId
        ? 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400'
        : 'public, max-age=86400, s-maxage=31536000, stale-while-revalidate=86400',
    };
    if (isDownload) {
      headers['Content-Disposition'] = `attachment; filename="ogforge-${params.template}.png"`;
    }

    return new ImageResponse(renderOgCardElement(params, { watermark }), {
      width: 1200,
      height: 630,
      headers,
    });
  } catch (err) {
    console.error('OG render error:', err);
    return NextResponse.json({ error: 'Failed to render Open Graph card' }, { status: 400 });
  }
}
