import { describe, expect, it } from 'vitest';
import { getPeriodRange, sumByProject, sumByDay } from '@/features/reports/lib/aggregate';

// NOTE: now を引数注入にしているので、テストは日付を固定して決定的に書ける
// (2026-06-10 は水曜日。ローカルタイムで生成して TZ 依存を避ける)
const wednesday = new Date(2026, 5, 10, 15, 30, 45);

describe('getPeriodRange', () => {
  describe('today', () => {
    it('当日の 00:00:00.000 〜 23:59:59.999 を返す', () => {
      const { from, to } = getPeriodRange('today', wednesday);

      expect(from).toEqual(new Date(2026, 5, 10, 0, 0, 0, 0));
      expect(to).toEqual(new Date(2026, 5, 10, 23, 59, 59, 999));
    });
  });

  describe('week(月曜始まり)', () => {
    it('水曜日なら同じ週の月曜 〜 日曜を返す', () => {
      const { from, to } = getPeriodRange('week', wednesday);

      expect(from).toEqual(new Date(2026, 5, 8, 0, 0, 0, 0));
      expect(to).toEqual(new Date(2026, 5, 14, 23, 59, 59, 999));
    });

    it('月曜日なら当日が週の開始になる', () => {
      const monday = new Date(2026, 5, 8, 9, 0);
      const { from } = getPeriodRange('week', monday);

      expect(from).toEqual(new Date(2026, 5, 8, 0, 0, 0, 0));
    });

    it('日曜日は前の月曜始まりの週に含まれる(日曜始まりにならない)', () => {
      const sunday = new Date(2026, 5, 14, 9, 0);
      const { from, to } = getPeriodRange('week', sunday);

      expect(from).toEqual(new Date(2026, 5, 8, 0, 0, 0, 0));
      expect(to).toEqual(new Date(2026, 5, 14, 23, 59, 59, 999));
    });
  });

  describe('month', () => {
    it('月初 〜 月末を返す', () => {
      const { from, to } = getPeriodRange('month', wednesday);

      expect(from).toEqual(new Date(2026, 5, 1, 0, 0, 0, 0));
      expect(to).toEqual(new Date(2026, 5, 30, 23, 59, 59, 999));
    });
  });
});

describe('sumByProject', () => {
  it('同じプロジェクトの totalMs を合算する', () => {
    const result = sumByProject([
      { totalMs: 1000, projectName: '学習', projectColor: '#3b82f6' },
      { totalMs: 2000, projectName: '業務', projectColor: '#10b981' },
      { totalMs: 3000, projectName: '学習', projectColor: '#3b82f6' },
    ]);

    expect(result.labels).toEqual(['学習', '業務']);
    expect(result.data).toEqual([4000, 2000]);
    expect(result.colors).toEqual(['#3b82f6', '#10b981']);
  });

  it('プロジェクト未設定のエントリは「未分類」にまとめる', () => {
    const result = sumByProject([
      { totalMs: 1000, projectName: null, projectColor: null },
      { totalMs: 2000, projectName: null, projectColor: null },
    ]);

    expect(result.labels).toEqual(['未分類']);
    expect(result.data).toEqual([3000]);
    // フォールバック色が割り当てられる
    expect(result.colors).toEqual(['#9e9e9e']);
  });

  it('エントリが空なら空の配列を返す', () => {
    const result = sumByProject([]);

    expect(result).toEqual({ labels: [], data: [], colors: [] });
  });
});

describe('sumByDay', () => {
  it('直近7日分を古い順に M/d ラベルで返し、エントリの無い日は 0 で埋める', () => {
    const result = sumByDay(
      [
        { startedAt: new Date(2026, 5, 10, 9, 0), totalMs: 1000 },
        { startedAt: new Date(2026, 5, 8, 9, 0), totalMs: 2000 },
      ],
      7,
      wednesday,
    );

    expect(result.labels).toEqual(['6/4', '6/5', '6/6', '6/7', '6/8', '6/9', '6/10']);
    expect(result.data).toEqual([0, 0, 0, 0, 2000, 0, 1000]);
  });

  it('同じ日の複数エントリは合算する', () => {
    const result = sumByDay(
      [
        { startedAt: new Date(2026, 5, 10, 9, 0), totalMs: 1000 },
        { startedAt: new Date(2026, 5, 10, 13, 0), totalMs: 500 },
      ],
      7,
      wednesday,
    );

    expect(result.data[6]).toBe(1500);
  });

  it('範囲外(7日より前・未来)のエントリは無視する', () => {
    const result = sumByDay(
      [
        { startedAt: new Date(2026, 5, 3, 9, 0), totalMs: 1000 }, // 8日前
        { startedAt: new Date(2026, 5, 11, 9, 0), totalMs: 2000 }, // 翌日
      ],
      7,
      wednesday,
    );

    expect(result.data).toEqual([0, 0, 0, 0, 0, 0, 0]);
  });

  it('日付の境界(00:00 と 23:59)は同じ日として扱う', () => {
    const result = sumByDay(
      [
        { startedAt: new Date(2026, 5, 10, 0, 0, 0), totalMs: 100 },
        { startedAt: new Date(2026, 5, 10, 23, 59, 59), totalMs: 200 },
      ],
      7,
      wednesday,
    );

    expect(result.data[6]).toBe(300);
  });
});
