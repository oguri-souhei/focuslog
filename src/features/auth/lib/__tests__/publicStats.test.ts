// Prisma を import しない純粋関数のため node 環境で実行する(jsdom 不要で高速)
// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { computeStreak, sumTotalMs } from '@/features/auth/lib/publicStats';

// 基準日(UTC で 2026-06-11)
const today = new Date('2026-06-11T10:00:00Z');

describe('computeStreak', () => {
  it('今日まで連続して記録があれば連続日数を返す', () => {
    const dates = [
      new Date('2026-06-11T01:00:00Z'),
      new Date('2026-06-10T23:00:00Z'),
      new Date('2026-06-09T12:00:00Z'),
    ];
    expect(computeStreak(dates, today)).toBe(3);
  });

  it('途中で途切れている場合は直近の連続分だけ数える', () => {
    const dates = [
      new Date('2026-06-11T01:00:00Z'),
      // 6/10 が抜けている
      new Date('2026-06-09T12:00:00Z'),
      new Date('2026-06-08T12:00:00Z'),
    ];
    expect(computeStreak(dates, today)).toBe(1);
  });

  it('今日未記録でも昨日まで連続していればストリーク継続', () => {
    const dates = [new Date('2026-06-10T12:00:00Z'), new Date('2026-06-09T12:00:00Z')];
    expect(computeStreak(dates, today)).toBe(2);
  });

  it('今日も昨日も記録がなければ 0', () => {
    const dates = [new Date('2026-06-08T12:00:00Z')];
    expect(computeStreak(dates, today)).toBe(0);
  });

  it('空配列は 0', () => {
    expect(computeStreak([], today)).toBe(0);
  });

  it('同じ日に複数記録があっても 1 日として数える', () => {
    const dates = [new Date('2026-06-11T01:00:00Z'), new Date('2026-06-11T09:00:00Z')];
    expect(computeStreak(dates, today)).toBe(1);
  });
});

describe('sumTotalMs', () => {
  it('totalMs を合計する', () => {
    expect(sumTotalMs([{ totalMs: 1000 }, { totalMs: 2500 }])).toBe(3500);
  });

  it('空配列は 0', () => {
    expect(sumTotalMs([])).toBe(0);
  });
});
