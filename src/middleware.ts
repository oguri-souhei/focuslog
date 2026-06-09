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

  // TODO: アクセストークンが期限切れの場合、リフレッシュトークンを使って
  // 新しいアクセストークンを発行するロジックを実装する
  // - /api/auth/refresh をコールして新しいトークンを取得
  // - response.cookies.set() で再セット
  // - 元のリクエストを継続させる
  if (refreshToken) {
    // 一時的に未実装のためログイン画面へ
    // const refreshResult = await refreshAccessToken(refreshToken);
    // if (refreshResult) {
    //   const response = NextResponse.next();
    //   setAuthCookies(response, refreshResult);
    //   return response;
    // }
  }

  // 未認証 → ログインへ(元のパスを from で保持)
  const loginUrl = new URL('/login', request.url);
  loginUrl.searchParams.set('from', pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    // /api/auth、静的ファイルを除く全パスに適用
    '/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\..*).*)',
  ],
};
