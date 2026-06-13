// ログイン画面
import { Suspense } from 'react';
import { Typography } from '@mui/material';
import { LoginForm } from '@/features/auth/components/LoginForm';
import { AuthCard } from '@/features/auth/components/AuthCard';
import { AuthLink } from '@/features/auth/components/AuthLink';

export const metadata = { title: 'ログイン' };

export default function LoginPage() {
  return (
    <AuthCard title="ログイン" subtitle="FocusLog にサインイン">
      {/* LoginForm は useSearchParams(from パラメータ)を使うため、
          静的プリレンダリング時は Suspense 境界が必須 */}
      <Suspense>
        <LoginForm />
      </Suspense>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2.5, textAlign: 'center' }}>
        アカウントをお持ちでない方は <AuthLink href="/signup">新規登録</AuthLink>
      </Typography>
    </AuthCard>
  );
}
