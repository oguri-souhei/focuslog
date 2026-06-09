// NextAuth.js (v5 / Auth.js) の設定
// TODO(必須): NextAuth の設定を完成させる
//   - Credentials Provider(メール/パスワード + bcrypt 検証)
//   - session: { strategy: 'jwt' }
//   - callbacks.jwt: アクセス/リフレッシュトークンを含める
//   - callbacks.session: client から参照する形に整形
//   - pages.signIn: '/login'
// 参考: https://authjs.dev/getting-started/installation

import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { prisma } from '@/shared/lib/prisma';

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      authorize: async (credentials) => {
        const email = credentials?.email as string | undefined;
        const password = credentials?.password as string | undefined;
        if (!email || !password) return null;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) return null;

        const ok = await bcrypt.compare(password, user.passwordHash);
        if (!ok) return null;

        return { id: user.id, email: user.email, name: user.name };
      },
    }),
  ],
  session: { strategy: 'jwt' },
  pages: { signIn: '/login' },
  // TODO: callbacks.jwt / callbacks.session を実装
});
