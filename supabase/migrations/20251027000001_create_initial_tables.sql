-- Migration: Create Initial Tables
-- Created: 2025-10-27
-- Description: Instagram Research Appの基本テーブルを作成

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
