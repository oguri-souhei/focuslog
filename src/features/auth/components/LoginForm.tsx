// ログインフォーム
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, TextField, Stack, Alert } from '@mui/material';
import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import type { LoginInput } from '@/features/auth/lib/schemas';
import { LoginSchema } from '@/features/auth/lib/schemas';

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get('from') ?? '/';

  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(LoginSchema) });

  const onSubmit = async (data: LoginInput) => {
    setServerError(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        router.push(from);
        return;
      }

      if (res.status === 400) {
        setServerError('入力内容を確認してください');
        return;
      }

      if (res.status === 401) {
        setServerError('メールアドレスまたはパスワードが不正です');
        return;
      }

      if (res.status === 403) {
        setServerError('アカウントが停止されています。管理者にお問い合わせください');
        return;
      }

      setServerError('認証に失敗しました。しばらく経ってからお試しください');
    } catch (error) {
      console.error(error);
      setServerError('エラーが発生しました。システム管理者にお問い合わせください');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={2}>
        {serverError && <Alert severity="error">{serverError}</Alert>}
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
        {/* NOTE: こだわりポイント
        - 送信中の表示でUX向上E
        - 二重リクエストの防止
        */}
        <Button type="submit" variant="contained" disabled={isSubmitting} fullWidth>
          {isSubmitting ? 'ログイン中…' : 'ログイン'}
        </Button>
      </Stack>
    </form>
  );
}
