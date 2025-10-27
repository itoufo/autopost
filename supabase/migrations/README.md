# Database Migrations

このディレクトリには、Instagram Research Appのデータベーススキーママイグレーションファイルが格納されています。

## マイグレーションファイル一覧

| ファイル名 | 説明 |
|----------|------|
| `20251027000001_create_initial_tables.sql` | 基本テーブルの作成（accounts, account_profiles, posts, hashtags） |
| `20251027000002_create_indexes.sql` | パフォーマンス向上のためのインデックス作成 |
| `20251027000003_enable_rls_and_policies.sql` | Row Level Security (RLS) の有効化とポリシー設定 |
| `20251027000004_create_triggers.sql` | 更新日時の自動更新トリガー作成 |

## マイグレーション実行方法

### Supabase CLIを使用する場合

```bash
# Supabase CLIをインストール（未インストールの場合）
npm install -g supabase

# Supabaseプロジェクトにリンク
supabase link --project-ref <your-project-ref>

# マイグレーションを適用
supabase db push
```

### Supabase Dashboardを使用する場合

1. [Supabase Dashboard](https://app.supabase.com/) にアクセス
2. プロジェクトを選択
3. 左メニューから「SQL Editor」を選択
4. マイグレーションファイルの内容を順番に実行（番号順）

### 直接SQLを実行する場合

各マイグレーションファイルを番号順に実行してください：

```bash
# ファイル番号順に実行
psql -h <your-db-host> -U <your-db-user> -d <your-db-name> -f 20251027000001_create_initial_tables.sql
psql -h <your-db-host> -U <your-db-user> -d <your-db-name> -f 20251027000002_create_indexes.sql
psql -h <your-db-host> -U <your-db-user> -d <your-db-name> -f 20251027000003_enable_rls_and_policies.sql
psql -h <your-db-host> -U <your-db-user> -d <your-db-name> -f 20251027000004_create_triggers.sql
```

## 新しいマイグレーションの作成

新しいマイグレーションを作成する場合は、以下の命名規則に従ってください：

```
YYYYMMDDHHmmss_description.sql
```

例：
```
20251027120000_add_user_settings_table.sql
20251027130000_add_analytics_columns.sql
```

### 命名のポイント

- **タイムスタンプ**: `YYYYMMDDHHmmss` 形式（年月日時分秒）
- **説明**: スネークケース、英語で簡潔に
- **動詞**: `create`, `add`, `modify`, `remove`, `drop` などを使用

### マイグレーションのベストプラクティス

1. **1ファイル1機能**: 各マイグレーションは1つの論理的な変更に集中
2. **冪等性**: `IF NOT EXISTS` や `IF EXISTS` を使用して、複数回実行しても安全に
3. **順序性**: マイグレーションは作成順（タイムスタンプ順）に実行
4. **コメント**: 各マイグレーションの目的を明確にコメント記載
5. **テスト**: 本番環境に適用する前に、開発環境でテスト

## ロールバック

現時点ではロールバック用のファイルは作成していませんが、必要に応じて各マイグレーションに対応する `down` ファイルを作成することを推奨します。

例：
```
20251027000001_create_initial_tables.sql     # up migration
20251027000001_create_initial_tables.down.sql # down migration
```

## トラブルシューティング

### マイグレーション実行時のエラー

- **テーブルが既に存在する**: `IF NOT EXISTS` を使用しているため、通常は問題ありません
- **外部キー制約エラー**: 依存関係のあるテーブルの順序を確認してください
- **権限エラー**: データベースユーザーに適切な権限があるか確認してください

### マイグレーション履歴の確認

Supabaseでは `supabase_migrations.schema_migrations` テーブルで履歴を確認できます：

```sql
SELECT * FROM supabase_migrations.schema_migrations ORDER BY version;
```
