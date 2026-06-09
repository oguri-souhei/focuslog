// ワークスペース一覧
import { prisma } from '@/shared/lib/prisma';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import Link from 'next/link';
import { Card, CardContent, Typography, Stack, Chip } from '@mui/material';

export async function WorkspacesList() {
  const user = await getCurrentUser();
  if (!user) return null;

  const memberships = await prisma.workspaceMember.findMany({
    where: { userId: user.id },
    include: { workspace: true },
  });

  // TODO: 「+ 新規作成」ボタン
  return (
    <Stack spacing={2}>
      {memberships.map((m) => (
        <Link key={m.workspaceId} href={`/workspaces/${m.workspaceId}/members`}>
          <Card>
            <CardContent>
              <Typography variant="h6">{m.workspace.name}</Typography>
              <Chip label={m.role} size="small" sx={{ mt: 1 }} />
            </CardContent>
          </Card>
        </Link>
      ))}
    </Stack>
  );
}
