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

export type RefreshPayload = {
  sub: string; // userId
  jti?: string; // トークン個体の識別子(BlockList 照合用)。旧形式トークンには無い
  exp?: number; // 有効期限(UNIX 秒)。RevokedToken の expiresAt に使う
};

export async function signRefreshToken(userId: string): Promise<string> {
  return await new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    // jti(JWT ID)でトークンを一意に識別し、ローテーション時に旧トークンを個別失効させる
    .setJti(crypto.randomUUID())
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

export async function verifyRefreshToken(token: string): Promise<RefreshPayload | null> {
  try {
    const { payload } = await jwtVerify(token, REFRESH_SECRET);
    return payload as RefreshPayload;
  } catch {
    return null;
  }
}

// リフレッシュトークンの BlockList(RevokedToken テーブル)は実装済み。
// 登録・照合は /api/auth/refresh と /api/auth/logout(Node ランタイム)側で行う。
//
// NOTE: BlockList の照合をこのファイルに置かない理由
// jwt.ts は Edge Runtime の middleware から import されるため、Node 専用の
// Prisma に依存できない。「署名検証は Edge でも動く jose、DB 照合は Node の
// Route Handler」という責務分離にしている(middleware もリフレッシュは
// /api/auth/refresh へ fetch で委譲するので BlockList 照合を通る)。
