import bcrypt from 'bcryptjs';
import { LoginSchema } from '@/features/auth/lib/schemas';
import { prisma } from '@/shared/lib/prisma';
import { type NextRequest, NextResponse } from 'next/server';
import { signAccessToken, signRefreshToken } from '@/features/auth/lib/jwt';
import { setAuthCookies } from '@/features/auth/lib/cookies';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', issues: parsed.error.issues },
        { status: 400 },
      );
    }

    const { email, password } = parsed.data;
    const user = await prisma.user.findUnique({ where: { email } });
    const hash = user?.passwordHash ?? '';
    const ok = await bcrypt.compare(password, hash);
    if (!user || !ok) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    // NOTE: 停止アカウントは 401 と区別して 403 を返す。停止状態の露出はユーザー列挙攻撃の
    // 材料になり得るが、パスワード検証を通過した本人にしか見えないためリスクは限定的で、
    // 「認証情報の誤り」と「アカウント停止」を区別できる UX を優先した
    if (user.suspendedAt) {
      return NextResponse.json({ error: 'Account suspended' }, { status: 403 });
    }

    const accessToken = await signAccessToken({
      sub: user.id,
      email: user.email,
      systemRole: user.systemRole,
    });
    const refreshToken = await signRefreshToken(user.id);

    const response = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    });
    setAuthCookies(response, { accessToken, refreshToken });

    return response;
  } catch (error) {
    console.error('Login error: ', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
