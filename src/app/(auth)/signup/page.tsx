// 新規登録画面
import { Typography } from '@mui/material';
import { SignupForm } from '@/features/auth/components/SignupForm';
import { AuthCard } from '@/features/auth/components/AuthCard';
import { AuthLink } from '@/features/auth/components/AuthLink';

export const metadata = { title: '新規登録' };

export default function SignupPage() {
  return (
    <AuthCard title="新規登録" subtitle="FocusLog のアカウントを作成">
      <SignupForm />
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2.5, textAlign: 'center' }}>
        すでにアカウントをお持ちの方は <AuthLink href="/login">ログイン</AuthLink>
      </Typography>
    </AuthCard>
  );
}
