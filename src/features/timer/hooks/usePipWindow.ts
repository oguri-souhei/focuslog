// Document Picture-in-Picture ウィンドウのライフサイクル管理フック
//
// 制約: requestWindow() はユーザー操作(クリック等)を必要とするため、open() は
// 必ずユーザーのクリックハンドラ内から呼ぶこと。タブを離れた瞬間の自動オープンは
// ブラウザ仕様上できない(visibilitychange はユーザー操作と見なされない)。
import { useCallback, useEffect, useRef, useState } from 'react';

type UsePipWindow = {
  pipWindow: Window | null;
  isSupported: boolean;
  open: () => Promise<void>;
  close: () => void;
};

export function usePipWindow(): UsePipWindow {
  const [pipWindow, setPipWindow] = useState<Window | null>(null);
  // visibilitychange リスナや unmount 時に最新のウィンドウを参照するための ref
  const pipWindowRef = useRef<Window | null>(null);

  const isSupported = typeof window !== 'undefined' && 'documentPictureInPicture' in window;

  const reset = useCallback(() => {
    pipWindowRef.current = null;
    setPipWindow(null);
  }, []);

  const close = useCallback(() => {
    pipWindowRef.current?.close();
    reset();
  }, [reset]);

  const open = useCallback(async () => {
    const dpip = window.documentPictureInPicture;
    if (!dpip) return;

    const w = await dpip.requestWindow({ width: 300, height: 220 });
    // 別ドキュメントなので最低限のリセットだけ施す(配色等は描画側のインラインスタイルで対応)
    w.document.body.style.margin = '0';
    // ユーザーが PIP ウィンドウを手動で閉じたら状態を同期する
    w.addEventListener('pagehide', reset, { once: true });

    pipWindowRef.current = w;
    setPipWindow(w);
  }, [reset]);

  // NOTE: 以前は visibilitychange で「タブに戻ったら閉じる」処理を入れていたが、
  // PIP の目的(タブを離れている間こそ表示し続ける)に反し、可視/フォーカスの遷移で
  // PIP が消える不具合になっていたため撤去した。閉じるのは停止(idle)/手動クローズ/
  // アンマウントのみ(idle は TimerPanel、手動クローズは下の pagehide で同期)。

  // アンマウント時に開いたままのウィンドウを閉じる
  useEffect(() => {
    return () => {
      pipWindowRef.current?.close();
    };
  }, []);

  return { pipWindow, isSupported, open, close };
}
