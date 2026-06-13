# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

回答・コメントは日本語で書くこと(コードベース内のコメントも日本語が基本)。

## プロジェクト概要

FocusLog — 時間記録(タイムトラッキング)アプリ。Next.js 15 (App Router) + TypeScript strict。学習・ポートフォリオ用プロジェクトで、未実装箇所は `TODO` コメントで明示されている(`grep -rn "TODO" src/`)。実装フェーズの一覧は README.md にある。

## コマンド

```bash
# 初回セットアップ(パッケージマネージャは pnpm。corepack enable で有効化推奨)
cp .env.example .env           # NEXTAUTH_SECRET 等を設定
pnpm install                   # 依存インストール
docker compose up -d db        # PostgreSQL 起動
pnpm exec prisma migrate dev   # マイグレーション + Client 生成

pnpm dev                       # 開発サーバ (http://localhost:3000)
pnpm build                     # 本番ビルド(lint も実行される)
pnpm lint                      # ESLint(lint:fix で自動修正)
pnpm format:check              # Prettier チェック(format で書き込み)
pnpm typecheck                 # tsc --noEmit

pnpm test                      # Vitest(watch モード)
pnpm test:run                  # 一括実行
pnpm exec vitest run src/features/auth/lib/__tests__/jwt.test.ts   # 単一ファイル
pnpm test:coverage             # カバレッジ

pnpm prisma:generate           # Prisma Client 再生成(schema 変更後)
pnpm prisma:migrate            # migrate dev
pnpm prisma:seed               # シードデータ投入
```

CI(`.github/workflows/ci.yml`)は lint → format:check → typecheck → test → build を全て実行する。コミット時は husky + lint-staged が staged ファイルに `eslint --fix` と `prettier --write` を自動適用する。

## アーキテクチャ

### ディレクトリ構成(feature ベース)

- `src/app/` — ルーティングのみ。ロジックは持たず features を組み立てる
  - `(app)/` — 認証必須ページ(サイドバー付きレイアウト): タイマー、entries、projects、reports、workspaces、settings
  - `(auth)/` — login / signup
  - `(public)/u/[handle]` — 公開プロフィール(ISR)
  - `api/` — Route Handlers(auth、entries、projects)
- `src/features/<domain>/` — `components` / `hooks` / `lib` / `stores`。テストは各所の `__tests__/` に同居
- `src/shared/` — 横断的な components / hooks / lib(prisma、theme)/ stores / types
- パスエイリアス: `@/*` → `./src/*`

### 認証(独自 JWT が本線)

- `jose` ベースの独自 JWT(`src/features/auth/lib/jwt.ts`)。Edge Runtime 対応のため jsonwebtoken ではなく jose を使う
- `access_token`(15分)/ `refresh_token`(7日)を httpOnly Cookie に保存(`cookies.ts`)
- `src/middleware.ts` が Edge で全保護パスをガードし、未認証は `/login?from=<元パス>` へリダイレクト。公開パスは `PUBLIC_PATHS` で管理
- Server Component / Route Handler からは `getCurrentUser()` でユーザー取得
- NextAuth v5 (beta) の設定(`nextauth.ts`)も存在するが未完成(TODO)
- バリデーションは Zod スキーマ(`features/*/lib/schemas.ts`)をフォーム(react-hook-form + zodResolver)と API の両方で共用する

### 状態管理

- クライアント状態: Zustand(タイマーは persist + localStorage でリロード耐性あり)
- サーバー状態: TanStack Query

### データモデル(Prisma + PostgreSQL)

マルチテナント構造: `Workspace` を中心に `WorkspaceMember`(role: owner/editor/viewer)、`Project`、`Tag`、`TimeEntry` がぶら下がる。`TimeEntry` が中核モデル(startedAt/stoppedAt/totalMs、project・tags は任意)。ユーザーには `SystemRole`(user/admin)もある。API では workspace 所属チェックとロール検証が必要(一部 TODO)。

### テスト

- Vitest + jsdom + Testing Library + MSW
- MSW は `tests/setup.ts` で `onUnhandledRequest: 'error'` で起動 — テスト中の fetch は `tests/mocks/handlers.ts` にハンドラが無いと失敗する
- `tests/setup.ts` は Node 22 の実験的 localStorage グローバルを jsdom 用インメモリ実装で上書きしている(消さないこと)
- UI 変更には MUI v6 + SCSS Modules を使用
