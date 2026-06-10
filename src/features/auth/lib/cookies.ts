// 認証用 Cookie のヘルパー
import type { NextResponse } from 'next/server';

const isProd = process.env.NODE_ENV === 'production';

export function setAuthCookies(
  response: NextResponse,
  tokens: { accessToken: string; refreshToken: string },
): void {
  /**
   * NOTE: セキュアなCookieの実装
   * 1. httpOnly, sameSite, secure 属性
   * 2. accessToken の有効期間を短く → 万が一漏洩しても影響範囲を少なく
   */
  response.cookies.set('access_token', tokens.accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'strict',
    path: '/',
    maxAge: 60 * 15, // 15分
  });
  response.cookies.set('refresh_token', tokens.refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'strict',
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7日
  });
}

export function clearAuthCookies(response: NextResponse): void {
  response.cookies.delete('access_token');
  response.cookies.delete('refresh_token');
}
