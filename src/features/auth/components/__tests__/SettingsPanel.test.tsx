import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider, useTheme } from '@mui/material/styles';
import { SettingsPanel } from '@/features/auth/components/SettingsPanel';
import { ThemeModeProvider, useThemeMode } from '@/shared/components/ThemeModeContext';
import { createAppTheme } from '@/shared/lib/theme';

// 現在の palette.mode を表示するプローブ(テーマが実際に切り替わったかの検証用)
function PaletteModeProbe() {
  const { palette } = useTheme();
  return <span data-testid="palette-mode">{palette.mode}</span>;
}

// providers.tsx と同じ構成(ThemeModeContext → mode に応じた MUI テーマ)を再現するラッパー
function ModeAwareThemeProvider({ children }: { children: React.ReactNode }) {
  const { mode } = useThemeMode();
  return <ThemeProvider theme={createAppTheme(mode)}>{children}</ThemeProvider>;
}

function renderWithTheme(ui: React.ReactNode) {
  return render(
    <ThemeModeProvider>
      <ModeAwareThemeProvider>
        {ui}
        <PaletteModeProbe />
      </ModeAwareThemeProvider>
    </ThemeModeProvider>,
  );
}

describe('SettingsPanel', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('初期表示はライトモード(スイッチ OFF)', () => {
    renderWithTheme(<SettingsPanel />);

    expect(screen.getByRole('checkbox', { name: 'ダークモード' })).not.toBeChecked();
    expect(screen.getByTestId('palette-mode')).toHaveTextContent('light');
  });

  it('スイッチ ON で palette mode が dark に切り替わり localStorage に保存される', async () => {
    const user = userEvent.setup();
    renderWithTheme(<SettingsPanel />);

    await user.click(screen.getByRole('checkbox', { name: 'ダークモード' }));

    expect(screen.getByRole('checkbox', { name: 'ダークモード' })).toBeChecked();
    expect(screen.getByTestId('palette-mode')).toHaveTextContent('dark');
    // useLocalStorage は JSON.stringify で保存する
    expect(localStorage.getItem('focuslog-theme')).toBe('"dark"');
  });

  it('localStorage に dark が保存済みならマウント後に dark で表示される', () => {
    localStorage.setItem('focuslog-theme', JSON.stringify('dark'));

    renderWithTheme(<SettingsPanel />);

    // NOTE: SSR/初回描画は 'light' 固定だが、マウント後の useEffect で保存値が反映される
    // (hydration mismatch 回避パターンの検証。render は effect まで flush する)
    expect(screen.getByRole('checkbox', { name: 'ダークモード' })).toBeChecked();
    expect(screen.getByTestId('palette-mode')).toHaveTextContent('dark');
  });

  it('PIP 設定: 初期表示はスイッチ OFF', () => {
    renderWithTheme(<SettingsPanel />);

    expect(screen.getByRole('checkbox', { name: 'タイマーを PIP で表示する' })).not.toBeChecked();
  });

  it('PIP 設定: スイッチ ON で localStorage に保存される', async () => {
    const user = userEvent.setup();
    renderWithTheme(<SettingsPanel />);

    await user.click(screen.getByRole('checkbox', { name: 'タイマーを PIP で表示する' }));

    expect(screen.getByRole('checkbox', { name: 'タイマーを PIP で表示する' })).toBeChecked();
    expect(localStorage.getItem('focuslog-pip-enabled')).toBe('true');
  });

  it('PIP 設定: localStorage に true が保存済みならマウント後に ON で表示される', () => {
    localStorage.setItem('focuslog-pip-enabled', JSON.stringify(true));

    renderWithTheme(<SettingsPanel />);

    expect(screen.getByRole('checkbox', { name: 'タイマーを PIP で表示する' })).toBeChecked();
  });
});
