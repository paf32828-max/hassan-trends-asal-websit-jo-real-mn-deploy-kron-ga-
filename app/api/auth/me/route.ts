import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, verifyMutationOrigin } from '@/lib/auth';
import { findUserById, updateUser } from '@/lib/db/repository';

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ user: null });
  }

  if (session.sub === 'env-admin') {
    return NextResponse.json({
      user: {
        id: 'env-admin',
        name: session.name,
        email: session.email,
        role: 'admin',
        wishlistProductIds: [],
        cartItems: [],
        savedAddresses: [],
      },
    });
  }

  const user = await findUserById(session.sub);
  if (!user) {
    return NextResponse.json({ user: null });
  }

  return NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      wishlistProductIds: user.wishlistProductIds,
      cartItems: user.cartItems,
      savedAddresses: user.savedAddresses,
    },
  });
}

export async function PATCH(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const session = getSessionFromRequest(req);
  if (!session || session.sub === 'env-admin') {
    return NextResponse.json({ error: 'Please sign in with a user account.' }, { status: 401 });
  }

  let body: { name?: unknown; savedAddresses?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const patch: Record<string, unknown> = {};
  if (typeof body.name === 'string' && body.name.trim().length >= 2) {
    patch.name = body.name.trim().slice(0, 80);
  }
  if (Array.isArray(body.savedAddresses)) {
    patch.savedAddresses = body.savedAddresses.slice(0, 10);
  }

  const updated = await updateUser(session.sub, patch);
  if (!updated) {
    return NextResponse.json({ error: 'User not found.' }, { status: 404 });
  }

  return NextResponse.json({
    ok: true,
    user: {
      id: updated.id,
      name: updated.name,
      email: updated.email,
      role: updated.role,
      savedAddresses: updated.savedAddresses,
    },
  });
}
