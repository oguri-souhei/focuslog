import { type NextRequest, NextResponse } from 'next/server';
import { clearAuthCookies } from '@/features/auth/lib/cookies';

export async function POST(_request: NextRequest) {
  try {
    const response = NextResponse.json({ ok: true });
    clearAuthCookies(response);
    return response;
  } catch (error) {
    console.error('Refresh error: ', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
