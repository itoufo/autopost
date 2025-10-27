# Instagram Research App - プロジェクトルール

このドキュメントは、Instagram Research Appのプロジェクト開発におけるルールとガイドラインをまとめたものです。

## プロジェクト概要

Instagram Graph APIを活用して、複数のInstagramビジネスアカウントのリサーチ・分析を行うWebアプリケーション。

### 主な機能
- 複数アカウント管理
- プロフィール分析（フォロワー数、フォロー数、投稿数など）
- 投稿パフォーマンス分析（いいね数、コメント数の可視化）
- ハッシュタグ分析（頻度分析、ランキング表示）

## 技術スタック

### フロントエンド
- **フレームワーク**: Vite + React
- **言語**: TypeScript
- **ルーティング**: React Router
- **データ可視化**: Recharts

### バックエンド・データベース
- **データベース**: Supabase (PostgreSQL)
- **API**: Instagram Graph API / Facebook Graph API

### 開発ツール
- **リンター**: ESLint
- **パッケージマネージャー**: npm

## ディレクトリ構造

```
autopost/
├── src/
│   ├── components/        # Reactコンポーネント
│   ├── pages/            # ページコンポーネント
│   ├── services/         # API・データベースサービス
│   ├── config/           # 設定ファイル
│   ├── types/            # TypeScript型定義
│   └── main.tsx          # エントリーポイント
├── public/               # 静的ファイル
├── dist/                 # ビルド出力
├── supabase/
│   ├── migrations/       # データベースマイグレーションファイル
│   └── functions/        # Supabase Edge Functions
│       ├── facebook-data-deletion/           # ユーザーデータ削除エンドポイント
│       ├── facebook-data-deletion-status/    # 削除ステータス確認エンドポイント
│       └── README.md     # デプロイ手順
├── supabase-schema.sql   # データベーススキーマ（非推奨、migrationsを使用）
└── package.json
```

## データベース命名規則

### テーブル命名
**重要**: すべてのSupabaseテーブルには `autopost_` 接頭辞を使用してください。

#### テーブル一覧
- `autopost_accounts` - Instagramアカウント情報
- `autopost_account_profiles` - アカウントプロフィール履歴
- `autopost_posts` - 投稿データ
- `autopost_hashtags` - ハッシュタグデータ
- `autopost_data_deletion_logs` - Facebookユーザーデータ削除リクエストログ

#### インデックス命名
```sql
idx_autopost_{テーブル名}_{カラム名}
例: idx_autopost_accounts_username
```

#### RLSポリシー命名
```sql
"Enable all access for autopost_{テーブル名}"
```

### カラム命名規則
- スネークケース（snake_case）を使用
- 例: `instagram_user_id`, `created_at`, `followers_count`

## データベースマイグレーション管理

### マイグレーションファイルの構成

データベーススキーマの変更は、`supabase/migrations/` ディレクトリ内のマイグレーションファイルで管理します。

#### ディレクトリ構造
```
supabase/
└── migrations/
    ├── README.md                                    # マイグレーション実行方法
    ├── 20251027000001_create_initial_tables.sql     # 初期テーブル作成
    ├── 20251027000002_create_indexes.sql            # インデックス作成
    ├── 20251027000003_enable_rls_and_policies.sql   # RLS設定
    └── 20251027000004_create_triggers.sql           # トリガー作成
```

### マイグレーションファイル命名規則

**形式**: `YYYYMMDDHHmmss_description.sql`

- **タイムスタンプ**: 年月日時分秒（14桁）
- **説明**: スネークケース、英語で簡潔に動詞+名詞

#### 命名例
```
20251027120000_add_user_settings_table.sql
20251027130000_add_analytics_columns.sql
20251028090000_modify_posts_table.sql
20251028100000_drop_deprecated_index.sql
```

#### 推奨される動詞
- `create` - 新規作成
- `add` - 追加
- `modify` / `alter` - 変更
- `remove` / `drop` - 削除
- `enable` - 有効化

### マイグレーション作成のベストプラクティス

1. **1ファイル1機能**: 各マイグレーションは1つの論理的な変更に集中
   ```sql
   -- Good: テーブル作成のみ
   20251027000001_create_users_table.sql

   -- Bad: 複数の無関係な変更
   20251027000001_create_users_and_posts_and_comments.sql
   ```

2. **冪等性の確保**: `IF NOT EXISTS` / `IF EXISTS` を使用
   ```sql
   -- Good
   CREATE TABLE IF NOT EXISTS autopost_users (...);
   CREATE INDEX IF NOT EXISTS idx_autopost_users_email ON autopost_users(email);

   -- Bad
   CREATE TABLE autopost_users (...);  -- 既存の場合エラー
   ```

3. **適切なコメント**: マイグレーションの目的を明記
   ```sql
   -- Migration: Add Analytics Columns
   -- Created: 2025-10-27
   -- Description: 投稿の詳細な分析用に、エンゲージメント関連カラムを追加

   ALTER TABLE autopost_posts ADD COLUMN IF NOT EXISTS engagement_rate DECIMAL(5,2);
   ALTER TABLE autopost_posts ADD COLUMN IF NOT EXISTS reach_count INTEGER DEFAULT 0;
   ```

4. **依存関係の順序**: 外部キー制約などの依存関係を考慮
   ```sql
   -- 先にautopost_accountsを作成
   -- 次にautopost_posts（autopost_accountsに依存）
   ```

### マイグレーション実行方法

#### Supabase CLIを使用（推奨）
```bash
# マイグレーションを適用
supabase db push

# マイグレーション履歴を確認
supabase migration list
```

#### Supabase Dashboardを使用
1. SQL Editorでマイグレーションファイルを番号順に実行
2. 各マイグレーション実行後、エラーがないか確認

#### 直接SQLで実行
```bash
# 番号順に実行（推奨しない）
psql -h <host> -U <user> -d <db> -f 20251027000001_create_initial_tables.sql
```

### マイグレーション実行時の注意事項

1. **実行順序**: 必ずタイムスタンプ順に実行
2. **バックアップ**: 本番環境では実行前に必ずバックアップ
3. **テスト**: 開発環境で十分にテスト後、本番環境に適用
4. **ロールバック**: 問題が発生した場合の復旧手順を準備

### 既存のsupabase-schema.sqlについて

`supabase-schema.sql` は非推奨です。新規のスキーマ変更は必ず `supabase/migrations/` 配下のマイグレーションファイルで行ってください。

- **理由**:
  - バージョン管理が困難
  - 変更履歴が追跡できない
  - チーム開発でコンフリクトが発生しやすい

### ロールバック戦略（オプション）

必要に応じて、各マイグレーションに対応する `down` ファイルを作成：

```
20251027000001_create_initial_tables.sql      # up migration
20251027000001_create_initial_tables.down.sql # down migration (rollback)
```

**down マイグレーション例**:
```sql
-- Rollback: Create Initial Tables
-- 注意: データが失われる可能性があります

DROP TABLE IF EXISTS autopost_hashtags CASCADE;
DROP TABLE IF EXISTS autopost_posts CASCADE;
DROP TABLE IF EXISTS autopost_account_profiles CASCADE;
DROP TABLE IF EXISTS autopost_accounts CASCADE;
```

## コーディング規約

### TypeScript
- **型定義**: すべての関数・変数に適切な型を付ける
- **命名**:
  - 変数・関数: キャメルケース（camelCase）
  - クラス: パスカルケース（PascalCase）
  - 定数: 大文字スネークケース（UPPER_SNAKE_CASE）
- **Null安全性**: `?` や `|| []` でnull/undefinedを適切に処理

### React
- **関数コンポーネント**: すべてのコンポーネントは関数コンポーネントで実装
- **Hooks**: React Hooksを積極的に活用
- **Props**: 型定義を必ず行う

### データベースアクセス
- **サービスクラス**: `DatabaseService` クラスを介してアクセス
- **エラーハンドリング**: すべてのDB操作でエラーをキャッチしてログ出力
- **トランザクション**: 複数の関連する操作は適切にまとめる

### API通信
- **サービス分離**: API通信は `services/instagramApi.ts` で管理
- **型安全性**: レスポンスの型を定義してから使用
- **エラーハンドリング**: 適切なエラーメッセージをユーザーに表示

## 開発時の注意事項

### 環境変数
環境変数は `.env` ファイルで管理し、以下の形式を使用：

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_INSTAGRAM_APP_ID=
VITE_INSTAGRAM_APP_SECRET=
VITE_INSTAGRAM_REDIRECT_URI=
```

**注意**: `.env` ファイルは `.gitignore` に含めること

### セキュリティ
- **App Secret**: 本番環境ではバックエンドでトークン交換を実装すること
- **RLS**: SupabaseのRow Level Security (RLS) を適切に設定すること
- **アクセストークン**: データベースに保存するトークンは暗号化を検討すること

### データ取得
- **レート制限**: Instagram APIのレート制限に注意
- **トークン有効期限**: 長期トークンは60日間有効、定期的な更新が必要
- **データ同期**: 投稿データは `instagram_media_id` でユニーク制約を設定

### テスト
- ビルド前に必ず `npm run lint` でコードチェック
- `npm run build` でビルドエラーがないことを確認

## Git運用

### ブランチ戦略
- `main`: 本番環境用
- `develop`: 開発環境用
- `feature/*`: 機能追加用

### コミットメッセージ
プレフィックスを使用：
- `feat:` - 新機能追加
- `fix:` - バグ修正
- `refactor:` - リファクタリング
- `docs:` - ドキュメント更新
- `style:` - コードスタイル修正
- `test:` - テスト追加・修正

例:
```
feat: アカウント削除機能を追加
fix: ハッシュタグ分析のバグを修正
refactor: database.tsのテーブル名に接頭辞を追加
```

## デプロイ

### ビルド
```bash
npm run build
```

### 環境設定
1. 本番環境用の環境変数を設定
2. Facebook AppのリダイレクトURIに本番URLを追加
3. SupabaseのRLSポリシーを本番用に更新

## よくある問題と解決方法

### 認証エラー
- Facebook AppのOAuth設定を確認
- リダイレクトURIが正しく設定されているか確認
- App IDとApp Secretが正しいか確認

### データ取得エラー
- Instagram Business Accountが正しくリンクされているか確認
- アクセストークンの有効期限を確認
- Facebook Pageの権限を確認

### Supabase接続エラー
- Project URLとAnon Keyが正しいか確認
- データベーススキーマが正しく作成されているか確認
- RLSポリシーが有効になっているか確認

## Supabase Edge Functions

### 概要

Facebook/Instagramログインのユーザーデータ削除要件（GDPR対応）を満たすため、Supabase Edge Functionsを使用しています。

### 実装済みのエンドポイント

#### 1. facebook-data-deletion
- **URL**: `POST https://{project-ref}.functions.supabase.co/facebook-data-deletion`
- **説明**: Facebookからのユーザーデータ削除リクエストを受信・処理
- **機能**:
  - Facebookの `signed_request` を検証・デコード
  - 該当ユーザーのデータを削除（accounts, posts, profiles, hashtags）
  - 削除ログを `autopost_data_deletion_logs` に記録
  - 確認コードと状態確認URLを返却

#### 2. facebook-data-deletion-status
- **URL**: `GET https://{project-ref}.functions.supabase.co/facebook-data-deletion-status?id={confirmation_code}`
- **説明**: データ削除リクエストのステータスを確認
- **機能**:
  - 確認コードで削除ステータスを照会
  - ステータス（pending/processing/deleted/failed）を返却

### デプロイ方法

詳細は `supabase/functions/README.md` を参照してください。

#### 基本的な手順

1. **Supabase CLIでログイン**
   ```bash
   supabase login
   supabase link --project-ref {project-ref}
   ```

2. **マイグレーション適用**
   ```bash
   supabase db push
   ```

3. **環境変数設定**
   ```bash
   supabase secrets set INSTAGRAM_APP_SECRET=your_app_secret
   ```

4. **デプロイ**
   ```bash
   supabase functions deploy facebook-data-deletion
   supabase functions deploy facebook-data-deletion-status
   ```

5. **Facebook App設定**
   - Facebook App Dashboard → 「アプリの設定」 → 「ベーシック」
   - 「ユーザーデータ削除」に以下を設定：
     ```
     https://{project-ref}.functions.supabase.co/facebook-data-deletion
     ```

### 注意事項

- **Threads APIとの互換性**: 現在、Threads APIユースケースとFacebookログインは同じアプリで併用できません。Threads API機能が必要な場合は、別のFacebook Appを作成してください。
- **環境変数**: Edge Functionsは自動的に `SUPABASE_URL` と `SUPABASE_SERVICE_ROLE_KEY` を利用できます。
- **RLS**: Edge FunctionsはService Role Keyを使用するため、RLSをバイパスします。

## 参考リンク

- [Instagram Graph API Documentation](https://developers.facebook.com/docs/instagram-api)
- [Supabase Documentation](https://supabase.com/docs)
- [Supabase Edge Functions](https://supabase.com/docs/guides/functions)
- [Facebook Data Deletion Callback](https://developers.facebook.com/docs/development/create-an-app/app-dashboard/data-deletion-callback)
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/)
