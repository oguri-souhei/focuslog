// エントリ履歴(リスト/カレンダーの表示切り替えはクライアントコンポーネント EntriesView が担う)
import { EntriesView } from '@/features/entries/components/EntriesView';
import { PageHeading } from '@/shared/components/PageHeading';

export const metadata = { title: '履歴' };

export default function EntriesPage() {
  return (
    <div>
      <PageHeading title="履歴" />
      <EntriesView />
    </div>
  );
}
