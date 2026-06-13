// usePipWindow のテスト(Document PiP API をモックして検証)
import { describe, it, expect, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { usePipWindow } from '@/features/timer/hooks/usePipWindow';

// 最小限の偽 PiP ウィンドウ。close() は pagehide リスナを発火する(実ブラウザ準拠)。
function makeFakeWindow() {
  const listeners: Record<string, Array<() => void>> = {};
  return {
    document: { body: { style: {} as Record<string, string> } },
    addEventListener: (type: string, cb: () => void) => {
      (listeners[type] ??= []).push(cb);
    },
    removeEventListener: vi.fn(),
    close: vi.fn(() => {
      (listeners['pagehide'] ?? []).forEach((cb) => cb());
    }),
  } as unknown as Window;
}

function installPip(fakeWin: Window) {
  const requestWindow = vi.fn().mockResolvedValue(fakeWin);
  Object.defineProperty(window, 'documentPictureInPicture', {
    value: { requestWindow, window: null },
    configurable: true,
    writable: true,
  });
  return requestWindow;
}

afterEach(() => {
  // 次テストへ影響しないように削除
  // @ts-expect-error -- テスト用の後始末
  delete window.documentPictureInPicture;
});

describe('usePipWindow', () => {
  it('API 非対応なら isSupported は false', () => {
    const { result } = renderHook(() => usePipWindow());
    expect(result.current.isSupported).toBe(false);
  });

  it('API 対応なら isSupported は true', () => {
    installPip(makeFakeWindow());
    const { result } = renderHook(() => usePipWindow());
    expect(result.current.isSupported).toBe(true);
  });

  it('open() で requestWindow が呼ばれ pipWindow が設定される', async () => {
    const fakeWin = makeFakeWindow();
    const requestWindow = installPip(fakeWin);

    const { result } = renderHook(() => usePipWindow());
    await act(async () => {
      await result.current.open();
    });

    expect(requestWindow).toHaveBeenCalledTimes(1);
    expect(result.current.pipWindow).toBe(fakeWin);
  });

  it('close() でウィンドウが閉じられ pipWindow が null に戻る', async () => {
    const fakeWin = makeFakeWindow();
    installPip(fakeWin);

    const { result } = renderHook(() => usePipWindow());
    await act(async () => {
      await result.current.open();
    });
    act(() => {
      result.current.close();
    });

    expect(fakeWin.close).toHaveBeenCalled();
    expect(result.current.pipWindow).toBeNull();
  });

  it('visibilitychange(タブ切替)では PIP を閉じない(タブを離れても表示し続ける)', async () => {
    const fakeWin = makeFakeWindow();
    installPip(fakeWin);

    const { result } = renderHook(() => usePipWindow());
    await act(async () => {
      await result.current.open();
    });
    expect(result.current.pipWindow).toBe(fakeWin);

    // PIP の目的はタブを離れている間も表示し続けること。
    // opener の可視状態が変わっても PIP は閉じてはならない。
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });

    expect(fakeWin.close).not.toHaveBeenCalled();
    expect(result.current.pipWindow).toBe(fakeWin);
  });

  it('ユーザーが手動で閉じる(pagehide)と pipWindow が null に戻る', async () => {
    const fakeWin = makeFakeWindow();
    installPip(fakeWin);

    const { result } = renderHook(() => usePipWindow());
    await act(async () => {
      await result.current.open();
    });

    // PiP ウィンドウ側の close() = pagehide 発火
    act(() => {
      fakeWin.close();
    });

    expect(result.current.pipWindow).toBeNull();
  });
});
