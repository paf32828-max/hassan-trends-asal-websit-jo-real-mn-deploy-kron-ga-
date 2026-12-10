import { NextResponse } from 'next/server';
import { getPublicPaymentMethods } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export async function GET() {
  const paymentMethods = await getPublicPaymentMethods();
  return NextResponse.json({ paymentMethods });
}
