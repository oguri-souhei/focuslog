// プロジェクト管理
import { ProjectsList } from '@/features/projects/components/ProjectsList';
import { PageHeading } from '@/shared/components/PageHeading';

export const metadata = { title: 'プロジェクト' };

export default function ProjectsPage() {
  return (
    <div>
      <PageHeading title="プロジェクト" />
      <ProjectsList />
    </div>
  );
}
