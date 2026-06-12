// ヘッダーのユーザーメニュー(ユーザー情報・設定・ログアウト)
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Box, Divider, IconButton, Menu, MenuItem, Typography } from '@mui/material';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';

type Props = {
  // RSC(layout)で getCurrentUser() した結果を props で受け取る
  name: string;
  email: string;
};

export function HeaderUserMenu({ name, email }: Props) {
  const router = useRouter();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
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
    <>
      <IconButton
        color="inherit"
        aria-label="ユーザーメニュー"
        onClick={(e) => setAnchorEl(e.currentTarget)}
      >
        <AccountCircleIcon />
      </IconButton>
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
        <Box sx={{ px: 2, py: 1 }}>
          <Typography variant="subtitle2">{name}</Typography>
          <Typography variant="body2" color="text.secondary">
            {email}
          </Typography>
        </Box>
        <Divider />
        <MenuItem component={Link} href="/settings" onClick={() => setAnchorEl(null)}>
          設定
        </MenuItem>
        <MenuItem onClick={handleLogout} disabled={isPending}>
          {isPending ? 'ログアウト中…' : 'ログアウト'}
        </MenuItem>
      </Menu>
    </>
  );
}
