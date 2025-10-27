import { supabase } from '../config/supabase';
import type { Account, AccountProfile, Post, Hashtag, HashtagData } from '../types';

export class DatabaseService {
  /**
   * アカウントを追加または更新
   */
  static async upsertAccount(account: Omit<Account, 'id' | 'created_at' | 'updated_at'>): Promise<Account> {
    const { data, error } = await supabase
      .from('autopost_accounts')
      .upsert({
        instagram_user_id: account.instagram_user_id,
        username: account.username,
        name: account.name,
        profile_picture_url: account.profile_picture_url,
        access_token: account.access_token,
      }, {
        onConflict: 'instagram_user_id',
      })
      .select()
      .single();

    if (error) {
      console.error('Error upserting account:', error);
      throw new Error('Failed to save account');
    }

    return data;
  }

  /**
   * すべてのアカウントを取得
   */
  static async getAccounts(): Promise<Account[]> {
    const { data, error } = await supabase
      .from('autopost_accounts')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching accounts:', error);
      throw new Error('Failed to fetch accounts');
    }

    return data || [];
  }

  /**
   * アカウントを削除
   */
  static async deleteAccount(accountId: string): Promise<void> {
    const { error } = await supabase
      .from('autopost_accounts')
      .delete()
      .eq('id', accountId);

    if (error) {
      console.error('Error deleting account:', error);
      throw new Error('Failed to delete account');
    }
  }

  /**
   * プロフィール情報を保存
   */
  static async saveAccountProfile(accountId: string, profile: Omit<AccountProfile, 'id' | 'account_id' | 'fetched_at'>): Promise<AccountProfile> {
    const { data, error } = await supabase
      .from('autopost_account_profiles')
      .insert({
        account_id: accountId,
        followers_count: profile.followers_count,
        follows_count: profile.follows_count,
        media_count: profile.media_count,
        biography: profile.biography,
        website: profile.website,
      })
      .select()
      .single();

    if (error) {
      console.error('Error saving account profile:', error);
      throw new Error('Failed to save account profile');
    }

    return data;
  }

  /**
   * アカウントの最新プロフィールを取得
   */
  static async getLatestAccountProfile(accountId: string): Promise<AccountProfile | null> {
    const { data, error } = await supabase
      .from('autopost_account_profiles')
      .select('*')
      .eq('account_id', accountId)
      .order('fetched_at', { ascending: false })
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      console.error('Error fetching account profile:', error);
      return null;
    }

    return data;
  }

  /**
   * 投稿を保存
   */
  static async savePosts(accountId: string, posts: Omit<Post, 'id' | 'account_id' | 'created_at'>[]): Promise<Post[]> {
    const postsWithAccountId = posts.map(post => ({
      account_id: accountId,
      instagram_media_id: post.instagram_media_id,
      caption: post.caption,
      media_type: post.media_type,
      media_url: post.media_url,
      permalink: post.permalink,
      timestamp: post.timestamp,
      like_count: post.like_count,
      comments_count: post.comments_count,
    }));

    const { data, error } = await supabase
      .from('autopost_posts')
      .upsert(postsWithAccountId, {
        onConflict: 'instagram_media_id',
      })
      .select();

    if (error) {
      console.error('Error saving posts:', error);
      throw new Error('Failed to save posts');
    }

    return data || [];
  }

  /**
   * アカウントの投稿を取得
   */
  static async getPosts(accountId: string, limit: number = 50): Promise<Post[]> {
    const { data, error } = await supabase
      .from('autopost_posts')
      .select('*')
      .eq('account_id', accountId)
      .order('timestamp', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('Error fetching posts:', error);
      throw new Error('Failed to fetch posts');
    }

    return data || [];
  }

  /**
   * ハッシュタグを保存
   */
  static async saveHashtags(postId: string, tags: string[]): Promise<Hashtag[]> {
    const hashtags = tags.map(tag => ({
      post_id: postId,
      tag: tag.replace('#', '').toLowerCase(),
    }));

    const { data, error } = await supabase
      .from('autopost_hashtags')
      .upsert(hashtags)
      .select();

    if (error) {
      console.error('Error saving hashtags:', error);
      throw new Error('Failed to save hashtags');
    }

    return data || [];
  }

  /**
   * アカウントのハッシュタグ分析を取得
   */
  static async getHashtagAnalysis(accountId: string): Promise<HashtagData[]> {
    // アカウントの投稿IDを取得
    const { data: posts, error: postsError } = await supabase
      .from('autopost_posts')
      .select('id')
      .eq('account_id', accountId);

    if (postsError || !posts) {
      console.error('Error fetching posts for hashtag analysis:', postsError);
      return [];
    }

    const postIds = posts.map(p => p.id);

    if (postIds.length === 0) {
      return [];
    }

    // ハッシュタグを取得
    const { data: hashtags, error: hashtagsError } = await supabase
      .from('autopost_hashtags')
      .select('*')
      .in('post_id', postIds);

    if (hashtagsError) {
      console.error('Error fetching hashtags:', hashtagsError);
      return [];
    }

    // ハッシュタグごとに集計
    const hashtagMap = new Map<string, { count: number; mediaIds: string[] }>();

    hashtags?.forEach(ht => {
      const existing = hashtagMap.get(ht.tag);
      if (existing) {
        existing.count++;
        existing.mediaIds.push(ht.post_id);
      } else {
        hashtagMap.set(ht.tag, { count: 1, mediaIds: [ht.post_id] });
      }
    });

    // 配列に変換してソート
    const result: HashtagData[] = Array.from(hashtagMap.entries()).map(([tag, data]) => ({
      tag: `#${tag}`,
      count: data.count,
      mediaIds: data.mediaIds,
    }));

    return result.sort((a, b) => b.count - a.count);
  }

  /**
   * アカウントIDを取得（Instagram User IDから）
   */
  static async getAccountIdByInstagramUserId(instagramUserId: string): Promise<string | null> {
    const { data, error } = await supabase
      .from('autopost_accounts')
      .select('id')
      .eq('instagram_user_id', instagramUserId)
      .single();

    if (error) {
      return null;
    }

    return data?.id || null;
  }
}
