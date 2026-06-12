// ログイン画面
import { Suspense } from 'react';
import { LoginForm } from '@/features/auth/components/LoginForm';

export const metadata = { title: 'ログイン' };

export default function LoginPage() {
  return (
    <main style={{ maxWidth: 420, margin: '4rem auto', padding: '0 1rem' }}>
      <h1>ログイン</h1>
      {/* LoginForm は useSearchParams(from パラメータ)を使うため、
          静的プリレンダリング時は Suspense 境界が必須 */}
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}
