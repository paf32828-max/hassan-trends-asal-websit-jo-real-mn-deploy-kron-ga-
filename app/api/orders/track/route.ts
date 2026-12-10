import { NextRequest, NextResponse } from 'next/server';
import { findOrderByNumberAndEmail } from '@/lib/db/repository';

export async function POST(req: NextRequest) {
  let body: { orderNumber?: unknown; email?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const orderNumber = typeof body.orderNumber === 'string' ? body.orderNumber.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';

  if (!orderNumber || !email) {
    return NextResponse.json({ error: 'Order Reference ID and email address are required.' }, { status: 400 });
  }

  const order = await findOrderByNumberAndEmail(orderNumber, email);
  if (!order) {
    return NextResponse.json(
      {
        found: false,
        message:
          'No matching order was found. Note that courier tracking integrations and live affiliate order syncing are configured once merchant APIs and direct orders are active.',
      },
      { status: 404 }
    );
  }

  return NextResponse.json({ found: true, order });
}
