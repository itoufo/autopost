import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { InstagramApiService } from '../services/instagramApi';
import { DatabaseService } from '../services/database';

export function AuthCallback() {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Processing authentication...');
  const navigate = useNavigate();

  useEffect(() => {
    handleCallback();
  }, []);

  const handleCallback = async () => {
    try {
      // URLからcodeパラメータを取得
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get('code');

      if (!code) {
        throw new Error('No authorization code found');
      }

      setMessage('Exchanging authorization code...');

      // 認証コードをアクセストークンに交換
      const shortLivedToken = await InstagramApiService.exchangeCodeForToken(code);

      setMessage('Getting long-lived token...');

      // 長期トークンを取得
      const accessToken = await InstagramApiService.getLongLivedToken(shortLivedToken);

      setMessage('Fetching profile information...');

      // プロフィール情報を取得
      const profile = await InstagramApiService.getProfile(accessToken);

      setMessage('Saving account...');

      // アカウントをデータベースに保存
      const account = await DatabaseService.upsertAccount({
        instagram_user_id: profile.id,
        username: profile.username,
        name: profile.name,
        profile_picture_url: profile.profile_picture_url,
        access_token: accessToken,
      });

      // プロフィール情報を保存
      await DatabaseService.saveAccountProfile(account.id, {
        followers_count: profile.followers_count || 0,
        follows_count: profile.follows_count || 0,
        media_count: profile.media_count || 0,
        biography: profile.biography,
        website: profile.website,
      });

      setMessage('Fetching posts...');

      // 投稿を取得
      const media = await InstagramApiService.getMedia(accessToken, profile.id);

      // 投稿を保存
      const savedPosts = await DatabaseService.savePosts(
        account.id,
        media.map((m) => ({
          instagram_media_id: m.id,
          caption: m.caption,
          media_type: m.media_type,
          media_url: m.media_url,
          permalink: m.permalink,
          timestamp: m.timestamp,
          like_count: m.like_count || 0,
          comments_count: m.comments_count || 0,
        }))
      );

      setMessage('Extracting hashtags...');

      // ハッシュタグを抽出して保存
      for (const post of savedPosts) {
        const tags = InstagramApiService.extractHashtags(post.caption || '');
        if (tags.length > 0) {
          await DatabaseService.saveHashtags(post.id, tags);
        }
      }

      setStatus('success');
      setMessage('Account connected successfully!');

      // 2秒後にダッシュボードにリダイレクト
      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (error) {
      console.error('Authentication error:', error);
      setStatus('error');
      setMessage(
        error instanceof Error
          ? `Error: ${error.message}`
          : 'Failed to connect account. Please try again.'
      );

      // 5秒後にダッシュボードにリダイレクト
      setTimeout(() => {
        navigate('/');
      }, 5000);
    }
  };

  return (
    <div className="auth-callback">
      <div className="auth-callback-content">
        {status === 'loading' && (
          <>
            <div className="loading-spinner"></div>
            <h2>Connecting Account</h2>
            <p>{message}</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="success-icon">✓</div>
            <h2>Success!</h2>
            <p>{message}</p>
            <p className="redirect-message">Redirecting to dashboard...</p>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="error-icon">✗</div>
            <h2>Connection Failed</h2>
            <p>{message}</p>
            <p className="redirect-message">Redirecting to dashboard...</p>
          </>
        )}
      </div>

      <style>{`
        .auth-callback {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #fafafa;
        }

        .auth-callback-content {
          text-align: center;
          padding: 40px;
          background: white;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
          max-width: 500px;
        }

        .loading-spinner {
          width: 48px;
          height: 48px;
          border: 4px solid #dbdbdb;
          border-top-color: #262626;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 24px;
        }

        .success-icon {
          width: 64px;
          height: 64px;
          background: #4caf50;
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 32px;
          margin: 0 auto 24px;
        }

        .error-icon {
          width: 64px;
          height: 64px;
          background: #f44336;
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 32px;
          margin: 0 auto 24px;
        }

        .auth-callback-content h2 {
          margin: 0 0 16px;
          font-size: 24px;
          font-weight: 600;
          color: #262626;
        }

        .auth-callback-content p {
          margin: 0 0 8px;
          font-size: 16px;
          color: #8e8e8e;
        }

        .redirect-message {
          margin-top: 16px;
          font-size: 14px;
          font-style: italic;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}
