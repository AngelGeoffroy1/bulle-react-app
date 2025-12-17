import { supabase, PAGINATION } from './supabase';
import { Comment, CommentRow, mapCommentRow } from '../types';

class CommentService {
  private static instance: CommentService;

  private constructor() {}

  static getInstance(): CommentService {
    if (!CommentService.instance) {
      CommentService.instance = new CommentService();
    }
    return CommentService.instance;
  }

  async addComment(
    photoId: string,
    authorName: string,
    content: string
  ): Promise<Comment> {
    const { data, error } = await supabase
      .from('comments')
      .insert({
        photo_id: photoId,
        author_name: authorName,
        content,
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return mapCommentRow(data as CommentRow);
  }

  async fetchComments(
    photoId: string,
    limit: number = PAGINATION.commentsPerPage,
    offset: number = 0
  ): Promise<Comment[]> {
    const { data, error } = await supabase
      .from('comments')
      .select()
      .eq('photo_id', photoId)
      .order('created_at', { ascending: true })
      .range(offset, offset + limit - 1);

    if (error) {
      throw error;
    }

    return (data as CommentRow[]).map(mapCommentRow);
  }

  async deleteComment(id: string): Promise<void> {
    const { error } = await supabase
      .from('comments')
      .delete()
      .eq('id', id);

    if (error) {
      throw error;
    }
  }

  async getCommentCount(photoId: string): Promise<number> {
    const { count, error } = await supabase
      .from('comments')
      .select('*', { count: 'exact', head: true })
      .eq('photo_id', photoId);

    if (error) {
      return 0;
    }

    return count || 0;
  }
}

export const commentService = CommentService.getInstance();
