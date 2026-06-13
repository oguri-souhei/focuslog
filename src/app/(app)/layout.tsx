// 認証必須グループのレイアウト
// サイドバー + ヘッダー
import { Box, AppBar, Toolbar, Typography, Drawer } from '@mui/material';
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import { DarkModeToggle } from '@/shared/components/DarkModeToggle';
import { HeaderUserMenu } from '@/shared/components/HeaderUserMenu';
import { SidebarNav } from '@/shared/components/SidebarNav';

const DRAWER_WIDTH = 244;

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  // NOTE: RSC でデータ取得し、クライアント子コンポーネントに props で渡すパターン。
  // ユーザー情報の取得はサーバーで完結させ、クライアントには表示に必要な値だけを渡す
  // (クライアント側での fetch・ローディング状態が不要になる)
  const user = await getCurrentUser();

  return (
    <Box sx={{ display: 'flex' }}>
      {/* AppBar は permanent Drawer(デフォルト z-index 1200)の1つ上に固定して前面に出す。
          このレイアウトは Server Component なので sx に関数を渡せない(関数は境界を越えられない) */}
      <AppBar position="fixed" sx={{ zIndex: 1201 }}>
        <Toolbar>
          {/* ブランドマーク: アクセント色の角丸スクエア + ワードマーク */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 30,
              height: 30,
              borderRadius: 2,
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              mr: 1.25,
            }}
          >
            <TimerOutlinedIcon sx={{ fontSize: 19 }} />
          </Box>
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700, letterSpacing: '-0.02em' }}>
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
        <SidebarNav />
      </Drawer>

      <Box
        component="main"
        sx={{ flexGrow: 1, p: { xs: 2, md: 4 }, minHeight: '100vh', bgcolor: 'background.default' }}
      >
        <Toolbar />
        {children}
      </Box>
    </Box>
  );
}
