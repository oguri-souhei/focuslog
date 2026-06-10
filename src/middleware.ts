// 認証ガード(Edge Runtime)
// 詳細: ../Study/Front-End-Lv2/ForcusLog/要件定義.md 「7. アーキテクチャ」
import { NextResponse, type NextRequest } from 'next/server';
import { verifyAccessToken } from '@/features/auth/lib/jwt';

const PUBLIC_PATHS = ['/login', '/signup', '/u/', '/api/auth'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 公開ページはスキップ
  if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  // ルートも公開(LP)として扱う場合は調整
  const accessToken = request.cookies.get('access_token')?.value;
  const refreshToken = request.cookies.get('refresh_token')?.value;

  // アクセストークン検証
  if (accessToken) {
    const payload = await verifyAccessToken(accessToken);
    if (payload) {
      return NextResponse.next();
    }
  }

  const loginUrl = new URL('/login', request.url);
  if (refreshToken) {
    const refreshResponse = await fetch(new URL('/api/auth/refresh', request.url), {
      method: 'POST',
      headers: { cookie: `refresh_token=${refreshToken}` },
    });

    if (refreshResponse.ok) {
      const response = NextResponse.next();

      // RefreshResponseのCookieをそのまま引き継ぐ
      for (const cookie of refreshResponse.headers.getSetCookie()) {
        response.headers.append('set-cookie', cookie);
      }
      return response;
    }
  }

  loginUrl.searchParams.set('from', pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    // /api/auth、静的ファイルを除く全パスに適用
    '/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\..*).*)',
  ],
};
