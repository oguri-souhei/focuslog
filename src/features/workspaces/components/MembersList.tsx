// メンバー一覧(owner のみアクセス想定、ロール変更可能)
import { prisma } from '@/shared/lib/prisma';
import { List, ListItem, ListItemText, Chip } from '@mui/material';

type Props = { workspaceId: string };

export async function MembersList({ workspaceId }: Props) {
  const members = await prisma.workspaceMember.findMany({
    where: { workspaceId },
    include: { user: { select: { id: true, email: true, name: true } } },
  });

  // TODO: ロール変更 UI(Select コンポーネント) + 招待リンク発行
  return (
    <List>
      {members.map((m) => (
        <ListItem key={m.userId}>
          <ListItemText primary={m.user.name} secondary={m.user.email} />
          <Chip label={m.role} />
        </ListItem>
      ))}
    </List>
  );
}
