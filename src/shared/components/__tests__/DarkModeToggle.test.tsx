import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider, useTheme } from '@mui/material/styles';
import { DarkModeToggle } from '@/shared/components/DarkModeToggle';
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

describe('DarkModeToggle', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('クリックで light → dark → light とトグルする', async () => {
    const user = userEvent.setup();
    renderWithTheme(<DarkModeToggle />);

    const button = screen.getByRole('button', { name: 'ダークモード切替' });
    expect(screen.getByTestId('palette-mode')).toHaveTextContent('light');

    await user.click(button);
    expect(screen.getByTestId('palette-mode')).toHaveTextContent('dark');

    await user.click(button);
    expect(screen.getByTestId('palette-mode')).toHaveTextContent('light');
  });
});
