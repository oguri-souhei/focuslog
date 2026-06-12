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

// stop() が返すエントリ作成用ペイロード(POST /api/entries の body の元になる)
export type StopPayload = {
  startedAt: string; // ISO 8601
  stoppedAt: string; // ISO 8601
  totalMs: number;
  description: string;
  projectId: string | null;
};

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
  stop: () => StopPayload;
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

      // NOTE: stop() は「計測値の確定 + 状態リセット + ペイロード返却」だけを行う純粋なアクション。
      // Zustand ストアは React ツリーの外にあるため queryClient(Context 経由)に触れない。
      // API コールと invalidateQueries は React 層(TimerPanel)の責務に分離することで、
      // ストアは fetch のモックなしでユニットテストできる。
      stop: () => {
        const { startedAt, accumulatedMs, description, projectId } = get();
        const now = Date.now();
        const totalMs = accumulatedMs + (startedAt ? now - startedAt : 0);

        // startedAt は「停止時刻 - 実作業時間」で算出(pause 中の時間は含めない)
        const payload: StopPayload = {
          startedAt: new Date(now - totalMs).toISOString(),
          stoppedAt: new Date(now).toISOString(),
          totalMs,
          description,
          projectId,
        };

        set({
          status: 'idle',
          startedAt: null,
          accumulatedMs: 0,
          description: '',
          projectId: null,
        });

        return payload;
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
