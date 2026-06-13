// MSW ハンドラ(API モック)
// 詳細: ../Study/Front-End-Lv2/ForcusLog/要件定義.md
import { http, HttpResponse } from 'msw';

export const handlers = [
  http.get('/api/projects', () => {
    return HttpResponse.json({
      projects: [
        { id: 'p1', name: '学習', color: '#3b82f6', workspaceId: 'ws1' },
        { id: 'p2', name: '業務', color: '#10b981', workspaceId: 'ws1' },
      ],
    });
  }),

  http.get('/api/workspaces/current', () => {
    return HttpResponse.json({ workspace: { id: 'ws1', name: '個人', role: 'owner' } });
  }),

  http.post('/api/entries', async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json({ entry: { id: 'new', ...(body as object) } }, { status: 201 });
  }),

  // TODO: 必要なエンドポイントのモックを追加
];
