// 管理画面: ユーザー一覧テーブル(検索 + 停止/復元)
'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Alert,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
} from '@mui/material';

export type AdminUser = {
  id: string;
  email: string;
  name: string;
  systemRole: 'user' | 'admin';
  suspendedAt: Date | null;
  createdAt: Date;
};

type Props = {
  users: AdminUser[];
  // 自分自身の停止を UI レベルで防ぐために受け取る
  currentUserId: string;
};

export function AdminUsersList({ users, currentUserId }: Props) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  // 確認ダイアログの対象ユーザー(null なら閉じている)
  const [target, setTarget] = useState<AdminUser | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // NOTE: 検索はクライアントサイドで実施。管理画面はユーザー数が限られる前提なので、
  // サーバー検索 + ページネーションは現段階では過剰と判断(増えたら API 側に移す)
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q),
    );
  }, [users, query]);

  const closeDialog = () => {
    setTarget(null);
    setErrorMessage(null);
  };

  const handleConfirm = async () => {
    if (!target) return;
    const action = target.suspendedAt ? 'restore' : 'suspend';
    setIsPending(true);
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/admin/users/${target.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) throw new Error('Failed to update user');
      closeDialog();
      // NOTE: 一覧データは Server Component(page.tsx)が持つため、更新後は router.refresh() で
      // RSC を再レンダリングして同期する。クライアント側にキャッシュを持たないシンプルな構成
      router.refresh();
    } catch {
      setErrorMessage('操作に失敗しました。時間をおいて再度お試しください');
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div>
      <TextField
        label="名前・メールで検索"
        size="small"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        sx={{ mb: 2 }}
      />
      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>名前</TableCell>
              <TableCell>メールアドレス</TableCell>
              <TableCell>ロール</TableCell>
              <TableCell>状態</TableCell>
              <TableCell>登録日</TableCell>
              <TableCell>操作</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.map((u) => (
              <TableRow key={u.id}>
                <TableCell>{u.name}</TableCell>
                <TableCell>{u.email}</TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    label={u.systemRole}
                    color={u.systemRole === 'admin' ? 'primary' : 'default'}
                  />
                </TableCell>
                <TableCell>
                  {u.suspendedAt ? (
                    <Chip size="small" label="停止中" color="error" />
                  ) : (
                    <Chip size="small" label="有効" color="success" />
                  )}
                </TableCell>
                <TableCell>{u.createdAt.toLocaleDateString('ja-JP')}</TableCell>
                <TableCell>
                  <Button
                    size="small"
                    color={u.suspendedAt ? 'primary' : 'error'}
                    // 自分自身の停止は不可(API 側でも 400 で弾く)
                    disabled={!u.suspendedAt && u.id === currentUserId}
                    onClick={() => setTarget(u)}
                  >
                    {u.suspendedAt ? '復元' : '停止'}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* 停止/復元の確認ダイアログ */}
      <Dialog open={target !== null} onClose={closeDialog}>
        <DialogTitle>{target?.suspendedAt ? 'アカウントの復元' : 'アカウントの停止'}</DialogTitle>
        <DialogContent>
          {errorMessage && (
            <Alert severity="error" sx={{ mb: 1 }}>
              {errorMessage}
            </Alert>
          )}
          <DialogContentText>
            {target?.name} さんのアカウントを{target?.suspendedAt ? '復元' : '停止'}しますか?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDialog} disabled={isPending}>
            キャンセル
          </Button>
          <Button
            onClick={handleConfirm}
            color={target?.suspendedAt ? 'primary' : 'error'}
            disabled={isPending}
          >
            {target?.suspendedAt ? '復元する' : '停止する'}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
