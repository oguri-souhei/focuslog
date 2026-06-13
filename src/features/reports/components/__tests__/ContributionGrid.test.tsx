import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import type {
  ContributionDay,
  ContributionWeek,
} from '@/features/reports/lib/buildContributionWeeks';
import { ContributionGrid } from '@/features/reports/components/ContributionGrid';

const day = (
  dateStr: string,
  totalMs: number,
  level: ContributionDay['level'],
  inRange: boolean,
): ContributionDay => ({ date: new Date(dateStr), totalMs, level, inRange });

// 日曜始まりの1週。先頭は範囲外(プレースホルダ)、以降は範囲内
const week: ContributionWeek = [
  day('2026-06-07', 0, 0, false), // 範囲外
  day('2026-06-08', 0, 0, true), // 記録なし
  day('2026-06-09', 3600000, 2, true), // 1時間
  day('2026-06-10', 9000000, 3, true), // 2時間30分
  day('2026-06-11', 0, 0, true),
  day('2026-06-12', 0, 0, true),
  day('2026-06-13', 0, 0, true),
];

describe('ContributionGrid', () => {
  it('週 × 7日ぶんのセルを描画する', () => {
    render(<ContributionGrid weeks={[week, week]} />);

    expect(screen.getAllByTestId('contribution-cell')).toHaveLength(14);
  });

  it('範囲内セルは level を data-level 属性で持つ', () => {
    render(<ContributionGrid weeks={[week]} />);

    const cells = screen.getAllByTestId('contribution-cell');
    // 並びは [範囲外, 記録なし(0), 1h(2), 2.5h(3), 0, 0, 0]
    expect(cells[2]).toHaveAttribute('data-level', '2');
    expect(cells[3]).toHaveAttribute('data-level', '3');
    expect(cells[1]).toHaveAttribute('data-level', '0');
  });

  it('記録のある日は title に日付と時間を表示する', () => {
    render(<ContributionGrid weeks={[week]} />);

    expect(screen.getByTitle('6/9: 01:00:00')).toBeInTheDocument();
    expect(screen.getByTitle('6/10: 02:30:00')).toBeInTheDocument();
  });

  it('記録のない範囲内の日は title に「記録なし」を表示する', () => {
    render(<ContributionGrid weeks={[week]} />);

    expect(screen.getByTitle('6/8: 記録なし')).toBeInTheDocument();
  });

  it('範囲外の日は title を持たない(プレースホルダ)', () => {
    render(<ContributionGrid weeks={[week]} />);

    // 範囲外(6/7)は data-level を持たない
    const cells = screen.getAllByTestId('contribution-cell');
    expect(cells[0]).not.toHaveAttribute('data-level');
    expect(screen.queryByTitle(/6\/7/)).not.toBeInTheDocument();
  });
});
