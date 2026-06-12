// ワークスペース一覧
import { prisma } from '@/shared/lib/prisma';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import Link from 'next/link';
import { Card, CardContent, Typography, Stack, Chip, Box } from '@mui/material';
import { CreateWorkspaceDialog } from './CreateWorkspaceDialog';

export async function WorkspacesList() {
  const user = await getCurrentUser();
  if (!user) return null;

  const memberships = await prisma.workspaceMember.findMany({
    where: { userId: user.id },
    include: { workspace: true },
  });

  return (
    <Stack spacing={2}>
      <Box sx={{ alignSelf: 'flex-end' }}>
        <CreateWorkspaceDialog />
      </Box>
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
