// ログイン画面
import { LoginForm } from '@/features/auth/components/LoginForm';

export const metadata = { title: 'ログイン' };

export default function LoginPage() {
  return (
    <main style={{ maxWidth: 420, margin: '4rem auto', padding: '0 1rem' }}>
      <h1>ログイン</h1>
      <LoginForm />
    </main>
  );
}
