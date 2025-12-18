import { supabase, STORAGE_BUCKETS } from './supabase';
import { authService } from './authService';
import { storageService } from './storageService';
import { Bubble, BubbleRow, BubbleMemberRow, mapBubbleRow } from '../types';
import uuid from 'react-native-uuid';

interface BubbleUpdateData {
  name: string;
  description: string | null;
  cover_photo_path?: string | null;
}

class BubbleService {
  private static instance: BubbleService;

  private constructor() {}

  static getInstance(): BubbleService {
    if (!BubbleService.instance) {
      BubbleService.instance = new BubbleService();
    }
    return BubbleService.instance;
  }

  async createBubble(
    name: string,
    description: string | null,
    coverImageUri?: string
  ): Promise<Bubble> {
    const creatorId = await authService.getCurrentUserId();

    if (!creatorId) {
      throw new Error('Vous devez être connecté');
    }

    let coverPhotoPath: string | null = null;

    // Upload cover image if provided
    if (coverImageUri) {
      const coverId = uuid.v4() as string;
      const path = `covers/${coverId}.jpg`;
      coverPhotoPath = await storageService.uploadImage(
        coverImageUri,
        STORAGE_BUCKETS.covers,
        path
      );
    }

    const { data, error } = await supabase
      .from('bubbles')
      .insert({
        name,
        description,
        creator_id: creatorId,
        cover_photo_path: coverPhotoPath,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating bubble:', error);
      throw error;
    }

    return mapBubbleRow(data as BubbleRow);
  }

  async fetchUserBubbles(): Promise<Bubble[]> {
    const userId = await authService.getCurrentUserId();

    if (!userId) {
      throw new Error('Vous devez être connecté');
    }

    const { data, error } = await supabase
      .from('bubbles')
      .select()
      .eq('creator_id', userId)
      .eq('is_deleted', false)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching user bubbles:', error);
      throw error;
    }

    return (data as BubbleRow[]).map(mapBubbleRow);
  }

  async fetchBubble(id: string): Promise<Bubble | null> {
    const { data, error } = await supabase
      .from('bubbles')
      .select()
      .eq('id', id)
      .eq('is_deleted', false)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw error;
    }

    return mapBubbleRow(data as BubbleRow);
  }

  async fetchBubbleByShareToken(token: string): Promise<Bubble | null> {
    const { data, error } = await supabase
      .from('bubbles')
      .select()
      .eq('share_token', token)
      .eq('is_deleted', false)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw error;
    }

    return mapBubbleRow(data as BubbleRow);
  }

  async updateBubble(
    id: string,
    name: string,
    description: string | null,
    coverImageUri?: string,
    updateCover: boolean = false
  ): Promise<Bubble> {
    const userId = await authService.getCurrentUserId();

    if (!userId) {
      throw new Error('Vous devez être connecté');
    }

    const updateData: BubbleUpdateData = { name, description };

    if (updateCover) {
      if (coverImageUri) {
        const coverId = uuid.v4() as string;
        const path = `covers/${coverId}.jpg`;
        updateData.cover_photo_path = await storageService.uploadImage(
          coverImageUri,
          STORAGE_BUCKETS.covers,
          path
        );
      } else {
        updateData.cover_photo_path = null;
      }
    }

    const { data, error } = await supabase
      .from('bubbles')
      .update(updateData)
      .eq('id', id)
      .eq('creator_id', userId)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return mapBubbleRow(data as BubbleRow);
  }

  async deleteBubble(id: string): Promise<void> {
    const userId = await authService.getCurrentUserId();

    if (!userId) {
      throw new Error('Vous devez être connecté');
    }

    const { error } = await supabase
      .from('bubbles')
      .update({ is_deleted: true })
      .eq('id', id)
      .eq('creator_id', userId);

    if (error) {
      throw error;
    }
  }

  async isCreator(bubble: Bubble): Promise<boolean> {
    const userId = await authService.getCurrentUserId();
    return userId === bubble.creatorId;
  }

  async fetchSharedBubbles(): Promise<Bubble[]> {
    const userId = await authService.getCurrentUserId();

    if (!userId) {
      throw new Error('Vous devez être connecté');
    }

    // Get bubble IDs the user is a member of
    const { data: memberships, error: memberError } = await supabase
      .from('bubble_members')
      .select()
      .eq('user_id', userId);

    if (memberError) {
      throw memberError;
    }

    if (!memberships || memberships.length === 0) {
      return [];
    }

    const bubbleIds = (memberships as BubbleMemberRow[]).map(m => m.bubble_id);

    const { data, error } = await supabase
      .from('bubbles')
      .select()
      .in('id', bubbleIds)
      .eq('is_deleted', false)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return (data as BubbleRow[]).map(mapBubbleRow);
  }

  async joinBubble(bubbleId: string): Promise<void> {
    const userId = await authService.getCurrentUserId();

    if (!userId) {
      throw new Error('Vous devez être connecté');
    }

    const { error } = await supabase
      .from('bubble_members')
      .insert({
        bubble_id: bubbleId,
        user_id: userId,
      });

    if (error) {
      throw error;
    }
  }

  async leaveBubble(bubbleId: string): Promise<void> {
    const userId = await authService.getCurrentUserId();

    if (!userId) {
      throw new Error('Vous devez être connecté');
    }

    const { error } = await supabase
      .from('bubble_members')
      .delete()
      .eq('bubble_id', bubbleId)
      .eq('user_id', userId);

    if (error) {
      throw error;
    }
  }

  async isMember(bubble: Bubble): Promise<boolean> {
    const userId = await authService.getCurrentUserId();

    if (!userId) {
      return false;
    }

    const { data, error } = await supabase
      .from('bubble_members')
      .select()
      .eq('bubble_id', bubble.id)
      .eq('user_id', userId);

    if (error) {
      return false;
    }

    return data && data.length > 0;
  }

  async getBubblePhotoCount(bubbleId: string): Promise<number> {
    const { count, error } = await supabase
      .from('photos')
      .select('*', { count: 'exact', head: true })
      .eq('bubble_id', bubbleId);

    if (error) {
      return 0;
    }

    return count || 0;
  }

  async getBubbleMemberCount(bubbleId: string): Promise<number> {
    const { count, error } = await supabase
      .from('bubble_members')
      .select('*', { count: 'exact', head: true })
      .eq('bubble_id', bubbleId);

    if (error) {
      return 1; // At least the creator
    }

    return (count || 0) + 1; // +1 for creator
  }

  getCoverUrl(coverPhotoPath: string): string {
    return storageService.getPublicUrl(STORAGE_BUCKETS.covers, coverPhotoPath);
  }

  getShareUrl(shareToken: string): string {
    return `bulle://join/${shareToken}`;
  }

  getShareText(bubble: Bubble): string {
    return `Rejoins ma Bulle! ${bubble.name} 🎉\n${this.getShareUrl(bubble.shareToken)}`;
  }
}

export const bubbleService = BubbleService.getInstance();
