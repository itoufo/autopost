-- Instagram Research App Database Schema

-- アカウントテーブル
CREATE TABLE IF NOT EXISTS autopost_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  instagram_user_id TEXT UNIQUE NOT NULL,
  username TEXT NOT NULL,
  name TEXT,
  profile_picture_url TEXT,
  access_token TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- アカウントプロフィール履歴テーブル
CREATE TABLE IF NOT EXISTS autopost_account_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID REFERENCES autopost_accounts(id) ON DELETE CASCADE,
  followers_count INTEGER DEFAULT 0,
  follows_count INTEGER DEFAULT 0,
  media_count INTEGER DEFAULT 0,
  biography TEXT,
  website TEXT,
  fetched_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 投稿テーブル
CREATE TABLE IF NOT EXISTS autopost_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID REFERENCES autopost_accounts(id) ON DELETE CASCADE,
  instagram_media_id TEXT UNIQUE NOT NULL,
  caption TEXT,
  media_type TEXT NOT NULL,
  media_url TEXT NOT NULL,
  permalink TEXT NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
  like_count INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ハッシュタグテーブル
CREATE TABLE IF NOT EXISTS autopost_hashtags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID REFERENCES autopost_posts(id) ON DELETE CASCADE,
  tag TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- インデックス作成
CREATE INDEX IF NOT EXISTS idx_autopost_accounts_username ON autopost_accounts(username);
CREATE INDEX IF NOT EXISTS idx_autopost_accounts_instagram_user_id ON autopost_accounts(instagram_user_id);
CREATE INDEX IF NOT EXISTS idx_autopost_account_profiles_account_id ON autopost_account_profiles(account_id);
CREATE INDEX IF NOT EXISTS idx_autopost_account_profiles_fetched_at ON autopost_account_profiles(fetched_at);
CREATE INDEX IF NOT EXISTS idx_autopost_posts_account_id ON autopost_posts(account_id);
CREATE INDEX IF NOT EXISTS idx_autopost_posts_timestamp ON autopost_posts(timestamp);
CREATE INDEX IF NOT EXISTS idx_autopost_hashtags_post_id ON autopost_hashtags(post_id);
CREATE INDEX IF NOT EXISTS idx_autopost_hashtags_tag ON autopost_hashtags(tag);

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

-- 更新日時の自動更新トリガー
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_autopost_accounts_updated_at
  BEFORE UPDATE ON autopost_accounts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
