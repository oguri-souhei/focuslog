import { z } from 'zod';

export const SignupSchema = z.object({
  name: z.string().min(1, '名前を入力してください').max(50, '50文字以内で入力してください'),
  email: z.string().email('メールアドレスの形式が正しくありません'),
  password: z
    .string()
    .min(8, 'パスワードは8文字以上で入力してください')
    .max(100, 'パスワードは100文字以内で入力してください'),
});

// 型推論で TypeScript 型も自動生成
export type SignupInput = z.infer<typeof SignupSchema>;

// ついでに Login 用も
export const LoginSchema = z.object({
  email: z.string().email('メールアドレスの形式が正しくありません'),
  password: z.string().min(8, 'パスワードは8文字以上'),
});

export type LoginInput = z.infer<typeof LoginSchema>;
