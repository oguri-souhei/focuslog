'use client';

import { useQuery } from '@tanstack/react-query';

export type ReportData = {
  byProject: { labels: string[]; data: number[]; colors: string[] };
  daily: { labels: string[]; data: number[] };
  totals: { todayMs: number; weekMs: number; monthMs: number };
};

export function useReportData() {
  return useQuery<ReportData>({
    queryKey: ['reports'],
    queryFn: async () => {
      const res = await fetch('/api/reports');
      if (!res.ok) throw new Error('Failed to fetch reports');
      return res.json();
    },
  });
}
