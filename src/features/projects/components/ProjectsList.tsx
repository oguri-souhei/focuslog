// プロジェクト一覧
'use client';

import { useQuery } from '@tanstack/react-query';
import { Grid, Card, CardContent, Typography } from '@mui/material';

export function ProjectsList() {
  const { data, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const res = await fetch('/api/projects');
      if (!res.ok) throw new Error('Failed to fetch');
      return res.json();
    },
  });

  if (isLoading) return <p>読み込み中...</p>;

  // TODO: 「+ 新規作成」ボタン + モーダルで CRUD
  // TODO: 各カードに編集・削除アクション
  // TODO: アーカイブ機能(archivedAt の更新)
  return (
    <Grid container spacing={2}>
      {(data?.projects ?? []).map((p: { id: string; name: string; color: string }) => (
        <Grid key={p.id} item xs={12} sm={6} md={4}>
          <Card>
            <CardContent>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span
                  style={{
                    display: 'inline-block',
                    width: 16,
                    height: 16,
                    borderRadius: '50%',
                    background: p.color,
                  }}
                />
                <Typography variant="h6">{p.name}</Typography>
              </div>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}
