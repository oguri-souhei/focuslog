import { describe, expect, it } from 'vitest';
import { format } from 'date-fns';
import { buildCalendarWeeks } from '@/features/entries/lib/buildCalendarWeeks';

// 比較しやすいよう 'yyyy-MM-dd' の二次元配列に変換する
const toKeys = (weeks: Date[][]) =>
  weeks.map((week) => week.map((day) => format(day, 'yyyy-MM-dd')));

describe('buildCalendarWeeks', () => {
  it('月初を含む週の日曜から月末を含む週の土曜までを7日ずつ返す', () => {
    // 2026年6月: 6/1(月)〜6/30(火) → 5/31(日)〜7/4(土) の5週
    const weeks = buildCalendarWeeks(new Date('2026-06-15T00:00:00'));
    const keys = toKeys(weeks);

    expect(weeks).toHaveLength(5);
    expect(weeks.every((week) => week.length === 7)).toBe(true);
    expect(keys[0]?.[0]).toBe('2026-05-31');
    expect(keys[4]?.[6]).toBe('2026-07-04');
  });

  it('週がちょうど月に収まる場合は前後の月の日を含まない', () => {
    // 2026年2月: 2/1(日)〜2/28(土) → ちょうど4週
    const weeks = buildCalendarWeeks(new Date('2026-02-10T00:00:00'));
    const keys = toKeys(weeks);

    expect(weeks).toHaveLength(4);
    expect(keys[0]?.[0]).toBe('2026-02-01');
    expect(keys[3]?.[6]).toBe('2026-02-28');
  });

  it('各週は日曜始まり', () => {
    const weeks = buildCalendarWeeks(new Date('2026-06-15T00:00:00'));

    expect(weeks.every((week) => week[0]?.getDay() === 0)).toBe(true);
  });
});
