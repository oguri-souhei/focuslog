// エントリ履歴(RSC + Streaming)
import { Suspense } from 'react';
import { EntriesList } from '@/features/entries/components/EntriesList';
import { EntriesListSkeleton } from '@/features/entries/components/EntriesListSkeleton';

export const metadata = { title: '履歴' };

export default function EntriesPage() {
  return (
    <div>
      <h1>履歴</h1>
      {/* Suspense 境界 = ストリーミング表示の見せ場 */}
      <Suspense fallback={<EntriesListSkeleton />}>
        <EntriesList />
      </Suspense>
    </div>
  );
}
