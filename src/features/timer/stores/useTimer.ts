// タイマー状態管理(Zustand + persist)
// 詳細: ../Study/Front-End-Lv2/ForcusLog/要件定義.md
//
// 実装方針:
//  - status: 'idle' | 'running' | 'paused'
//  - startedAt: running 開始時の Date.now()(pause 中は null)
//  - accumulatedMs: pause 時の累積ミリ秒
//  - persist で localStorage に保存 → リロード後も継続
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type TimerStatus = 'idle' | 'running' | 'paused';

type TimerState = {
  status: TimerStatus;
  startedAt: number | null;
  accumulatedMs: number;
  description: string;
  projectId: string | null;
  // actions
  start: (params: { description: string; projectId: string | null }) => void;
  pause: () => void;
  resume: () => void;
  stop: () => Promise<void>;
  reset: () => void;
};

export const useTimer = create<TimerState>()(
  persist(
    (set, get) => ({
      status: 'idle',
      startedAt: null,
      accumulatedMs: 0,
      description: '',
      projectId: null,

      start: ({ description, projectId }) =>
        set({
          status: 'running',
          startedAt: Date.now(),
          accumulatedMs: 0,
          description,
          projectId,
        }),

      pause: () => {
        const { startedAt, accumulatedMs } = get();
        if (!startedAt) return;
        set({
          status: 'paused',
          startedAt: null,
          accumulatedMs: accumulatedMs + (Date.now() - startedAt),
        });
      },

      resume: () => set({ status: 'running', startedAt: Date.now() }),

      stop: async () => {
        const { startedAt, accumulatedMs, description, projectId } = get();
        const totalMs = accumulatedMs + (startedAt ? Date.now() - startedAt : 0);

        // TODO: API コール(POST /api/entries)で TimeEntry を作成する
        // TODO: TanStack Query の invalidateQueries で履歴一覧を再取得
        // 例:
        //   await fetch('/api/entries', {
        //     method: 'POST',
        //     headers: { 'Content-Type': 'application/json' },
        //     body: JSON.stringify({
        //       startedAt: new Date(Date.now() - totalMs).toISOString(),
        //       stoppedAt: new Date().toISOString(),
        //       totalMs,
        //       description,
        //       projectId,
        //       workspaceId: '???',  // ← 現在選択中のワークスペースを取得
        //     }),
        //   });

        set({
          status: 'idle',
          startedAt: null,
          accumulatedMs: 0,
          description: '',
          projectId: null,
        });
      },

      reset: () =>
        set({
          status: 'idle',
          startedAt: null,
          accumulatedMs: 0,
          description: '',
          projectId: null,
        }),
    }),
    {
      name: 'focuslog-timer',
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
