import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, isAdminInitialized, isEnvAdminConfigured } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const [initialized, envConfigured] = await Promise.all([
    isAdminInitialized(),
    isEnvAdminConfigured(),
  ]);
  const session = getSessionFromRequest(req);
  const adminSession = session?.role === 'admin' ? { email: session.email, name: session.name } : null;

  return NextResponse.json({
    initialized,
    envConfigured,
    authenticated: Boolean(adminSession),
    admin: adminSession,
  });
}
