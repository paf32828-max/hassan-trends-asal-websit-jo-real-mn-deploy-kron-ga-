import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin, verifyMutationOrigin } from '@/lib/auth';
import { getAdminPaymentMethods, updatePaymentMethod } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  const paymentMethods = await getAdminPaymentMethods();
  return NextResponse.json({ paymentMethods });
}

export async function PATCH(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  let body: {
    id?: unknown;
    label?: unknown;
    accountTitle?: unknown;
    accountNumber?: unknown;
    instructions?: unknown;
    isEnabled?: unknown;
    isVisible?: unknown;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const id = typeof body.id === 'string' ? body.id.trim() : '';
  if (!id) {
    return NextResponse.json({ error: 'Payment method ID is required.' }, { status: 400 });
  }

  const patch: Record<string, unknown> = {};
  if (typeof body.label === 'string' && body.label.trim().length > 0) {
    patch.label = body.label.trim().slice(0, 60);
  }
  if (typeof body.accountTitle === 'string') {
    patch.accountTitle = body.accountTitle.trim().slice(0, 80);
  }
  if (typeof body.accountNumber === 'string' && body.accountNumber.trim().length > 0) {
    patch.accountNumber = body.accountNumber.trim().slice(0, 40);
  }
  if (typeof body.instructions === 'string') {
    patch.instructions = body.instructions.trim().slice(0, 600);
  }
  if (typeof body.isEnabled === 'boolean') {
    patch.isEnabled = body.isEnabled;
  }
  if (typeof body.isVisible === 'boolean') {
    patch.isVisible = body.isVisible;
  }

  const updated = await updatePaymentMethod(id, patch);
  if (!updated) {
    return NextResponse.json({ error: 'Payment method not found.' }, { status: 404 });
  }

  return NextResponse.json({ ok: true, paymentMethod: updated });
}
