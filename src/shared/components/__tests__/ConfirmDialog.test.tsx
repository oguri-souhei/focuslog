// ConfirmDialog のテスト
// - 表示制御 (open) が効くか
// - 確認ボタン / キャンセルボタンがハンドラを正しく呼ぶか
// - loading 中はボタンが disabled になるか
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';

describe('ConfirmDialog', () => {
  it('open=false の時は描画されない', () => {
    render(
      <ConfirmDialog open={false} title="削除しますか" onConfirm={() => {}} onClose={() => {}} />,
    );
    expect(screen.queryByText('削除しますか')).toBeNull();
  });

  it('open=true の時は title と description を表示する', () => {
    render(
      <ConfirmDialog
        open
        title="プロジェクトを削除"
        description="本当に削除しますか?"
        onConfirm={() => {}}
        onClose={() => {}}
      />,
    );
    expect(screen.getByText('プロジェクトを削除')).toBeInTheDocument();
    expect(screen.getByText('本当に削除しますか?')).toBeInTheDocument();
  });

  it('確認ボタンクリックで onConfirm が呼ばれる', async () => {
    const onConfirm = vi.fn();
    const user = userEvent.setup();
    render(
      <ConfirmDialog
        open
        title="削除しますか"
        confirmLabel="削除"
        onConfirm={onConfirm}
        onClose={() => {}}
      />,
    );
    await user.click(screen.getByRole('button', { name: '削除' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('キャンセルボタンクリックで onClose が呼ばれる', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<ConfirmDialog open title="削除しますか" onConfirm={() => {}} onClose={onClose} />);
    await user.click(screen.getByRole('button', { name: 'キャンセル' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('loading=true の間は両方のボタンが disabled になる(二重送信防止)', () => {
    render(
      <ConfirmDialog
        open
        title="削除しますか"
        confirmLabel="削除"
        loading
        onConfirm={() => {}}
        onClose={() => {}}
      />,
    );
    expect(screen.getByRole('button', { name: '削除' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'キャンセル' })).toBeDisabled();
  });
});
