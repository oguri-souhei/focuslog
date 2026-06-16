// AccentButton のテスト
// - HTML <button> のネイティブ props (onClick, type, aria-*) が継承されるか
// - loading 中は disabled になり、aria-busy が立つか
// - forwardRef で ref が透過されるか
import { describe, it, expect, vi } from 'vitest';
import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AccentButton } from '@/shared/components/AccentButton';

describe('AccentButton', () => {
  it('children をラベルとして表示する', () => {
    render(<AccentButton>保存</AccentButton>);
    expect(screen.getByRole('button', { name: '保存' })).toBeInTheDocument();
  });

  it('ネイティブ onClick が透過される', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(<AccentButton onClick={onClick}>保存</AccentButton>);
    await user.click(screen.getByRole('button', { name: '保存' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('ネイティブ type / aria-* 等の HTML 属性が透過される', () => {
    render(
      <AccentButton type="submit" aria-label="フォーム送信">
        送信
      </AccentButton>,
    );
    const button = screen.getByRole('button', { name: 'フォーム送信' });
    expect(button).toHaveAttribute('type', 'submit');
  });

  it('loading=true の時、disabled かつ aria-busy=true、ラベルが "処理中…" になる', () => {
    render(
      <AccentButton loading onClick={() => {}}>
        保存
      </AccentButton>,
    );
    const button = screen.getByRole('button', { name: '処理中…' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
  });

  it('forwardRef で HTMLButtonElement の ref が取得できる', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<AccentButton ref={ref}>保存</AccentButton>);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });
});
