# FocusLog

学習・作業時間を計測し、可視化する**個人向けタイムトラッキングアプリ**。
フロントエンドエンジニア Lv2 試験の成果物。

要件定義: `~/work/Obsidian/.../Study/Front-End-Lv2/ForcusLog/要件定義.md`

---

## 技術スタック

- Next.js 15 (App Router) / TypeScript (strict)
- MUI v6 + SCSS Modules
- Zustand(Client State)+ TanStack Query(Server State)
- React Hook Form + Zod
- Chart.js(`next/dynamic` + `ssr: false` で遅延ロード)
- NextAuth.js(Auth.js v5)+ JWT(jose)+ bcryptjs
- Prisma + PostgreSQL
- Vitest + RTL + MSW
- Docker + docker-compose

## ディレクトリ構成

```
focuslog/
├── docker/                  Dockerfile.dev
├── prisma/                  schema.prisma, seed.ts
├── src/
│   ├── app/                 Next.js App Router
│   │   ├── (auth)/          認証不要グループ
│   │   ├── (app)/           認証必須グループ
│   │   ├── (public)/        公開ページ (ISR)
│   │   ├── admin/           管理画面
│   │   └── api/             Route Handlers
│   ├── features/            機能別モジュール
│   │   ├── timer/           components / hooks / stores / lib
│   │   ├── entries/
│   │   ├── projects/
│   │   ├── reports/
│   │   ├── auth/
│   │   └── workspaces/
│   ├── shared/              共通(useLocalStorage, prisma, theme)
│   └── middleware.ts        認証ガード
└── tests/                   テスト共通 + MSW
```

## セットアップ

### 1. 依存パッケージのインストール

パッケージマネージャは **pnpm**(Node 同梱の corepack で有効化できる)。

```bash
cd focuslog
corepack enable            # package.json の packageManager 指定 pnpm を有効化
pnpm install
```

### 2. 環境変数

```bash
cp .env.example .env
# .env を編集して NEXTAUTH_SECRET 等を設定
```

ランダムな文字列の生成例:

```bash
openssl rand -base64 32
```

### 3. Docker で起動

```bash
docker compose up -d db        # DB だけ先に起動
pnpm exec prisma migrate dev   # マイグレーション
pnpm prisma:seed               # シードデータ投入
docker compose up app          # アプリ起動(ホストの pnpm install 済みなら pnpm dev でも可)
```

http://localhost:3000 でアクセス。

### 4. 開発コマンド

```bash
pnpm dev                 # 開発サーバ
pnpm lint                # ESLint
pnpm format              # Prettier 適用
pnpm typecheck           # TS 型チェック
pnpm test                # Vitest(watch)
pnpm test:run            # Vitest(1回実行)
pnpm test:coverage       # カバレッジ計測
pnpm analyze             # Bundle Analyzer(本番ビルド + 計測)
pnpm prisma:studio       # Prisma Studio(DB GUI)
```

## TODO 一覧(ロジック実装すべき箇所)

実装が必要な箇所には**ファイル内に `TODO` コメント**を入れています。
全 TODO の検索: `grep -rn "TODO" src/`

### Phase 1: 認証(優先度高)

- [ ] `src/features/auth/lib/nextauth.ts` — NextAuth callbacks(jwt / session)を実装
- [ ] `src/features/auth/components/LoginForm.tsx` — `signIn()` 呼び出し
- [ ] `src/features/auth/components/SignupForm.tsx` — 登録 API コール
- [ ] `src/app/api/auth/signup/route.ts` — **未作成** 新規登録 API を実装
- [ ] `src/app/api/auth/refresh/route.ts` — **未作成** リフレッシュ API を実装
- [ ] `src/middleware.ts` — リフレッシュトークンによる自動更新ロジック
- [ ] `src/features/auth/lib/jwt.ts` — トークン rotation のための BlockList

### Phase 2: コア機能

- [ ] `src/shared/hooks/useLocalStorage.ts` — **必須** 実装(コメント内に参考実装あり)
- [ ] `src/features/timer/stores/useTimer.ts` — `stop()` の API コール部分
- [ ] `src/features/timer/components/TimerPanel.tsx` — プロジェクト選択 UI
- [ ] `src/features/projects/components/ProjectsList.tsx` — CRUD モーダル
- [ ] `src/features/entries/components/EntriesList.tsx` — 日別グルーピング、ページング
- [ ] `src/app/api/entries/route.ts` — workspace 所属チェック
- [ ] `src/app/api/projects/route.ts` — ロール検証(editor 以上)

### Phase 3: レポート

- [ ] `src/features/reports/components/ReportSummary.tsx` — 期間別集計(今週/今月)
- [ ] `src/features/reports/components/PieChart.tsx` — 実データ接続
- [ ] `src/features/reports/components/BarChart.tsx` — 実データ接続
- [ ] `src/features/auth/lib/getPublicProfile.ts` — 統計集計実装

### Phase 4: 仕上げ

- [ ] `src/shared/lib/theme.ts` — ダークモード対応
- [ ] `src/features/auth/components/SettingsPanel.tsx` — テーマ反映ロジック
- [ ] `prisma/seed.ts` — 過去30日分のサンプルデータ100件生成
- [ ] テスト追加(現状は formatDuration、permissions、useLocalStorage の3本だけ)
- [ ] @next/bundle-analyzer で Before/After 計測(`pnpm analyze`)

## 起動チェック手順

```bash
# 1. 依存インストール
corepack enable
pnpm install

# 2. .env 作成
cp .env.example .env

# 3. DB だけ起動
docker compose up -d db

# 4. Prisma migrate + generate
pnpm exec prisma migrate dev --name init
pnpm exec prisma generate

# 5. Seed
pnpm prisma:seed

# 6. 開発サーバ
pnpm dev
```

## アピールポイント(プレゼン用)

1. **公開ページは ISR、認証後は RSC + middleware で保護** — レンダリング方式の使い分け
2. **タイマー状態は Zustand persist + localStorage** — リロード耐性
3. **Chart.js は `next/dynamic + ssr: false`** — Bundle Before/After で数字を示す
4. **RBAC は middleware + RSC + API の3層防御** — 多層防御
5. **`never` 型による exhaustive チェック** — ロール判定 / タイマー状態
