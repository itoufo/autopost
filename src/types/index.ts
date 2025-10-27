// Instagram API Types
export interface InstagramProfile {
  id: string;
  username: string;
  name?: string;
  profile_picture_url?: string;
  followers_count?: number;
  follows_count?: number;
  media_count?: number;
  biography?: string;
  website?: string;
}

export interface InstagramMedia {
  id: string;
  caption?: string;
  media_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM';
  media_url: string;
  permalink: string;
  timestamp: string;
  like_count?: number;
  comments_count?: number;
  thumbnail_url?: string;
}

export interface InstagramInsights {
  impressions: number;
  reach: number;
  engagement: number;
  saved: number;
  profile_views?: number;
  website_clicks?: number;
}

export interface HashtagData {
  tag: string;
  count: number;
  mediaIds: string[];
}

// Database Types
export interface Account {
  id: string;
  instagram_user_id: string;
  username: string;
  name?: string;
  profile_picture_url?: string;
  access_token: string;
  created_at: string;
  updated_at: string;
}

export interface AccountProfile {
  id: string;
  account_id: string;
  followers_count: number;
  follows_count: number;
  media_count: number;
  biography?: string;
  website?: string;
  fetched_at: string;
}

export interface Post {
  id: string;
  account_id: string;
  instagram_media_id: string;
  caption?: string;
  media_type: string;
  media_url: string;
  permalink: string;
  timestamp: string;
  like_count: number;
  comments_count: number;
  created_at: string;
}

export interface Hashtag {
  id: string;
  post_id: string;
  tag: string;
  created_at: string;
}

// Component Props Types
export interface AccountCardProps {
  account: Account;
  profile?: AccountProfile;
  onRefresh: () => void;
  onRemove: () => void;
}

export interface PostsAnalyticsProps {
  accountId: string;
  posts: Post[];
}

export interface HashtagAnalysisProps {
  hashtags: HashtagData[];
}
