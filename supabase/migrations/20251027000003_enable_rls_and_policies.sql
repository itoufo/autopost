-- Migration: Enable RLS and Create Policies
-- Created: 2025-10-27
-- Description: Row Level Security (RLS) を有効化し、アクセスポリシーを設定

-- RLS (Row Level Security) を有効化
ALTER TABLE autopost_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE autopost_account_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE autopost_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE autopost_hashtags ENABLE ROW LEVEL SECURITY;

-- RLSポリシー（すべてのユーザーが読み書き可能 - 本番環境では適切な認証を設定してください）
CREATE POLICY "Enable all access for autopost_accounts" ON autopost_accounts FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for autopost_account_profiles" ON autopost_account_profiles FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for autopost_posts" ON autopost_posts FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for autopost_hashtags" ON autopost_hashtags FOR ALL USING (true) WITH CHECK (true);
