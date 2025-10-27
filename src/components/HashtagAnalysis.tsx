import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { HashtagAnalysisProps } from '../types';
import './HashtagAnalysis.css';

export function HashtagAnalysis({ hashtags }: HashtagAnalysisProps) {
  if (!hashtags || hashtags.length === 0) {
    return <div className="no-data">No hashtag data available</div>;
  }

  // 上位20個のハッシュタグを取得
  const topHashtags = hashtags.slice(0, 20);

  return (
    <div className="hashtag-analysis">
      <h2>Hashtag Analysis</h2>

      <div className="chart-section">
        <h3>Top Hashtags</h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={topHashtags} layout="horizontal">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" />
            <YAxis dataKey="tag" type="category" width={120} />
            <Tooltip />
            <Bar dataKey="count" fill="#8884d8" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="hashtag-list">
        <h3>Hashtag Usage</h3>
        <div className="hashtag-grid">
          {topHashtags.map((ht, index) => (
            <div key={ht.tag} className="hashtag-item">
              <div className="hashtag-rank">#{index + 1}</div>
              <div className="hashtag-info">
                <div className="hashtag-tag">{ht.tag}</div>
                <div className="hashtag-count">Used {ht.count} times</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="hashtag-stats">
        <div className="stat-card">
          <div className="stat-value">{hashtags.length}</div>
          <div className="stat-label">Unique Hashtags</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">
            {Math.round(hashtags.reduce((sum, ht) => sum + ht.count, 0) / hashtags.length)}
          </div>
          <div className="stat-label">Avg Uses per Hashtag</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{hashtags[0]?.count || 0}</div>
          <div className="stat-label">Most Used Count</div>
        </div>
      </div>
    </div>
  );
}
