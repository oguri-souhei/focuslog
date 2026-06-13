'use client';

// エントリ履歴のカレンダー表示(月単位)
// 日ごとの件数・合計時間をグリッドに表示し、日付クリックでその日のエントリ一覧を表示する
import { useState } from 'react';
import { addMonths, format, isSameMonth, isToday } from 'date-fns';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { Box, Card, CardContent, IconButton, Skeleton, Stack, Typography } from '@mui/material';
import { useMonthEntries } from '@/features/entries/hooks/useMonthEntries';
import { buildCalendarWeeks } from '@/features/entries/lib/buildCalendarWeeks';
import { groupEntriesByDay } from '@/features/entries/lib/groupEntriesByDay';
import { formatDuration } from '@/features/timer/lib/formatDuration';
import styles from './EntriesCalendar.module.scss';

const WEEKDAY_LABELS = ['日', '月', '火', '水', '木', '金', '土'];

export function EntriesCalendar() {
  // 表示中の月(初期値は今月)
  const [month, setMonth] = useState(() => new Date());
  // 選択中の日付(null = 未選択)
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const { data: entries, isPending, isError } = useMonthEntries(month);

  // 日別グルーピングを 'yyyy-MM-dd' で引けるようにする
  const groups = groupEntriesByDay(entries ?? []);
  const groupByDay = new Map(groups.map((group) => [group.dateKey, group] as const));
  const weeks = buildCalendarWeeks(month);
  const selectedGroup = selectedDay ? groupByDay.get(format(selectedDay, 'yyyy-MM-dd')) : undefined;

  // 月移動時は選択をリセット(前の月の選択日が残ると紛らわしい)
  const moveMonth = (delta: number) => {
    setMonth((prev) => addMonths(prev, delta));
    setSelectedDay(null);
  };

  return (
    <Stack spacing={2}>
      <Stack direction="row" alignItems="center" spacing={1}>
        <IconButton aria-label="前の月" size="small" onClick={() => moveMonth(-1)}>
          <ChevronLeftIcon />
        </IconButton>
        <Typography variant="h6" component="h2">
          {format(month, 'yyyy年M月')}
        </Typography>
        <IconButton aria-label="次の月" size="small" onClick={() => moveMonth(1)}>
          <ChevronRightIcon />
        </IconButton>
      </Stack>

      {isPending && <Skeleton variant="rectangular" height={360} />}
      {isError && <Typography color="error">履歴の取得に失敗しました</Typography>}

      {!isPending && !isError && (
        <>
          <div className={styles.grid}>
            {WEEKDAY_LABELS.map((label) => (
              <div key={label} className={styles.weekday}>
                {label}
              </div>
            ))}
            {weeks.flat().map((day) => {
              const dateKey = format(day, 'yyyy-MM-dd');
              const group = groupByDay.get(dateKey);
              const isSelected =
                selectedDay !== null && format(selectedDay, 'yyyy-MM-dd') === dateKey;
              return (
                <button
                  key={dateKey}
                  type="button"
                  className={isSelected ? `${styles.day} ${styles.selected}` : styles.day}
                  aria-label={format(day, 'yyyy年M月d日')}
                  aria-pressed={isSelected}
                  // 前後の月の日は取得範囲外なので選択不可にする
                  disabled={!isSameMonth(day, month)}
                  onClick={() => setSelectedDay(day)}
                >
                  <span
                    className={
                      isToday(day) ? `${styles.dayNumber} ${styles.today}` : styles.dayNumber
                    }
                  >
                    {format(day, 'd')}
                  </span>
                  {group && (
                    <span className={styles.daySummary}>
                      <span>{group.entries.length}件</span>
                      <span>{formatDuration(group.totalMs)}</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {selectedDay && (
            <Box>
              <Typography variant="subtitle1" component="h3" sx={{ mb: 1 }}>
                {format(selectedDay, 'yyyy年M月d日')}の記録
              </Typography>
              {!selectedGroup && <Typography>エントリがありません</Typography>}
              {selectedGroup && (
                <Stack spacing={1}>
                  {selectedGroup.entries.map((entry) => (
                    <Card key={entry.id}>
                      <CardContent>
                        <Typography variant="h6">{entry.description ?? '(無題)'}</Typography>
                        <Stack direction="row" spacing={1} alignItems="center">
                          {/* プロジェクトカラーのドット */}
                          {entry.project && (
                            <Box
                              aria-hidden
                              sx={{
                                width: 10,
                                height: 10,
                                borderRadius: '50%',
                                bgcolor: entry.project.color,
                              }}
                            />
                          )}
                          <Typography variant="body2" color="text.secondary">
                            {entry.project?.name ?? '未分類'} ・ {formatDuration(entry.totalMs)}
                          </Typography>
                        </Stack>
                      </CardContent>
                    </Card>
                  ))}
                </Stack>
              )}
            </Box>
          )}
        </>
      )}
    </Stack>
  );
}
