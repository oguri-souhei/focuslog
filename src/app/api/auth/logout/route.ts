import { type NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/shared/lib/prisma';
import { verifyRefreshToken } from '@/features/auth/lib/jwt';
import { clearAuthCookies } from '@/features/auth/lib/cookies';

export async function POST(request: NextRequest) {
  try {
    // リフレッシュトークンが有効なら jti を BlockList(RevokedToken)へ登録して真に無効化する
    // (Cookie 削除だけでは、コピーされたトークンが有効期限まで使えてしまう)
    const refreshToken = request.cookies.get('refresh_token')?.value;
    if (refreshToken) {
      const result = await verifyRefreshToken(refreshToken);
      if (result?.jti && result.exp) {
        await prisma.revokedToken.createMany({
          data: [{ jti: result.jti, expiresAt: new Date(result.exp * 1000) }],
          skipDuplicates: true,
        });
      }
    }

    // 検証の成否にかかわらず Cookie は削除して 200 を返す
    const response = NextResponse.json({ ok: true });
    clearAuthCookies(response);
    return response;
  } catch (error) {
    console.error('Logout error: ', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
