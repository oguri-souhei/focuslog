// localStorage カスタムフック
// 詳細: ../Study/Front-End-Lv2/ForcusLog/要件定義.md 「Lv2 評価項目マッピング」
//
// TODO(必須): 以下の責務を実装する
//   1. 初期値: localStorage に値があればパース、なければ initial
//   2. setValue: state を更新 + localStorage に書き込み
//   3. SSR ガード: typeof window === 'undefined' の時は initial を返す
//   4. JSON.parse / setItem の例外を try/catch でハンドリング
//   5. (オプション)別タブ同期: window.addEventListener('storage', ...)
//
// 参考実装:
//   function useLocalStorage<T>(key: string, initial: T): [T, (v: T) => void] {
//     const [value, setValue] = useState<T>(() => {
//       if (typeof window === 'undefined') return initial;
//       try {
//         const stored = localStorage.getItem(key);
//         return stored ? (JSON.parse(stored) as T) : initial;
//       } catch {
//         return initial;
//       }
//     });
//     useEffect(() => {
//       localStorage.setItem(key, JSON.stringify(value));
//     }, [key, value]);
//     return [value, setValue];
//   }

import { useState, useEffect } from 'react';

export function useLocalStorage<T>(key: string, initial: T): [T, (v: T) => void] {
  const [value, setValue] = useState<T>(() => {
    // SSR ガード
    if (typeof window === 'undefined') return initial;

    try {
      const stored = localStorage.getItem(key);
      if (!stored) return initial;

      return JSON.parse(stored) as T;
    } catch (e) {
      console.error(e);
      return initial;
    }
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}
