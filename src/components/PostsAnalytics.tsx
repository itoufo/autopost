import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import type { PostsAnalyticsProps } from '../types';
import './PostsAnalytics.css';

export function PostsAnalytics({ posts }: PostsAnalyticsProps) {
  const analyticsData = useMemo(() => {
    if (!posts || posts.length === 0) return null;

    // 投稿日ごとの集計
    const postsByDate = posts.reduce((acc, post) => {
      const date = new Date(post.timestamp).toLocaleDateString();
      if (!acc[date]) {
        acc[date] = {
          date,
          likes: 0,
          comments: 0,
          count: 0,
        };
      }
      acc[date].likes += post.like_count;
      acc[date].comments += post.comments_count;
      acc[date].count += 1;
      return acc;
    }, {} as Record<string, any>);

    const dateData = Object.values(postsByDate).slice(0, 10);

    // メディアタイプ別の集計
    const mediaTypes = posts.reduce((acc, post) => {
      const type = post.media_type;
      if (!acc[type]) {
        acc[type] = {
          type,
          count: 0,
          totalLikes: 0,
          totalComments: 0,
        };
      }
      acc[type].count += 1;
      acc[type].totalLikes += post.like_count;
      acc[type].totalComments += post.comments_count;
      return acc;
    }, {} as Record<string, any>);

    const mediaTypeData = Object.values(mediaTypes);

    // 統計情報
    const totalLikes = posts.reduce((sum, post) => sum + post.like_count, 0);
    const totalComments = posts.reduce((sum, post) => sum + post.comments_count, 0);
    const avgLikes = Math.round(totalLikes / posts.length);
    const avgComments = Math.round(totalComments / posts.length);
    const totalEngagement = totalLikes + totalComments;

    // トップ投稿
    const topPosts = [...posts]
      .sort((a, b) => (b.like_count + b.comments_count) - (a.like_count + a.comments_count))
      .slice(0, 5);

    return {
      dateData,
      mediaTypeData,
      stats: {
        totalPosts: posts.length,
        totalLikes,
        totalComments,
        avgLikes,
        avgComments,
        totalEngagement,
      },
      topPosts,
    };
  }, [posts]);

  if (!analyticsData) {
    return <div className="no-data">No posts data available</div>;
  }

  return (
    <div className="posts-analytics">
      <h2>Posts Analytics</h2>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{analyticsData.stats.totalPosts}</div>
          <div className="stat-label">Total Posts</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{analyticsData.stats.totalLikes.toLocaleString()}</div>
          <div className="stat-label">Total Likes</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{analyticsData.stats.totalComments.toLocaleString()}</div>
          <div className="stat-label">Total Comments</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{analyticsData.stats.avgLikes}</div>
          <div className="stat-label">Avg Likes/Post</div>
        </div>
      </div>

      <div className="chart-section">
        <h3>Engagement Over Time</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={analyticsData.dateData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="likes" stroke="#8884d8" name="Likes" />
            <Line type="monotone" dataKey="comments" stroke="#82ca9d" name="Comments" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-section">
        <h3>Performance by Media Type</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={analyticsData.mediaTypeData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="type" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="totalLikes" fill="#8884d8" name="Total Likes" />
            <Bar dataKey="totalComments" fill="#82ca9d" name="Total Comments" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="top-posts-section">
        <h3>Top Performing Posts</h3>
        <div className="top-posts-grid">
          {analyticsData.topPosts.map((post) => (
            <a
              key={post.id}
              href={post.permalink}
              target="_blank"
              rel="noopener noreferrer"
              className="top-post-card"
            >
              <img src={post.media_url} alt={post.caption || 'Post'} />
              <div className="top-post-stats">
                <span>{post.like_count} likes</span>
                <span>{post.comments_count} comments</span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
