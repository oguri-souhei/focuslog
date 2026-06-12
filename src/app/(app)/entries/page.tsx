// エントリ履歴(一覧はクライアントコンポーネント。ローディングは EntriesList 内のスケルトンが担う)
import { EntriesList } from '@/features/entries/components/EntriesList';

export const metadata = { title: '履歴' };

export default function EntriesPage() {
  return (
    <div>
      <h1>履歴</h1>
      <EntriesList />
    </div>
  );
}
