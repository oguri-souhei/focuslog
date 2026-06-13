// 新規登録画面
import Link from 'next/link';
import { Link as MuiLink, Typography } from '@mui/material';
import { SignupForm } from '@/features/auth/components/SignupForm';
import { AuthCard } from '@/features/auth/components/AuthCard';

export const metadata = { title: '新規登録' };

export default function SignupPage() {
  return (
    <AuthCard title="新規登録" subtitle="FocusLog のアカウントを作成">
      <SignupForm />
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2.5, textAlign: 'center' }}>
        すでにアカウントをお持ちの方は{' '}
        <MuiLink component={Link} href="/login" underline="hover" fontWeight={600}>
          ログイン
        </MuiLink>
      </Typography>
    </AuthCard>
  );
}
