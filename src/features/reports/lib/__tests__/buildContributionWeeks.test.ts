import { describe, expect, it } from 'vitest';
import { format, startOfYear } from 'date-fns';
import { bucketLevel, buildContributionWeeks } from '@/features/reports/lib/buildContributionWeeks';

// 全週・全日をフラットにして yyyy-MM-dd で探せるようにするヘルパ
const flat = (weeks: ReturnType<typeof buildContributionWeeks>) => weeks.flat();
const findDay = (weeks: ReturnType<typeof buildContributionWeeks>, key: string) =>
  flat(weeks).find((day) => format(day.date, 'yyyy-MM-dd') === key);

const HOUR = 60 * 60 * 1000;

describe('bucketLevel', () => {
  it('記録なしは 0', () => {
    expect(bucketLevel(0)).toBe(0);
  });

  it('0 < t < 1h は 1', () => {
    expect(bucketLevel(1)).toBe(1);
    expect(bucketLevel(HOUR - 1)).toBe(1);
  });

  it('1h <= t < 2h は 2', () => {
    expect(bucketLevel(HOUR)).toBe(2);
    expect(bucketLevel(2 * HOUR - 1)).toBe(2);
  });

  it('2h <= t < 4h は 3', () => {
    expect(bucketLevel(2 * HOUR)).toBe(3);
    expect(bucketLevel(4 * HOUR - 1)).toBe(3);
  });

  it('4h 以上は 4', () => {
    expect(bucketLevel(4 * HOUR)).toBe(4);
    expect(bucketLevel(10 * HOUR)).toBe(4);
  });
});

describe('buildContributionWeeks', () => {
  // 2026-06-13 は土曜、startOfYear は 2026-01-01(木)
  const now = new Date('2026-06-13T08:00:00');
  const yearStart = startOfYear(now);

  it('日曜始まりの7日週で構成される', () => {
    const weeks = buildContributionWeeks([], yearStart, now);

    expect(weeks.every((week) => week.length === 7)).toBe(true);
    expect(weeks.every((week) => week[0]?.date.getDay() === 0)).toBe(true);
  });

  it('グリッドは年初を含む週の日曜から now を含む週の土曜まで', () => {
    const weeks = buildContributionWeeks([], yearStart, now);
    const days = flat(weeks);

    // 2026-01-01(木)を含む週の日曜 = 2025-12-28
    expect(format(days[0]!.date, 'yyyy-MM-dd')).toBe('2025-12-28');
    // now(2026-06-13 土)を含む週の土曜 = 2026-06-13
    expect(format(days[days.length - 1]!.date, 'yyyy-MM-dd')).toBe('2026-06-13');
  });

  it('年初より前の日は範囲外(inRange=false)', () => {
    const weeks = buildContributionWeeks([], yearStart, now);

    expect(findDay(weeks, '2025-12-28')?.inRange).toBe(false);
    expect(findDay(weeks, '2025-12-31')?.inRange).toBe(false);
    expect(findDay(weeks, '2026-01-01')?.inRange).toBe(true);
  });

  it('now より後の日は範囲外(inRange=false)', () => {
    // now を水曜にすると同じ週の木〜土が未来になる
    const wed = new Date('2026-06-10T08:00:00');
    const weeks = buildContributionWeeks([], startOfYear(wed), wed);

    expect(findDay(weeks, '2026-06-10')?.inRange).toBe(true);
    expect(findDay(weeks, '2026-06-11')?.inRange).toBe(false);
    expect(findDay(weeks, '2026-06-13')?.inRange).toBe(false);
  });

  it('同じ日のエントリを合算し、合計から level を決める', () => {
    const entries = [
      { startedAt: new Date('2026-03-10T09:00:00'), totalMs: 1 * HOUR },
      { startedAt: new Date('2026-03-10T14:00:00'), totalMs: 1.5 * HOUR },
    ];
    const weeks = buildContributionWeeks(entries, yearStart, now);
    const day = findDay(weeks, '2026-03-10');

    expect(day?.totalMs).toBe(2.5 * HOUR);
    expect(day?.level).toBe(3); // 2h <= 2.5h < 4h
  });

  it('エントリが無い日は totalMs=0 / level=0', () => {
    const weeks = buildContributionWeeks([], yearStart, now);
    const day = findDay(weeks, '2026-03-10');

    expect(day?.totalMs).toBe(0);
    expect(day?.level).toBe(0);
  });
});
