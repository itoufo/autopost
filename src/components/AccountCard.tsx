import type { AccountCardProps } from '../types';
import './AccountCard.css';

export function AccountCard({ account, profile, onRefresh, onRemove }: AccountCardProps) {
  return (
    <div className="account-card">
      <div className="account-card-header">
        {account.profile_picture_url && (
          <img
            src={account.profile_picture_url}
            alt={account.username}
            className="account-avatar"
          />
        )}
        <div className="account-info">
          <h3>{account.name || account.username}</h3>
          <p className="account-username">@{account.username}</p>
        </div>
      </div>

      {profile && (
        <div className="account-stats">
          <div className="stat">
            <div className="stat-value">{profile.followers_count.toLocaleString()}</div>
            <div className="stat-label">Followers</div>
          </div>
          <div className="stat">
            <div className="stat-value">{profile.follows_count.toLocaleString()}</div>
            <div className="stat-label">Following</div>
          </div>
          <div className="stat">
            <div className="stat-value">{profile.media_count.toLocaleString()}</div>
            <div className="stat-label">Posts</div>
          </div>
        </div>
      )}

      {profile?.biography && (
        <p className="account-bio">{profile.biography}</p>
      )}

      {profile?.website && (
        <a href={profile.website} target="_blank" rel="noopener noreferrer" className="account-website">
          {profile.website}
        </a>
      )}

      <div className="account-actions">
        <button onClick={onRefresh} className="btn btn-secondary">
          Refresh
        </button>
        <button onClick={onRemove} className="btn btn-danger">
          Remove
        </button>
      </div>

      {profile && (
        <div className="account-updated">
          Last updated: {new Date(profile.fetched_at).toLocaleDateString()}
        </div>
      )}
    </div>
  );
}
