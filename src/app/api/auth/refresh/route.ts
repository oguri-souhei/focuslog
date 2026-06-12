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
    // jti/exp を持たない旧形式トークンも無効扱いにして再ログインさせる
    if (!result || !result.jti || !result.exp) {
      const response = NextResponse.json({ error: 'Invalid refresh token' }, { status: 401 });
      clearAuthCookies(response);
      return response;
    }

    /**
     * NOTE: BlockList(RevokedToken)による盗難トークンの再利用検知
     * ローテーションで失効済みの jti が再度使われた = 旧トークンのコピーが
     * 使われた可能性が高い。401 で Cookie を破棄し再ログインを強制する。
     * (正規クライアントは常に最新のトークンを持つので失効済み jti を送らない)
     */
    const revoked = await prisma.revokedToken.findUnique({ where: { jti: result.jti } });
    if (revoked) {
      const response = NextResponse.json(
        { error: 'Refresh token has been revoked' },
        { status: 401 },
      );
      clearAuthCookies(response);
      return response;
    }

    const user = await prisma.user.findUnique({ where: { id: result.sub } });
    if (!user) {
      const response = NextResponse.json({ error: 'User not found' }, { status: 404 });
      clearAuthCookies(response);
      return response;
    }

    // 停止中ユーザーにはトークンを再発行しない(ログイン時の 403 と整合)
    if (user.suspendedAt) {
      const response = NextResponse.json({ error: 'Account suspended' }, { status: 403 });
      clearAuthCookies(response);
      return response;
    }

    const accessToken = await signAccessToken({
      sub: user.id,
      email: user.email,
      systemRole: user.systemRole,
    });
    const newRefreshToken = await signRefreshToken(user.id);

    // ローテーション: 旧トークンの jti を BlockList へ登録して失効させる
    // (並行リクエストで同じ jti が insert されても skipDuplicates でエラーにしない)
    await prisma.revokedToken.createMany({
      data: [{ jti: result.jti, expiresAt: new Date(result.exp * 1000) }],
      skipDuplicates: true,
    });

    const response = NextResponse.json({ ok: true });
    setAuthCookies(response, { accessToken, refreshToken: newRefreshToken });
    return response;
  } catch (error) {
    console.error('Refresh error: ', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
