import { prisma } from '@/shared/lib/prisma';
import { type NextRequest, NextResponse } from 'next/server';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '@/features/auth/lib/jwt';
import { clearAuthCookies, setAuthCookies } from '@/features/auth/lib/cookies';

export async function POST(request: NextRequest) {
  try {
    const refreshToken = request.cookies.get('refresh_token')?.value;
    if (!refreshToken) {
      return NextResponse.json({ error: 'Refresh token is not found' }, { status: 401 });
    }

    const result = await verifyRefreshToken(refreshToken);
    if (!result) {
      const response = NextResponse.json({ error: 'Invalid refresh token' }, { status: 401 });
      clearAuthCookies(response);
      return response;
    }

    const user = await prisma.user.findUnique({ where: { id: result.sub } });
    if (!user) {
      const response = NextResponse.json({ error: 'User not found' }, { status: 404 });
      clearAuthCookies(response);
      return response;
    }

    const accessToken = await signAccessToken({
      sub: user.id,
      email: user.email,
      systemRole: user.systemRole,
    });
    const newRefreshToken = await signRefreshToken(user.id);

    const response = NextResponse.json({ ok: true });
    setAuthCookies(response, { accessToken, refreshToken: newRefreshToken });
    return response;
  } catch (error) {
    console.error('Refresh error: ', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
