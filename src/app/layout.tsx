import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';
import { Providers } from './providers';
import './globals.scss';

// 英数字に Inter を使う。日本語グリフは持たないため、フォントスタックで
// システムの日本語フォントへ自動フォールバックする(CSS 変数 --font-inter 経由で参照)
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });

export const metadata: Metadata = {
  title: {
    default: 'FocusLog',
    template: '%s | FocusLog',
  },
  description: '学習・作業時間を計測し、可視化するタイムトラッキングアプリ',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" className={inter.variable}>
      <body>
        <AppRouterCacheProvider>
          <Providers>{children}</Providers>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
