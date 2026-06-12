// メンバー一覧(owner のみアクセス想定、ロール変更可能)
import { prisma } from '@/shared/lib/prisma';
import { List, ListItem, ListItemText, Chip, Stack, Box } from '@mui/material';
import { InviteDialog } from './InviteDialog';
import { MemberRowActions } from './MemberRowActions';

type Props = { workspaceId: string };

export async function MembersList({ workspaceId }: Props) {
  const members = await prisma.workspaceMember.findMany({
    where: { workspaceId },
    include: { user: { select: { id: true, email: true, name: true } } },
  });

  return (
    <Stack spacing={2}>
      <Box sx={{ alignSelf: 'flex-end' }}>
        <InviteDialog workspaceId={workspaceId} />
      </Box>
      <List>
        {members.map((m) => (
          <ListItem key={m.userId}>
            <ListItemText primary={m.user.name} secondary={m.user.email} />
            {m.role === 'owner' ? (
              // owner のロールは変更・削除不可なので固定表示
              <Chip label="owner" />
            ) : (
              <MemberRowActions
                workspaceId={workspaceId}
                userId={m.userId}
                role={m.role}
                name={m.user.name}
              />
            )}
          </ListItem>
        ))}
      </List>
    </Stack>
  );
}
