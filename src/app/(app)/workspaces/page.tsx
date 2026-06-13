// ワークスペース一覧
import { WorkspacesList } from '@/features/workspaces/components/WorkspacesList';
import { PageHeading } from '@/shared/components/PageHeading';

export const metadata = { title: 'ワークスペース' };

export default function WorkspacesPage() {
  return (
    <div>
      <PageHeading title="ワークスペース" />
      <WorkspacesList />
    </div>
  );
}
