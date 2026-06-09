// 新規登録画面
import { SignupForm } from '@/features/auth/components/SignupForm';

export const metadata = { title: '新規登録' };

export default function SignupPage() {
  return (
    <main style={{ maxWidth: 420, margin: '4rem auto', padding: '0 1rem' }}>
      <h1>新規登録</h1>
      <SignupForm />
    </main>
  );
}
