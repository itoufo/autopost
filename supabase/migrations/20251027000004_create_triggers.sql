-- Migration: Create Triggers
-- Created: 2025-10-27
-- Description: 更新日時の自動更新トリガーを作成

-- 更新日時の自動更新関数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- autopost_accountsテーブルの更新トリガー
CREATE TRIGGER update_autopost_accounts_updated_at
  BEFORE UPDATE ON autopost_accounts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
