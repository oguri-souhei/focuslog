// ワークスペース一覧
import { WorkspacesList } from '@/features/workspaces/components/WorkspacesList';

export const metadata = { title: 'ワークスペース' };

export default function WorkspacesPage() {
  return (
    <div>
      <h1>ワークスペース</h1>
      <WorkspacesList />
    </div>
  );
}
