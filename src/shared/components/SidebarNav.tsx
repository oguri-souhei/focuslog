// サイドバーのナビゲーション(現在パスに応じてアクティブ表示)
// レイアウトは Server Component のため、usePathname を使うこの部分だけ分離している
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { List, ListItem, ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined';
import InsightsOutlinedIcon from '@mui/icons-material/InsightsOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';

const navItems = [
  { href: '/', label: 'タイマー', icon: <TimerOutlinedIcon fontSize="small" /> },
  { href: '/entries', label: '履歴', icon: <HistoryOutlinedIcon fontSize="small" /> },
  { href: '/projects', label: 'プロジェクト', icon: <FolderOutlinedIcon fontSize="small" /> },
  { href: '/reports', label: 'レポート', icon: <InsightsOutlinedIcon fontSize="small" /> },
  { href: '/workspaces', label: 'ワークスペース', icon: <GroupsOutlinedIcon fontSize="small" /> },
  { href: '/settings', label: '設定', icon: <SettingsOutlinedIcon fontSize="small" /> },
];

// タイマー('/')のみ完全一致、それ以外は配下パスも含めてアクティブ扱い
function isActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <List sx={{ py: 1 }}>
      {navItems.map((item) => (
        <ListItem key={item.href} disablePadding sx={{ mb: 0.25 }}>
          <ListItemButton
            component={Link}
            href={item.href}
            selected={isActive(pathname, item.href)}
          >
            <ListItemIcon sx={{ minWidth: 38, color: 'text.secondary' }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} primaryTypographyProps={{ fontSize: '0.925rem' }} />
          </ListItemButton>
        </ListItem>
      ))}
    </List>
  );
}
