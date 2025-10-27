# Supabase Edge Functions - デプロイ手順

このディレクトリには、Facebook/Instagramログインで必要なユーザーデータ削除コールバックのEdge Functionsが含まれています。

## Edge Functions 一覧

### 1. facebook-data-deletion
- **URL**: `POST /facebook-data-deletion`
- **説明**: Facebookからのユーザーデータ削除リクエストを受信し、処理する
- **機能**:
  - `signed_request` を検証・デコード
  - ユーザーデータを削除（accounts, posts, profiles, hashtags）
  - 削除ログを記録
  - 確認コードと状態確認URLを返却

### 2. facebook-data-deletion-status
- **URL**: `GET /facebook-data-deletion-status?id={confirmation_code}`
- **説明**: データ削除リクエストのステータスを確認
- **機能**:
  - 確認コードで削除ステータスを照会
  - ステータス、完了日時、エラーメッセージを返却

## デプロイ手順

### 前提条件

1. **Supabase CLIのインストール**
   ```bash
   npm install -g supabase
   ```

2. **Supabaseプロジェクトにログイン**
   ```bash
   supabase login
   ```

3. **プロジェクトをリンク**
   ```bash
   # プロジェクトルート（/Users/yuho/Dev/autopost）で実行
   supabase link --project-ref zqyhxtaddfruoipjrhah
   ```

### マイグレーションの適用

データ削除ログテーブルを作成するマイグレーションを適用：

```bash
# プロジェクトルートで実行
supabase db push
```

または、Supabase Dashboard → SQL Editorで以下のファイルを実行：
- `supabase/migrations/20251027000005_create_data_deletion_logs.sql`

### 環境変数の設定

Supabase Edge Functionsで使用する環境変数を設定：

```bash
# INSTAGRAM_APP_SECRETを設定
supabase secrets set INSTAGRAM_APP_SECRET=36a5f07c78512e704b2b33b225ee8ffa

# 確認
supabase secrets list
```

**注意**: `SUPABASE_URL` と `SUPABASE_SERVICE_ROLE_KEY` は自動的に設定されます。

### Edge Functionsのデプロイ

```bash
# プロジェクトルートで実行

# 1. facebook-data-deletion をデプロイ
supabase functions deploy facebook-data-deletion

# 2. facebook-data-deletion-status をデプロイ
supabase functions deploy facebook-data-deletion-status
```

### デプロイ確認

デプロイ後、以下のURLでアクセスできます：

- **削除リクエスト**: `https://zqyhxtaddfruoipjrhah.functions.supabase.co/facebook-data-deletion`
- **ステータス確認**: `https://zqyhxtaddfruoipjrhah.functions.supabase.co/facebook-data-deletion-status?id={confirmation_code}`

### ローカルテスト（オプション）

```bash
# Supabase ローカル環境起動
supabase start

# Edge Functionをローカルで実行
supabase functions serve facebook-data-deletion --env-file .env
supabase functions serve facebook-data-deletion-status --env-file .env

# 別のターミナルでテスト
curl -X POST http://localhost:54321/functions/v1/facebook-data-deletion \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "signed_request=TEST_SIGNED_REQUEST"
```

## Facebook App設定

Edge Functionsをデプロイした後、Facebook App Dashboardで以下を設定：

### ユーザーデータ削除コールバックURL

1. Facebook App Dashboard → 「アプリの設定」 → 「ベーシック」
2. **「ユーザーデータ削除」** セクションに以下を入力：

```
https://zqyhxtaddfruoipjrhah.functions.supabase.co/facebook-data-deletion
```

3. 保存

これで、ユーザーがFacebookアカウントを削除したときに、自動的にアプリのデータも削除されます。

## トラブルシューティング

### デプロイエラー

```bash
# 関数のログを確認
supabase functions logs facebook-data-deletion --tail
```

### 環境変数が設定されていない

```bash
# 環境変数を再設定
supabase secrets set INSTAGRAM_APP_SECRET=your_app_secret
```

### RLSエラー

Edge Functionsは `SUPABASE_SERVICE_ROLE_KEY` を使用するため、RLSをバイパスできます。
それでもエラーが出る場合は、RLSポリシーを確認してください。

## 参考リンク

- [Supabase Edge Functions ドキュメント](https://supabase.com/docs/guides/functions)
- [Facebook Data Deletion Callback](https://developers.facebook.com/docs/development/create-an-app/app-dashboard/data-deletion-callback)
