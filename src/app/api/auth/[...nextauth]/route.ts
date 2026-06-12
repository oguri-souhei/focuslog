// NextAuth.js (v5 / Auth.js) の Route Handler
// 設定本体は src/features/auth/lib/nextauth.ts を参照。
// 本線は独自 JWT(/api/auth/login 等)で、NextAuth は比較学習用。

import { handlers } from '@/features/auth/lib/nextauth';

export const { GET, POST } = handlers;
