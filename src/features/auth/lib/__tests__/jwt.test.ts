// jose は jsdom 環境だと Uint8Array のレルム不一致で動かないため node 環境で実行する
// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  type AccessPayload,
} from '@/features/auth/lib/jwt';

const payload: AccessPayload = {
  sub: 'user-1',
  email: 'a@b.co',
  systemRole: 'user',
};

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('signAccessToken / verifyAccessToken', () => {
  it('署名したトークンを検証するとペイロードが取得できる', async () => {
    const token = await signAccessToken(payload);
    const verified = await verifyAccessToken(token);

    expect(verified).toMatchObject({
      sub: 'user-1',
      email: 'a@b.co',
      systemRole: 'user',
    });
  });

  it('不正な文字列は null を返す', async () => {
    expect(await verifyAccessToken('not-a-jwt')).toBeNull();
    expect(await verifyAccessToken('')).toBeNull();
  });

  it('署名が改ざんされたトークンは null を返す', async () => {
    const token = await signAccessToken(payload);
    // 署名部分(最後のセグメント)を壊す
    const [header, body] = token.split('.');
    const tampered = `${header}.${body}.invalid-signature`;

    expect(await verifyAccessToken(tampered)).toBeNull();
  });

  it('期限切れのトークンは null を返す', async () => {
    vi.stubEnv('JWT_ACCESS_EXPIRES_IN', '0s');
    const token = await signAccessToken(payload);

    expect(await verifyAccessToken(token)).toBeNull();
  });
});

describe('signRefreshToken / verifyRefreshToken', () => {
  it('署名したトークンを検証すると sub(userId)が取得できる', async () => {
    const token = await signRefreshToken('user-1');
    const verified = await verifyRefreshToken(token);

    expect(verified).toMatchObject({ sub: 'user-1' });
  });

  it('不正な文字列は null を返す', async () => {
    expect(await verifyRefreshToken('not-a-jwt')).toBeNull();
  });

  it('期限切れのトークンは null を返す', async () => {
    vi.stubEnv('JWT_REFRESH_EXPIRES_IN', '0s');
    const token = await signRefreshToken('user-1');

    expect(await verifyRefreshToken(token)).toBeNull();
  });

  it('jti(UUID)と exp がペイロードに含まれる', async () => {
    const token = await signRefreshToken('user-1');
    const verified = await verifyRefreshToken(token);

    // BlockList(RevokedToken)照合に使う jti と、失効日時に使う exp
    expect(verified?.jti).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
    expect(verified?.exp).toBeGreaterThan(Date.now() / 1000);
  });

  it('2回署名すると jti は毎回異なる(トークンを個別に失効できる)', async () => {
    const verified1 = await verifyRefreshToken(await signRefreshToken('user-1'));
    const verified2 = await verifyRefreshToken(await signRefreshToken('user-1'));

    expect(verified1?.jti).not.toBe(verified2?.jti);
  });
});

describe('シークレットの分離', () => {
  it('アクセストークンをリフレッシュトークンとして検証すると null を返す', async () => {
    const accessToken = await signAccessToken(payload);

    expect(await verifyRefreshToken(accessToken)).toBeNull();
  });

  it('リフレッシュトークンをアクセストークンとして検証すると null を返す', async () => {
    const refreshToken = await signRefreshToken('user-1');

    expect(await verifyAccessToken(refreshToken)).toBeNull();
  });
});
