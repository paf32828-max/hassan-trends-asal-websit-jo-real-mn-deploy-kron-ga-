import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin, sanitizeUrl, verifyMutationOrigin } from '@/lib/auth';
import { getSiteSettings, updateSiteSettings } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;
  const settings = await getSiteSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const patch: Record<string, unknown> = {};
  const stringFields = [
    'siteName',
    'tagline',
    'logoText',
    'contactEmail',
    'contactPhone',
    'whatsappNumber',
    'contactAddress',
    'supportHours',
    'seoTitle',
    'seoDescription',
    'maintenanceMessage',
  ];

  for (const field of stringFields) {
    if (typeof body[field] === 'string') {
      patch[field] = (body[field] as string).trim().slice(0, 400);
    }
  }

  if (typeof body.logoImageUrl === 'string') {
    patch.logoImageUrl = sanitizeUrl(body.logoImageUrl);
  }
  if (typeof body.maintenanceMode === 'boolean') {
    patch.maintenanceMode = body.maintenanceMode;
  }
  if (body.socialLinks && typeof body.socialLinks === 'object') {
    const raw = body.socialLinks as Record<string, unknown>;
    patch.socialLinks = {
      facebook: typeof raw.facebook === 'string' ? sanitizeUrl(raw.facebook) : '',
      instagram: typeof raw.instagram === 'string' ? sanitizeUrl(raw.instagram) : '',
      twitter: typeof raw.twitter === 'string' ? sanitizeUrl(raw.twitter) : '',
      youtube: typeof raw.youtube === 'string' ? sanitizeUrl(raw.youtube) : '',
    };
  }

  const settings = await updateSiteSettings(patch);
  return NextResponse.json({ ok: true, settings });
}
