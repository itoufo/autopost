import { useState, useEffect } from 'react';
import type { Account, AccountProfile, Post, HashtagData } from '../types';
import { DatabaseService } from '../services/database';
import { InstagramApiService } from '../services/instagramApi';
import { AccountCard } from './AccountCard';
import { PostsAnalytics } from './PostsAnalytics';
import { HashtagAnalysis } from './HashtagAnalysis';
import './Dashboard.css';

export function Dashboard() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [profiles, setProfiles] = useState<Record<string, AccountProfile>>({});
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [hashtags, setHashtags] = useState<HashtagData[]>([]);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<'accounts' | 'analytics' | 'hashtags'>('accounts');

  useEffect(() => {
    loadAccounts();
  }, []);

  useEffect(() => {
    if (selectedAccountId) {
      loadAccountData(selectedAccountId);
    }
  }, [selectedAccountId]);

  const loadAccounts = async () => {
    try {
      const accountsList = await DatabaseService.getAccounts();
      setAccounts(accountsList);

      // 各アカウントのプロフィールを読み込む
      const profilesMap: Record<string, AccountProfile> = {};
      for (const account of accountsList) {
        const profile = await DatabaseService.getLatestAccountProfile(account.id);
        if (profile) {
          profilesMap[account.id] = profile;
        }
      }
      setProfiles(profilesMap);

      // 最初のアカウントを選択
      if (accountsList.length > 0 && !selectedAccountId) {
        setSelectedAccountId(accountsList[0].id);
      }
    } catch (error) {
      console.error('Error loading accounts:', error);
      alert('Failed to load accounts');
    }
  };

  const loadAccountData = async (accountId: string) => {
    try {
      setLoading(true);
      const [postsList, hashtagsList] = await Promise.all([
        DatabaseService.getPosts(accountId),
        DatabaseService.getHashtagAnalysis(accountId),
      ]);
      setPosts(postsList);
      setHashtags(hashtagsList);
    } catch (error) {
      console.error('Error loading account data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConnectAccount = () => {
    const authUrl = InstagramApiService.getAuthUrl();
    window.location.href = authUrl;
  };

  const handleRefreshAccount = async (account: Account) => {
    try {
      setLoading(true);

      // プロフィール情報を取得
      const profile = await InstagramApiService.getProfile(account.access_token);

      // データベースに保存
      await DatabaseService.saveAccountProfile(account.id, {
        followers_count: profile.followers_count || 0,
        follows_count: profile.follows_count || 0,
        media_count: profile.media_count || 0,
        biography: profile.biography,
        website: profile.website,
      });

      // 投稿を取得
      const media = await InstagramApiService.getMedia(account.access_token, profile.id);

      // 投稿をデータベースに保存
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

      // ハッシュタグを抽出して保存
      for (const post of savedPosts) {
        const tags = InstagramApiService.extractHashtags(post.caption || '');
        if (tags.length > 0) {
          await DatabaseService.saveHashtags(post.id, tags);
        }
      }

      // データを再読み込み
      await loadAccounts();
      if (selectedAccountId === account.id) {
        await loadAccountData(account.id);
      }

      alert('Account refreshed successfully!');
    } catch (error) {
      console.error('Error refreshing account:', error);
      alert('Failed to refresh account. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveAccount = async (accountId: string) => {
    if (!confirm('Are you sure you want to remove this account?')) {
      return;
    }

    try {
      await DatabaseService.deleteAccount(accountId);
      await loadAccounts();
      if (selectedAccountId === accountId) {
        setSelectedAccountId(accounts.length > 1 ? accounts[0].id : null);
      }
    } catch (error) {
      console.error('Error removing account:', error);
      alert('Failed to remove account');
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Instagram Research Dashboard</h1>
        <button onClick={handleConnectAccount} className="btn btn-primary">
          Connect Account
        </button>
      </header>

      <div className="dashboard-nav">
        <button
          className={`nav-btn ${view === 'accounts' ? 'active' : ''}`}
          onClick={() => setView('accounts')}
        >
          Accounts
        </button>
        <button
          className={`nav-btn ${view === 'analytics' ? 'active' : ''}`}
          onClick={() => setView('analytics')}
          disabled={!selectedAccountId}
        >
          Posts Analytics
        </button>
        <button
          className={`nav-btn ${view === 'hashtags' ? 'active' : ''}`}
          onClick={() => setView('hashtags')}
          disabled={!selectedAccountId}
        >
          Hashtag Analysis
        </button>
      </div>

      {loading && (
        <div className="loading-overlay">
          <div className="loading-spinner"></div>
          <p>Loading...</p>
        </div>
      )}

      <div className="dashboard-content">
        {view === 'accounts' && (
          <div className="accounts-section">
            {accounts.length === 0 ? (
              <div className="empty-state">
                <h2>No accounts connected</h2>
                <p>Connect your Instagram Business account to start analyzing</p>
                <button onClick={handleConnectAccount} className="btn btn-primary">
                  Connect Account
                </button>
              </div>
            ) : (
              <div className="accounts-grid">
                {accounts.map((account) => (
                  <AccountCard
                    key={account.id}
                    account={account}
                    profile={profiles[account.id]}
                    onRefresh={() => handleRefreshAccount(account)}
                    onRemove={() => handleRemoveAccount(account.id)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {view === 'analytics' && selectedAccountId && (
          <PostsAnalytics accountId={selectedAccountId} posts={posts} />
        )}

        {view === 'hashtags' && selectedAccountId && (
          <HashtagAnalysis hashtags={hashtags} />
        )}
      </div>
    </div>
  );
}
