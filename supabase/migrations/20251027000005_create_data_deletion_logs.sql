-- Migration: Create Data Deletion Logs Table
-- Created: 2025-10-27
-- Description: Facebookユーザーデータ削除リクエストを記録するテーブル

-- データ削除ログテーブル
CREATE TABLE IF NOT EXISTS autopost_data_deletion_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    facebook_user_id TEXT NOT NULL,
    confirmation_code TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'deleted', 'failed')),
    requested_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- インデックス作成
CREATE INDEX IF NOT EXISTS idx_autopost_data_deletion_logs_facebook_user_id
    ON autopost_data_deletion_logs(facebook_user_id);

CREATE INDEX IF NOT EXISTS idx_autopost_data_deletion_logs_confirmation_code
    ON autopost_data_deletion_logs(confirmation_code);

CREATE INDEX IF NOT EXISTS idx_autopost_data_deletion_logs_status
    ON autopost_data_deletion_logs(status);

-- RLS有効化
ALTER TABLE autopost_data_deletion_logs ENABLE ROW LEVEL SECURITY;

-- RLSポリシー（サービスロールのみアクセス可能）
CREATE POLICY "Enable all access for service role on autopost_data_deletion_logs"
    ON autopost_data_deletion_logs
    FOR ALL
    USING (true)
    WITH CHECK (true);

-- updated_atトリガー
CREATE TRIGGER update_autopost_data_deletion_logs_updated_at
    BEFORE UPDATE ON autopost_data_deletion_logs
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- コメント
COMMENT ON TABLE autopost_data_deletion_logs IS 'Facebookユーザーデータ削除リクエストのログ';
COMMENT ON COLUMN autopost_data_deletion_logs.facebook_user_id IS 'Facebookユーザー ID';
COMMENT ON COLUMN autopost_data_deletion_logs.confirmation_code IS '削除確認コード（一意）';
COMMENT ON COLUMN autopost_data_deletion_logs.status IS '削除ステータス: pending, processing, deleted, failed';
COMMENT ON COLUMN autopost_data_deletion_logs.requested_at IS '削除リクエスト受信日時';
COMMENT ON COLUMN autopost_data_deletion_logs.completed_at IS '削除完了日時';
COMMENT ON COLUMN autopost_data_deletion_logs.error_message IS 'エラーメッセージ（失敗時）';
