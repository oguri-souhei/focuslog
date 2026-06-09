import type { Metadata } from 'next';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';
import { Providers } from './providers';
import './globals.scss';

export const metadata: Metadata = {
  title: {
    default: 'FocusLog',
    template: '%s | FocusLog',
  },
  description: '学習・作業時間を計測し、可視化するタイムトラッキングアプリ',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <AppRouterCacheProvider>
          <Providers>{children}</Providers>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
