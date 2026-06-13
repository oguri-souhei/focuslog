'use client';

// エントリ履歴の表示切り替え(リスト / カレンダー)
import { useState } from 'react';
import { Stack, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { EntriesCalendar } from './EntriesCalendar';
import { EntriesList } from './EntriesList';

type ViewMode = 'list' | 'calendar';

export function EntriesView() {
  const [view, setView] = useState<ViewMode>('list');

  return (
    <Stack spacing={2}>
      <ToggleButtonGroup
        exclusive
        size="small"
        value={view}
        onChange={(_, next: ViewMode | null) => {
          // 選択中のボタンを再クリックすると null が来るので無視する
          if (next) setView(next);
        }}
        aria-label="表示切り替え"
      >
        <ToggleButton value="list">リスト</ToggleButton>
        <ToggleButton value="calendar">カレンダー</ToggleButton>
      </ToggleButtonGroup>

      {view === 'list' ? <EntriesList /> : <EntriesCalendar />}
    </Stack>
  );
}
