// 強調ボタン(共通コンポーネント)
//
// ▼ 設計の意図 ─────────────────────────────────────────────
// - HTML <button> のネイティブ props(onClick / onFocus / type / aria-* …)を
//   `ComponentPropsWithoutRef<'button'>` で全部継承する。
// - そのうえで FocusLog 固有の `accent` / `loading` という意味的な props を追加する。
// - `forwardRef<HTMLButtonElement>` で ref も透過的に渡せるようにする。
//   → 親が `<button>` と全く同じ感覚で扱える「型安全な拡張ボタン」になる。
// ──────────────────────────────────────────────────────
'use client';

import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { Button } from '@mui/material';

/**
 * `accent` は意味(強調レベル)、内部で MUI の `color` にマップする。
 *  - success → primary
 *  - warning → warning
 *  - danger  → error
 */
type Accent = 'success' | 'warning' | 'danger';

const ACCENT_TO_MUI_COLOR = {
  success: 'primary',
  warning: 'warning',
  danger: 'error',
} as const satisfies Record<Accent, 'primary' | 'warning' | 'error'>;

// ▼ 評価項目の核心:
// HTML <button> の全ネイティブ props を継承しつつ、独自 props を追加。
// `ComponentPropsWithoutRef` を使う理由: `ref` は forwardRef 側で別に扱うため、
// props 型から除外しておくと型衝突が起きない。
export type AccentButtonProps = ComponentPropsWithoutRef<'button'> & {
  /** 強調表示(色のセマンティクス) */
  accent?: Accent;
  /** ローディング中:ボタンを disabled にしつつ「処理中…」を表示 */
  loading?: boolean;
  /** 子要素(ラベル) */
  children: React.ReactNode;
};

export const AccentButton = forwardRef<HTMLButtonElement, AccentButtonProps>(function AccentButton(
  { accent = 'success', loading = false, disabled, children, ...rest },
  ref,
) {
  return (
    <Button
      // ▼ rest には onClick / onFocus / onBlur / type / aria-* / data-* 等が
      //   ネイティブの型のまま入っている。MUI Button は HTMLButtonElement の
      //   props を継承しているため、そのまま展開できる。
      {...rest}
      ref={ref}
      variant="contained"
      color={ACCENT_TO_MUI_COLOR[accent]}
      // loading 中 or 明示的に disabled なら無効化(二重送信防止)
      disabled={loading || disabled}
      aria-busy={loading || undefined}
    >
      {loading ? '処理中…' : children}
    </Button>
  );
});
