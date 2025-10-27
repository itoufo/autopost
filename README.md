# Instagram Research App

Instagram Graph APIを利用して、複数のInstagramアカウントのリサーチを実施するアプリケーションです。

## 主な機能

- **複数アカウント管理**: 複数のInstagramビジネスアカウントを接続して管理
- **プロフィール分析**: フォロワー数、フォロー数、投稿数などの統計情報を表示
- **投稿分析**:
  - 投稿のパフォーマンス（いいね数、コメント数）を可視化
  - 時系列でのエンゲージメント推移を表示
  - メディアタイプ別のパフォーマンス比較
  - トップパフォーマンス投稿の一覧
- **ハッシュタグ分析**:
  - 使用されているハッシュタグの頻度分析
  - トップハッシュタグのランキング表示
  - ハッシュタグ利用統計

## 技術スタック

- **フロントエンド**: Vite + React + TypeScript
- **データベース**: Supabase (PostgreSQL)
- **API**: Instagram Graph API / Facebook Graph API
- **データ可視化**: Recharts
- **ルーティング**: React Router

## 前提条件

1. **Instagram Business Account**: 個人アカウントではなく、ビジネスアカウントが必要です
2. **Facebook Page**: Instagram Business AccountがFacebookページにリンクされている必要があります
3. **Facebook App**: Facebook Developers でアプリを作成する必要があります
4. **Supabase Account**: データベースとしてSupabaseアカウントが必要です

## セットアップ手順

### 1. Facebook App の設定

1. [Facebook Developers](https://developers.facebook.com/) にアクセス
2. 新しいアプリを作成
3. Instagram Graph API を有効化
4. OAuth設定で以下のリダイレクトURIを追加:
   ```
   http://localhost:5173/auth/callback
   ```
5. App IDとApp Secretをメモ

### 2. Supabase プロジェクトの設定

1. [Supabase](https://supabase.com/) でプロジェクトを作成
2. SQL Editorで `supabase-schema.sql` を実行してテーブルを作成
3. Project URLとAnon Keyをメモ

### 3. 環境変数の設定

`.env.example` を `.env` にコピーして、以下の値を設定:

```bash
cp .env.example .env
```

`.env` ファイルを編集:

```env
# Supabase Configuration
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Instagram Graph API Configuration
VITE_INSTAGRAM_APP_ID=your_facebook_app_id
VITE_INSTAGRAM_APP_SECRET=your_facebook_app_secret
VITE_INSTAGRAM_REDIRECT_URI=http://localhost:5173/auth/callback
```

### 4. 依存関係のインストール

```bash
npm install
```

### 5. アプリケーションの起動

```bash
npm run dev
```

ブラウザで `http://localhost:5173` にアクセス

## 使い方

### アカウントの接続

1. ダッシュボードの「Connect Account」ボタンをクリック
2. Facebookにログインして、アプリの権限を許可
3. 自動的にアカウント情報が取得され、データベースに保存されます

### データの更新

- 各アカウントカードの「Refresh」ボタンをクリックすると、最新のデータを取得します
- プロフィール情報、投稿データ、ハッシュタグが自動的に更新されます

### 分析の閲覧

- **Accounts**: 接続されたアカウントの一覧と基本情報
- **Posts Analytics**: 投稿のパフォーマンス分析とグラフ表示
- **Hashtag Analysis**: ハッシュタグの使用頻度分析

## データベーススキーマ

### accounts
- アカウント情報を保存
- Instagram User ID、ユーザー名、アクセストークンなど

### account_profiles
- アカウントのプロフィール情報の履歴
- フォロワー数などの時系列データ

### posts
- 投稿データ
- キャプション、メディアURL、いいね数、コメント数など

### hashtags
- 投稿から抽出されたハッシュタグ
- タグごとの使用頻度分析に使用

## トラブルシューティング

### 認証エラー

- Facebook AppのOAuth設定を確認
- リダイレクトURIが正しく設定されているか確認
- App IDとApp Secretが正しいか確認

### データ取得エラー

- Instagram Business Accountが正しくリンクされているか確認
- アクセストークンの有効期限を確認（長期トークンは60日間有効）
- Facebook Pageの権限を確認

### Supabase接続エラー

- Project URLとAnon Keyが正しいか確認
- データベーススキーマが正しく作成されているか確認
- RLSポリシーが有効になっているか確認

## 本番環境へのデプロイ

1. 環境変数を本番環境用に更新
2. Facebook AppのリダイレクトURIに本番URLを追加
3. ビルドを実行:
   ```bash
   npm run build
   ```
4. `dist` フォルダをホスティングサービスにデプロイ

## セキュリティに関する注意

- **App Secret**: クライアントサイドでApp Secretを使用するのは開発環境のみです
- **本番環境**: バックエンドサーバーを実装してトークン交換を行うことを推奨
- **RLS**: SupabaseのRow Level Security (RLS) を適切に設定してください

## ライセンス

MIT

## 開発者

このプロジェクトは、Instagram Graph APIを使用した教育目的のデモアプリケーションです。

## サポート

問題が発生した場合は、GitHubのIssuesセクションで報告してください。
