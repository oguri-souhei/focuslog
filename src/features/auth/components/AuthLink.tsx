// 認証画面フッターのリンク(MUI スタイル + next/link のクライアント遷移)
// Server Component のページから MUI Link に `component={Link}`(関数)を直接渡すと
// RSC のシリアライズエラーになるため、client 境界をこのラッパーで挟む。
'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { Link as MuiLink } from '@mui/material';

export function AuthLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <MuiLink component={Link} href={href} underline="hover" fontWeight={600}>
      {children}
    </MuiLink>
  );
}
