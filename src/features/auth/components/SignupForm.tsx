// 新規登録フォーム
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, TextField, Stack, Alert } from '@mui/material';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const SignupSchema = z.object({
  name: z.string().min(1, '名前を入力してください').max(50),
  email: z.string().email('メールアドレスの形式が正しくありません'),
  password: z.string().min(8, 'パスワードは8文字以上'),
});

type SignupInput = z.infer<typeof SignupSchema>;

export function SignupForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupInput>({ resolver: zodResolver(SignupSchema) });

  const onSubmit = async (data: SignupInput) => {
    setServerError(null);

    try {
      const res = await fetch('/api/atuh/signup', {
        method: 'POST',
        body: JSON.stringify(data),
      });

      // 登録成功時はログイン画面へ
      if (res.ok) {
        router.push('/login?registered=1');
        return;
      }

      // 409 conflict
      if (res.status === 409) {
        setServerError('このメールアドレスは既に登録されています');
        return;
      }

      // 400 bad request
      if (res.status === 400) {
        setServerError('入力内容を確認してください');
        return;
      }

      setServerError('登録に失敗しました。しばらく経ってからお試しください');
    } catch {
      setServerError('エラーが発生しました。システム管理者に問い合わせください。');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={2}>
        {serverError && <Alert severity="error">{serverError}</Alert>}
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
