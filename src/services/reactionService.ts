import { supabase } from './supabase';
import { deviceIdentifier } from '../utils/deviceId';
import { Reaction, ReactionRow, mapReactionRow } from '../types';

class ReactionService {
  private static instance: ReactionService;

  private constructor() {}

  static getInstance(): ReactionService {
    if (!ReactionService.instance) {
      ReactionService.instance = new ReactionService();
    }
    return ReactionService.instance;
  }

  async addReaction(
    photoId: string,
    emoji: string,
    reactorName?: string
  ): Promise<Reaction> {
    const deviceId = await deviceIdentifier.getId();

    const { data, error } = await supabase
      .from('reactions')
      .insert({
        photo_id: photoId,
        emoji,
        reactor_name: reactorName,
        device_id: deviceId,
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return mapReactionRow(data as ReactionRow);
  }

  async removeReaction(id: string): Promise<void> {
    const { error } = await supabase
      .from('reactions')
      .delete()
      .eq('id', id);

    if (error) {
      throw error;
    }
  }

  async removeReactionByEmoji(photoId: string, emoji: string): Promise<void> {
    const deviceId = await deviceIdentifier.getId();

    const { error } = await supabase
      .from('reactions')
      .delete()
      .eq('photo_id', photoId)
      .eq('emoji', emoji)
      .eq('device_id', deviceId);

    if (error) {
      throw error;
    }
  }

  async fetchReactions(photoId: string): Promise<Reaction[]> {
    const { data, error } = await supabase
      .from('reactions')
      .select()
      .eq('photo_id', photoId)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return (data as ReactionRow[]).map(mapReactionRow);
  }

  groupReactions(reactions: Reaction[]): Record<string, number> {
    const grouped: Record<string, number> = {};

    for (const reaction of reactions) {
      grouped[reaction.emoji] = (grouped[reaction.emoji] || 0) + 1;
    }

    return grouped;
  }

  async hasUserReacted(photoId: string, emoji: string): Promise<boolean> {
    const deviceId = await deviceIdentifier.getId();

    const { data, error } = await supabase
      .from('reactions')
      .select()
      .eq('photo_id', photoId)
      .eq('emoji', emoji)
      .eq('device_id', deviceId);

    if (error) {
      return false;
    }

    return data && data.length > 0;
  }

  async toggleReaction(
    photoId: string,
    emoji: string,
    reactorName?: string
  ): Promise<boolean> {
    const hasReacted = await this.hasUserReacted(photoId, emoji);

    if (hasReacted) {
      await this.removeReactionByEmoji(photoId, emoji);
      return false;
    } else {
      await this.addReaction(photoId, emoji, reactorName);
      return true;
    }
  }
}

export const reactionService = ReactionService.getInstance();
