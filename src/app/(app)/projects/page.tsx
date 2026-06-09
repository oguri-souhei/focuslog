// プロジェクト管理
import { ProjectsList } from '@/features/projects/components/ProjectsList';

export const metadata = { title: 'プロジェクト' };

export default function ProjectsPage() {
  return (
    <div>
      <h1>プロジェクト</h1>
      <ProjectsList />
    </div>
  );
}
