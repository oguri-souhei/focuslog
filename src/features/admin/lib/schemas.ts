import { z } from 'zod';

// admin によるユーザー操作(停止/復元)
export const AdminUserActionSchema = z.object({
  action: z.enum(['suspend', 'restore']),
});

export type AdminUserActionInput = z.infer<typeof AdminUserActionSchema>;
