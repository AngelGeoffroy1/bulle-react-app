import { supabase, STORAGE_BUCKETS } from './supabase';
import * as ImageManipulator from 'expo-image-manipulator';

class StorageService {
  private static instance: StorageService;

  private constructor() {}

  static getInstance(): StorageService {
    if (!StorageService.instance) {
      StorageService.instance = new StorageService();
    }
    return StorageService.instance;
  }

  async uploadImage(
    imageUri: string,
    bucket: string,
    path: string
  ): Promise<string> {
    try {
      // Compress image
      const manipulatedImage = await ImageManipulator.manipulateAsync(
        imageUri,
        [{ resize: { width: 1920 } }],
        { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
      );

      // Fetch the image as blob
      const response = await fetch(manipulatedImage.uri);
      const blob = await response.blob();

      // Convert blob to array buffer
      const arrayBuffer = await new Response(blob).arrayBuffer();

      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(path, arrayBuffer, {
          contentType: 'image/jpeg',
          upsert: true,
        });

      if (error) {
        console.error('Storage upload error:', error);
        throw error;
      }

      return data.path;
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  }

  async uploadThumbnail(
    imageUri: string,
    bucket: string,
    path: string
  ): Promise<string> {
    try {
      // Create thumbnail (400px max dimension)
      const manipulatedImage = await ImageManipulator.manipulateAsync(
        imageUri,
        [{ resize: { width: 400 } }],
        { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
      );

      const response = await fetch(manipulatedImage.uri);
      const blob = await response.blob();
      const arrayBuffer = await new Response(blob).arrayBuffer();

      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(path, arrayBuffer, {
          contentType: 'image/jpeg',
          upsert: true,
        });

      if (error) {
        throw error;
      }

      return data.path;
    } catch (error) {
      console.error('Error uploading thumbnail:', error);
      throw error;
    }
  }

  async uploadPhotoWithThumbnail(
    imageUri: string,
    photoId: string
  ): Promise<{ photoPath: string; thumbnailPath: string }> {
    const photoPath = `photos/${photoId}.jpg`;
    const thumbnailPath = `thumbnails/${photoId}.jpg`;

    // Upload both in parallel
    const [uploadedPhotoPath, uploadedThumbnailPath] = await Promise.all([
      this.uploadImage(imageUri, STORAGE_BUCKETS.photos, photoPath),
      this.uploadThumbnail(imageUri, STORAGE_BUCKETS.thumbnails, thumbnailPath),
    ]);

    return {
      photoPath: uploadedPhotoPath,
      thumbnailPath: uploadedThumbnailPath,
    };
  }

  async deleteImage(bucket: string, path: string): Promise<void> {
    const { error } = await supabase.storage.from(bucket).remove([path]);

    if (error) {
      console.error('Error deleting image:', error);
      throw error;
    }
  }

  getPublicUrl(bucket: string, path: string): string {
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  }

  async downloadImage(bucket: string, path: string): Promise<Blob> {
    const { data, error } = await supabase.storage.from(bucket).download(path);

    if (error) {
      throw error;
    }

    return data;
  }
}

export const storageService = StorageService.getInstance();
