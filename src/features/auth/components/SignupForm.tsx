// 新規登録フォーム
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, TextField, Stack, Alert } from '@mui/material';
import { useState } from 'react';

const SignupSchema = z.object({
  name: z.string().min(1, '名前を入力してください').max(50),
  email: z.string().email('メールアドレスの形式が正しくありません'),
  password: z.string().min(8, 'パスワードは8文字以上'),
});

type SignupInput = z.infer<typeof SignupSchema>;

export function SignupForm() {
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupInput>({ resolver: zodResolver(SignupSchema) });

  const onSubmit = async (_data: SignupInput) => {
    setError(null);
    // TODO: 登録 API コール
    // - POST /api/auth/signup
    // - 個人用ワークスペースを自動作成
    // - 成功時 → 自動ログイン or /login へ
    setError('登録 API 未実装');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={2}>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField
          label="名前"
          {...register('name')}
          error={!!errors.name}
          helperText={errors.name?.message}
          fullWidth
        />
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
          登録する
        </Button>
      </Stack>
    </form>
  );
}
