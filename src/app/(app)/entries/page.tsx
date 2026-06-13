// エントリ履歴(一覧はクライアントコンポーネント。ローディングは EntriesList 内のスケルトンが担う)
import { EntriesList } from '@/features/entries/components/EntriesList';
import { PageHeading } from '@/shared/components/PageHeading';

export const metadata = { title: '履歴' };

export default function EntriesPage() {
  return (
    <div>
      <PageHeading title="履歴" />
      <EntriesList />
    </div>
  );
}
