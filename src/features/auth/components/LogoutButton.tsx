// ログアウトボタン(ヘッダー用)
'use client';

import { Button } from '@mui/material';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function LogoutButton() {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  const handleLogout = async () => {
    setIsPending(true);

    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (error) {
      // 失敗しても再ログインで上書きされるため、ログイン画面へ送る
      console.error(error);
    }
    router.push('/login');
  };

  return (
    <Button color="inherit" onClick={handleLogout} disabled={isPending}>
      {isPending ? 'ログアウト中…' : 'ログアウト'}
    </Button>
  );
}
