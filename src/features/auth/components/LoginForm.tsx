// ログインフォーム
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, TextField, Stack, Alert } from '@mui/material';
import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

const LoginSchema = z.object({
  email: z.string().email('メールアドレスの形式が正しくありません'),
  password: z.string().min(8, 'パスワードは8文字以上'),
});

type LoginInput = z.infer<typeof LoginSchema>;

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get('from') ?? '/';

  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(LoginSchema) });

  const onSubmit = async (_data: LoginInput) => {
    setError(null);
    // TODO: 認証 API コール
    // - POST /api/auth/login(or NextAuth signIn)
    // - 成功時 → router.push(from)
    // - 失敗時 → setError でユーザーにフィードバック
    setError('認証 API 未実装');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={2}>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField
          label="メールアドレス"
          type="email"
          {...register('email')}
          error={!!errors.email}
          helperText={errors.email?.message}
          fullWidth
        />
        <TextField
          label="パスワード"
          type="password"
          {...register('password')}
          error={!!errors.password}
          helperText={errors.password?.message}
          fullWidth
        />
        <Button type="submit" variant="contained" disabled={isSubmitting} fullWidth>
          ログイン
        </Button>
      </Stack>
    </form>
  );
}
