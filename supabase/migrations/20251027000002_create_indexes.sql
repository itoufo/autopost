-- Migration: Create Indexes
-- Created: 2025-10-27
-- Description: パフォーマンス向上のためのインデックスを作成

-- アカウントテーブルのインデックス
CREATE INDEX IF NOT EXISTS idx_autopost_accounts_username ON autopost_accounts(username);
CREATE INDEX IF NOT EXISTS idx_autopost_accounts_instagram_user_id ON autopost_accounts(instagram_user_id);

-- アカウントプロフィールテーブルのインデックス
CREATE INDEX IF NOT EXISTS idx_autopost_account_profiles_account_id ON autopost_account_profiles(account_id);
CREATE INDEX IF NOT EXISTS idx_autopost_account_profiles_fetched_at ON autopost_account_profiles(fetched_at);

-- 投稿テーブルのインデックス
CREATE INDEX IF NOT EXISTS idx_autopost_posts_account_id ON autopost_posts(account_id);
CREATE INDEX IF NOT EXISTS idx_autopost_posts_timestamp ON autopost_posts(timestamp);

-- ハッシュタグテーブルのインデックス
CREATE INDEX IF NOT EXISTS idx_autopost_hashtags_post_id ON autopost_hashtags(post_id);
CREATE INDEX IF NOT EXISTS idx_autopost_hashtags_tag ON autopost_hashtags(tag);
