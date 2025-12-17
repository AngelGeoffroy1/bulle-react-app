import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://rcxitqbouejptnffsebd.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJjeGl0cWJvdWVqcHRuZmZzZWJkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU1NDMzNTksImV4cCI6MjA4MTExOTM1OX0.1EFYV3bZFMvzBraZT1FfMZeGbL9MAG_RnNR53fc4g0M';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Storage bucket names
export const STORAGE_BUCKETS = {
  photos: 'bubble-photos',
  thumbnails: 'bubble-thumbnails',
  covers: 'bubble-covers',
} as const;

// Pagination constants
export const PAGINATION = {
  photosPerPage: 20,
  commentsPerPage: 50,
} as const;
