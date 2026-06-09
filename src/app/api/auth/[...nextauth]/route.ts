// NextAuth.js (v5 / Auth.js) の Route Handler
// TODO: NextAuth.js の設定を実装する
// - Credentials Provider(メール + パスワード)
// - JWT 戦略
// - アクセストークン + リフレッシュトークン発行
// - HttpOnly Cookie 設定
// 参考: https://authjs.dev/getting-started/installation

import { handlers } from '@/features/auth/lib/nextauth';

export const { GET, POST } = handlers;
