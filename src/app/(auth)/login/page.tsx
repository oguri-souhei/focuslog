// ログイン画面
import { Suspense } from 'react';
import Link from 'next/link';
import { Link as MuiLink, Typography } from '@mui/material';
import { LoginForm } from '@/features/auth/components/LoginForm';
import { AuthCard } from '@/features/auth/components/AuthCard';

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
        アカウントをお持ちでない方は{' '}
        <MuiLink component={Link} href="/signup" underline="hover" fontWeight={600}>
          新規登録
        </MuiLink>
      </Typography>
    </AuthCard>
  );
}
