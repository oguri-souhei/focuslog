// 確認モーダルの共通コンポーネント
// 削除確認・破棄確認・ログアウト確認など「Yes/No を問うダイアログ」を統一する。
// MUI Dialog をラップし、外から開閉・ラベル・確認ボタンの色などを差し替えられる。
'use client';

import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';

// MUI Button のうち、確認ボタンの見た目を差し替えるためによく使う props だけを公開する。
// `Pick` で型レベルに「許可リスト」を作っておくと、利用側の自由度を最小限に絞れて誤用を防げる。
type ConfirmButtonProps = Pick<
  ComponentPropsWithoutRef<typeof Button>,
  'color' | 'variant' | 'startIcon' | 'endIcon'
>;

export type ConfirmDialogProps = {
  /** Dialog の表示制御 */
  open: boolean;
  /** タイトル(必須) */
  title: string;
  /** 本文。文字列 or ReactNode(リッチな表現も渡せる) */
  description?: ReactNode;
  /** 確認ボタンのラベル(default: 'OK') */
  confirmLabel?: string;
  /** キャンセルボタンのラベル(default: 'キャンセル') */
  cancelLabel?: string;
  /** 確認実行中(送信中)。true の間は両ボタンを disabled にして二重送信を防ぐ */
  loading?: boolean;
  /** 確認ボタンの見た目(error / warning 系等を差し込み可能) */
  confirmButtonProps?: ConfirmButtonProps;
  /** 確認ボタン押下時 */
  onConfirm: () => void;
  /** 閉じる時(背景クリック・Esc・キャンセル押下) */
  onClose: () => void;
};

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'OK',
  cancelLabel = 'キャンセル',
  loading = false,
  confirmButtonProps,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="confirm-dialog-title"
      aria-describedby={description ? 'confirm-dialog-description' : undefined}
    >
      <DialogTitle id="confirm-dialog-title">{title}</DialogTitle>
      {description !== undefined && (
        <DialogContent>
          {typeof description === 'string' ? (
            <DialogContentText id="confirm-dialog-description">{description}</DialogContentText>
          ) : (
            description
          )}
        </DialogContent>
      )}
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          {cancelLabel}
        </Button>
        <Button
          variant="contained"
          onClick={onConfirm}
          disabled={loading}
          // ▼ 利用側から渡された見た目(color など)を後勝ちで上書きする
          {...confirmButtonProps}
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
