// NextAuth.js (v5 / Auth.js) の設定
//
// NOTE: 本プロジェクトの認証は独自 JWT(jose + httpOnly Cookie)が本線。
// この NextAuth は Credentials 構成の比較学習用で、UI からは未使用。
// 独自 JWT を選んだ理由:
// - Edge Runtime(middleware)で検証できる(jose は Edge 互換)
// - Cookie 属性・有効期限・ローテーション・BlockList を自前で完全に制御できる
// - トークンのライフサイクルを手を動かして学ぶため(学習目的)
import NextAuth, { type DefaultSession } from 'next-auth';
// JWT 型の拡張(declare module)を効かせるためのモジュール参照
import type {} from 'next-auth/jwt';
import Credentials from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { prisma } from '@/shared/lib/prisma';

// session.user / JWT に id と systemRole を載せるための型拡張
declare module 'next-auth' {
  interface User {
    systemRole?: 'user' | 'admin';
  }
  interface Session {
    user: {
      id: string;
      systemRole: 'user' | 'admin';
    } & DefaultSession['user'];
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string;
    systemRole?: 'user' | 'admin';
  }
}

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

        return { id: user.id, email: user.email, name: user.name, systemRole: user.systemRole };
      },
    }),
  ],
  session: { strategy: 'jwt' },
  pages: { signIn: '/login' },
  callbacks: {
    // サインイン直後(user が渡る初回のみ)に JWT へ id / systemRole を載せる
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.systemRole = user.systemRole;
      }
      return token;
    },
    // client から参照する session.user に JWT の内容を反映する
    session({ session, token }) {
      if (token.id) session.user.id = token.id;
      if (token.systemRole) session.user.systemRole = token.systemRole;
      return session;
    },
  },
  // AUTH_SECRET 未設定でもビルドが落ちないよう開発用フォールバックを持つ
  secret: process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET ?? 'dev_nextauth_secret',
});
