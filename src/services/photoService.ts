import { supabase, STORAGE_BUCKETS, PAGINATION } from './supabase';
import { authService } from './authService';
import { storageService } from './storageService';
import { Photo, PhotoRow, mapPhotoRow } from '../types';
import uuid from 'react-native-uuid';

class PhotoService {
  private static instance: PhotoService;

  private constructor() {}

  static getInstance(): PhotoService {
    if (!PhotoService.instance) {
      PhotoService.instance = new PhotoService();
    }
    return PhotoService.instance;
  }

  async uploadPhoto(
    imageUri: string,
    bubbleId: string,
    uploaderName?: string,
    originalFilename?: string
  ): Promise<Photo> {
    const userId = await authService.getCurrentUserId();

    if (!userId) {
      throw new Error('Vous devez être connecté pour ajouter des photos');
    }

    // Get user's first name
    let userFirstName = uploaderName;
    try {
      const currentUser = await authService.getCurrentUser();
      if (currentUser) {
        userFirstName = currentUser.firstName;
      }
    } catch (error) {
      console.warn('Could not get user name:', error);
    }

    const photoId = uuid.v4() as string;

    // Upload image and thumbnail
    const { photoPath, thumbnailPath } = await storageService.uploadPhotoWithThumbnail(
      imageUri,
      photoId
    );

    // Create database entry
    const { data, error } = await supabase
      .from('photos')
      .insert({
        id: photoId,
        bubble_id: bubbleId,
        storage_path: photoPath,
        thumbnail_path: thumbnailPath,
        original_filename: originalFilename,
        uploaded_by_name: userFirstName,
      })
      .select()
      .single();

    if (error) {
      console.error('Error inserting photo:', error);
      throw error;
    }

    return mapPhotoRow(data as PhotoRow);
  }

  async fetchPhotos(
    bubbleId: string,
    limit: number = PAGINATION.photosPerPage,
    offset: number = 0
  ): Promise<Photo[]> {
    const { data, error } = await supabase
      .from('photos')
      .select()
      .eq('bubble_id', bubbleId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      throw error;
    }

    return (data as PhotoRow[]).map(mapPhotoRow);
  }

  async fetchPhoto(id: string): Promise<Photo> {
    const { data, error } = await supabase
      .from('photos')
      .select()
      .eq('id', id)
      .single();

    if (error) {
      throw error;
    }

    return mapPhotoRow(data as PhotoRow);
  }

  async deletePhoto(id: string): Promise<void> {
    // First get the photo to have storage paths
    const photo = await this.fetchPhoto(id);

    // Delete files from storage
    await storageService.deleteImage(STORAGE_BUCKETS.photos, photo.storagePath);

    if (photo.thumbnailPath) {
      await storageService.deleteImage(STORAGE_BUCKETS.thumbnails, photo.thumbnailPath);
    }

    // Delete database entry
    const { error } = await supabase
      .from('photos')
      .delete()
      .eq('id', id);

    if (error) {
      throw error;
    }
  }

  getPhotoUrl(storagePath: string): string {
    return storageService.getPublicUrl(STORAGE_BUCKETS.photos, storagePath);
  }

  getThumbnailUrl(thumbnailPath: string): string {
    return storageService.getPublicUrl(STORAGE_BUCKETS.thumbnails, thumbnailPath);
  }

  async fetchRecentPhotos(bubbleIds: string[], limit: number = 10): Promise<Photo[]> {
    if (bubbleIds.length === 0) {
      return [];
    }

    const { data, error } = await supabase
      .from('photos')
      .select()
      .in('bubble_id', bubbleIds)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      throw error;
    }

    return (data as PhotoRow[]).map(mapPhotoRow);
  }
}

export const photoService = PhotoService.getInstance();
