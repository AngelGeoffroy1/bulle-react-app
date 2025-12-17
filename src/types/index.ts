// Types for Bulle! app

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  createdAt: Date;
}

export interface Bubble {
  id: string;
  name: string;
  description: string | null;
  creatorId: string;
  shareToken: string;
  createdAt: Date;
  isDeleted: boolean;
  coverPhotoPath: string | null;
}

export interface Photo {
  id: string;
  bubbleId: string;
  storagePath: string;
  thumbnailPath: string | null;
  originalFilename: string | null;
  uploadedByName: string | null;
  createdAt: Date;
}

export interface Comment {
  id: string;
  photoId: string;
  authorName: string;
  content: string;
  createdAt: Date;
}

export interface Reaction {
  id: string;
  photoId: string;
  emoji: string;
  reactorName: string | null;
  deviceId: string;
  createdAt: Date;
}

export interface BubbleMember {
  id: string;
  bubbleId: string;
  userId: string;
  joinedAt: Date;
}

// API response types (snake_case from Supabase)
export interface UserRow {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  created_at: string;
}

export interface BubbleRow {
  id: string;
  name: string;
  description: string | null;
  creator_id: string;
  share_token: string;
  created_at: string;
  is_deleted: boolean;
  cover_photo_path: string | null;
}

export interface PhotoRow {
  id: string;
  bubble_id: string;
  storage_path: string;
  thumbnail_path: string | null;
  original_filename: string | null;
  uploaded_by_name: string | null;
  created_at: string;
}

export interface CommentRow {
  id: string;
  photo_id: string;
  author_name: string;
  content: string;
  created_at: string;
}

export interface ReactionRow {
  id: string;
  photo_id: string;
  emoji: string;
  reactor_name: string | null;
  device_id: string;
  created_at: string;
}

export interface BubbleMemberRow {
  id: string;
  bubble_id: string;
  user_id: string;
  joined_at: string;
}

// Conversion functions
export const mapUserRow = (row: UserRow): User => ({
  id: row.id,
  email: row.email,
  firstName: row.first_name,
  lastName: row.last_name,
  createdAt: new Date(row.created_at),
});

export const mapBubbleRow = (row: BubbleRow): Bubble => ({
  id: row.id,
  name: row.name,
  description: row.description,
  creatorId: row.creator_id,
  shareToken: row.share_token,
  createdAt: new Date(row.created_at),
  isDeleted: row.is_deleted,
  coverPhotoPath: row.cover_photo_path,
});

export const mapPhotoRow = (row: PhotoRow): Photo => ({
  id: row.id,
  bubbleId: row.bubble_id,
  storagePath: row.storage_path,
  thumbnailPath: row.thumbnail_path,
  originalFilename: row.original_filename,
  uploadedByName: row.uploaded_by_name,
  createdAt: new Date(row.created_at),
});

export const mapCommentRow = (row: CommentRow): Comment => ({
  id: row.id,
  photoId: row.photo_id,
  authorName: row.author_name,
  content: row.content,
  createdAt: new Date(row.created_at),
});

export const mapReactionRow = (row: ReactionRow): Reaction => ({
  id: row.id,
  photoId: row.photo_id,
  emoji: row.emoji,
  reactorName: row.reactor_name,
  deviceId: row.device_id,
  createdAt: new Date(row.created_at),
});

export const mapBubbleMemberRow = (row: BubbleMemberRow): BubbleMember => ({
  id: row.id,
  bubbleId: row.bubble_id,
  userId: row.user_id,
  joinedAt: new Date(row.joined_at),
});

// Reaction emojis
export const REACTION_EMOJIS = ['❤️', '😂', '😍', '👏', '🔥', '🎉'] as const;
export type ReactionEmoji = typeof REACTION_EMOJIS[number];
