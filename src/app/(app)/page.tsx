// タイマー画面(ホーム)
// 詳細: ../Study/Front-End-Lv2/ForcusLog/要件定義.md 「4. 画面一覧」
import { TimerPanel } from '@/features/timer/components/TimerPanel';

export default function HomePage() {
  // タイマーは主役画面。見出しはサイドバーのアクティブ表示に任せ、カードを中心に据える
  return <TimerPanel />;
}
