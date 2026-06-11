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
import { LogoutButton } from '@/features/auth/components/LogoutButton';

const navItems = [
  { href: '/', label: 'タイマー' },
  { href: '/entries', label: '履歴' },
  { href: '/projects', label: 'プロジェクト' },
  { href: '/reports', label: 'レポート' },
  { href: '/workspaces', label: 'ワークスペース' },
  { href: '/settings', label: '設定' },
];

const DRAWER_WIDTH = 240;

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar position="fixed" sx={{ zIndex: (t) => t.zIndex.drawer + 1 }}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            FocusLog
          </Typography>
          {/* TODO: ヘッダー右側にユーザーメニュー、ダークモードトグルを配置 */}
          <LogoutButton />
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
