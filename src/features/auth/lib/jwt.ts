// JWT(アクセス/リフレッシュ)ユーティリティ
// Edge Runtime で動くために jose を使用(jsonwebtoken は Node.js 専用)
import { SignJWT, jwtVerify } from 'jose';

const ACCESS_SECRET = new TextEncoder().encode(
  process.env.JWT_ACCESS_SECRET ?? 'dev_access_secret',
);
const REFRESH_SECRET = new TextEncoder().encode(
  process.env.JWT_REFRESH_SECRET ?? 'dev_refresh_secret',
);

export type AccessPayload = {
  sub: string; // userId
  email: string;
  systemRole: 'user' | 'admin';
};

export async function signAccessToken(payload: AccessPayload): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(process.env.JWT_ACCESS_EXPIRES_IN ?? '15m')
    .sign(ACCESS_SECRET);
}

export async function signRefreshToken(userId: string): Promise<string> {
  return await new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(process.env.JWT_REFRESH_EXPIRES_IN ?? '7d')
    .sign(REFRESH_SECRET);
}

export async function verifyAccessToken(token: string): Promise<AccessPayload | null> {
  try {
    const { payload } = await jwtVerify(token, ACCESS_SECRET);
    return payload as unknown as AccessPayload;
  } catch {
    return null;
  }
}

export async function verifyRefreshToken(token: string): Promise<{ sub: string } | null> {
  try {
    const { payload } = await jwtVerify(token, REFRESH_SECRET);
    return payload as { sub: string };
  } catch {
    return null;
  }
}

// TODO: リフレッシュトークン rotation のために BlockList(無効化済みトークン)を実装
// - DB に refreshTokenBlackList テーブルを追加する案
// - Redis を導入する案
// - 簡易版: User テーブルに refreshTokenVersion を持たせ、incrementで全失効
