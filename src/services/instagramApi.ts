import axios from 'axios';
import type { InstagramProfile, InstagramMedia, InstagramInsights } from '../types';

const FACEBOOK_GRAPH_API_BASE = 'https://graph.facebook.com/v18.0';

export class InstagramApiService {
  /**
   * Instagram認証URLを生成
   */
  static getAuthUrl(): string {
    const appId = import.meta.env.VITE_INSTAGRAM_APP_ID;
    const redirectUri = import.meta.env.VITE_INSTAGRAM_REDIRECT_URI;

    if (!appId || !redirectUri) {
      throw new Error('Instagram App ID or Redirect URI is not configured');
    }

    const scope = 'instagram_basic,instagram_content_publish,pages_show_list,pages_read_engagement';
    return `https://www.facebook.com/v18.0/dialog/oauth?client_id=${appId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${scope}&response_type=code`;
  }

  /**
   * 認証コードからアクセストークンを取得
   */
  static async exchangeCodeForToken(code: string): Promise<string> {
    const appId = import.meta.env.VITE_INSTAGRAM_APP_ID;
    const appSecret = import.meta.env.VITE_INSTAGRAM_APP_SECRET;
    const redirectUri = import.meta.env.VITE_INSTAGRAM_REDIRECT_URI;

    try {
      const response = await axios.get(`${FACEBOOK_GRAPH_API_BASE}/oauth/access_token`, {
        params: {
          client_id: appId,
          client_secret: appSecret,
          redirect_uri: redirectUri,
          code,
        },
      });

      return response.data.access_token;
    } catch (error) {
      console.error('Error exchanging code for token:', error);
      throw new Error('Failed to exchange code for access token');
    }
  }

  /**
   * 短期トークンを長期トークンに交換
   */
  static async getLongLivedToken(shortLivedToken: string): Promise<string> {
    const appId = import.meta.env.VITE_INSTAGRAM_APP_ID;
    const appSecret = import.meta.env.VITE_INSTAGRAM_APP_SECRET;

    try {
      const response = await axios.get(`${FACEBOOK_GRAPH_API_BASE}/oauth/access_token`, {
        params: {
          grant_type: 'fb_exchange_token',
          client_id: appId,
          client_secret: appSecret,
          fb_exchange_token: shortLivedToken,
        },
      });

      return response.data.access_token;
    } catch (error) {
      console.error('Error getting long-lived token:', error);
      throw new Error('Failed to get long-lived token');
    }
  }

  /**
   * Instagram Business Accountのプロフィール情報を取得
   */
  static async getProfile(accessToken: string): Promise<InstagramProfile> {
    try {
      // まずFacebookページを取得
      const pagesResponse = await axios.get(`${FACEBOOK_GRAPH_API_BASE}/me/accounts`, {
        params: {
          access_token: accessToken,
        },
      });

      if (!pagesResponse.data.data || pagesResponse.data.data.length === 0) {
        throw new Error('No Facebook Pages found');
      }

      const pageId = pagesResponse.data.data[0].id;
      const pageAccessToken = pagesResponse.data.data[0].access_token;

      // Instagram Business Accountを取得
      const igAccountResponse = await axios.get(`${FACEBOOK_GRAPH_API_BASE}/${pageId}`, {
        params: {
          fields: 'instagram_business_account',
          access_token: pageAccessToken,
        },
      });

      const igAccountId = igAccountResponse.data.instagram_business_account?.id;

      if (!igAccountId) {
        throw new Error('No Instagram Business Account linked to this Facebook Page');
      }

      // プロフィール情報を取得
      const profileResponse = await axios.get(`${FACEBOOK_GRAPH_API_BASE}/${igAccountId}`, {
        params: {
          fields: 'id,username,name,profile_picture_url,followers_count,follows_count,media_count,biography,website',
          access_token: pageAccessToken,
        },
      });

      return profileResponse.data;
    } catch (error) {
      console.error('Error fetching profile:', error);
      throw new Error('Failed to fetch Instagram profile');
    }
  }

  /**
   * アカウントのメディア（投稿）を取得
   */
  static async getMedia(accessToken: string, userId: string, limit: number = 25): Promise<InstagramMedia[]> {
    try {
      const response = await axios.get(`${FACEBOOK_GRAPH_API_BASE}/${userId}/media`, {
        params: {
          fields: 'id,caption,media_type,media_url,permalink,timestamp,like_count,comments_count,thumbnail_url',
          limit,
          access_token: accessToken,
        },
      });

      return response.data.data || [];
    } catch (error) {
      console.error('Error fetching media:', error);
      throw new Error('Failed to fetch media');
    }
  }

  /**
   * メディアのインサイトを取得（ビジネスアカウント限定）
   */
  static async getMediaInsights(accessToken: string, mediaId: string): Promise<InstagramInsights> {
    try {
      const response = await axios.get(`${FACEBOOK_GRAPH_API_BASE}/${mediaId}/insights`, {
        params: {
          metric: 'impressions,reach,engagement,saved',
          access_token: accessToken,
        },
      });

      const insights: Partial<InstagramInsights> = {};
      response.data.data.forEach((metric: any) => {
        insights[metric.name as keyof InstagramInsights] = metric.values[0].value;
      });

      return insights as InstagramInsights;
    } catch (error) {
      console.error('Error fetching media insights:', error);
      // インサイトが取得できない場合はデフォルト値を返す
      return {
        impressions: 0,
        reach: 0,
        engagement: 0,
        saved: 0,
      };
    }
  }

  /**
   * キャプションからハッシュタグを抽出
   */
  static extractHashtags(caption: string = ''): string[] {
    const hashtagRegex = /#[\w\u0080-\uFFFF]+/g;
    const matches = caption.match(hashtagRegex);
    return matches ? matches.map(tag => tag.toLowerCase()) : [];
  }

  /**
   * アクセストークンの有効性をチェック
   */
  static async validateToken(accessToken: string): Promise<boolean> {
    try {
      await axios.get(`${FACEBOOK_GRAPH_API_BASE}/me`, {
        params: {
          access_token: accessToken,
        },
      });
      return true;
    } catch (error) {
      return false;
    }
  }
}
