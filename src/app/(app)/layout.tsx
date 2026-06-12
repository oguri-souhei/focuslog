// 認証必須グループのレイアウト
// サイドバー + ヘッダー
import Link from 'next/link';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
} from '@mui/material';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import { DarkModeToggle } from '@/shared/components/DarkModeToggle';
import { HeaderUserMenu } from '@/shared/components/HeaderUserMenu';

const navItems = [
  { href: '/', label: 'タイマー' },
  { href: '/entries', label: '履歴' },
  { href: '/projects', label: 'プロジェクト' },
  { href: '/reports', label: 'レポート' },
  { href: '/workspaces', label: 'ワークスペース' },
  { href: '/settings', label: '設定' },
];

const DRAWER_WIDTH = 240;

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  // NOTE: RSC でデータ取得し、クライアント子コンポーネントに props で渡すパターン。
  // ユーザー情報の取得はサーバーで完結させ、クライアントには表示に必要な値だけを渡す
  // (クライアント側での fetch・ローディング状態が不要になる)
  const user = await getCurrentUser();

  return (
    <Box sx={{ display: 'flex' }}>
      {/* このレイアウトは Server Component(getCurrentUser を使う)なので sx に関数を渡せない
          (関数は Server→Client 境界を越えられない)。permanent Drawer のデフォルト z-index 1200 の
          1つ上に固定して AppBar を前面に出す */}
      <AppBar position="fixed" sx={{ zIndex: 1201 }}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            FocusLog
          </Typography>
          <DarkModeToggle />
          {user && <HeaderUserMenu name={user.name} email={user.email} />}
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' },
        }}
      >
        <Toolbar />
        <List>
          {navItems.map((item) => (
            <ListItem key={item.href} disablePadding>
              <ListItemButton component={Link} href={item.href}>
                <ListItemText primary={item.label} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        <Toolbar />
        {children}
      </Box>
    </Box>
  );
}
