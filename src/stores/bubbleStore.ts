import { create } from 'zustand';
import { Bubble, Photo } from '../types';
import { bubbleService } from '../services/bubbleService';
import { photoService } from '../services/photoService';

interface BubbleState {
  // My bubbles
  myBubbles: Bubble[];
  isLoadingMyBubbles: boolean;

  // Shared bubbles
  sharedBubbles: Bubble[];
  isLoadingSharedBubbles: boolean;

  // Recent photos
  recentPhotos: Photo[];
  sharedRecentPhotos: Photo[];

  // Current bubble detail
  currentBubble: Bubble | null;
  currentBubblePhotos: Photo[];
  isLoadingBubbleDetail: boolean;
  hasMorePhotos: boolean;
  totalPhotoCount: number;
  isCreator: boolean;

  // Actions
  fetchMyBubbles: () => Promise<void>;
  fetchSharedBubbles: () => Promise<void>;
  fetchRecentPhotos: () => Promise<void>;
  fetchSharedRecentPhotos: () => Promise<void>;
  fetchBubbleDetail: (bubbleId: string) => Promise<void>;
  loadMorePhotos: () => Promise<void>;
  refreshBubbleDetail: () => Promise<void>;
  createBubble: (name: string, description: string | null, coverImageUri?: string) => Promise<Bubble>;
  updateBubble: (id: string, name: string, description: string | null, coverImageUri?: string, updateCover?: boolean) => Promise<Bubble>;
  deleteBubble: (id: string) => Promise<void>;
  joinBubble: (bubbleId: string) => Promise<void>;
  leaveBubble: (bubbleId: string) => Promise<void>;
  clearCurrentBubble: () => void;
}

export const useBubbleStore = create<BubbleState>((set, get) => ({
  myBubbles: [],
  isLoadingMyBubbles: false,
  sharedBubbles: [],
  isLoadingSharedBubbles: false,
  recentPhotos: [],
  sharedRecentPhotos: [],
  currentBubble: null,
  currentBubblePhotos: [],
  isLoadingBubbleDetail: false,
  hasMorePhotos: false,
  totalPhotoCount: 0,
  isCreator: false,

  fetchMyBubbles: async () => {
    set({ isLoadingMyBubbles: true });

    try {
      const bubbles = await bubbleService.fetchUserBubbles();
      set({ myBubbles: bubbles, isLoadingMyBubbles: false });
    } catch (error) {
      console.error('Error fetching my bubbles:', error);
      set({ isLoadingMyBubbles: false });
    }
  },

  fetchSharedBubbles: async () => {
    set({ isLoadingSharedBubbles: true });

    try {
      const bubbles = await bubbleService.fetchSharedBubbles();
      set({ sharedBubbles: bubbles, isLoadingSharedBubbles: false });
    } catch (error) {
      console.error('Error fetching shared bubbles:', error);
      set({ isLoadingSharedBubbles: false });
    }
  },

  fetchRecentPhotos: async () => {
    try {
      const { myBubbles, sharedBubbles } = get();
      const allBubbleIds = [...myBubbles, ...sharedBubbles].map(b => b.id);

      if (allBubbleIds.length === 0) {
        set({ recentPhotos: [] });
        return;
      }

      const photos = await photoService.fetchRecentPhotos(allBubbleIds, 10);
      set({ recentPhotos: photos });
    } catch (error) {
      console.error('Error fetching recent photos:', error);
    }
  },

  fetchSharedRecentPhotos: async () => {
    try {
      const { sharedBubbles } = get();
      const sharedBubbleIds = sharedBubbles.map(b => b.id);

      if (sharedBubbleIds.length === 0) {
        set({ sharedRecentPhotos: [] });
        return;
      }

      const photos = await photoService.fetchRecentPhotos(sharedBubbleIds, 10);
      set({ sharedRecentPhotos: photos });
    } catch (error) {
      console.error('Error fetching shared recent photos:', error);
    }
  },

  fetchBubbleDetail: async (bubbleId: string) => {
    set({ isLoadingBubbleDetail: true, currentBubblePhotos: [], hasMorePhotos: false });

    try {
      const bubble = await bubbleService.fetchBubble(bubbleId);

      if (!bubble) {
        set({ currentBubble: null, isLoadingBubbleDetail: false });
        return;
      }

      const [photos, photoCount, isCreator] = await Promise.all([
        photoService.fetchPhotos(bubbleId, 20, 0),
        bubbleService.getBubblePhotoCount(bubbleId),
        bubbleService.isCreator(bubble),
      ]);

      set({
        currentBubble: bubble,
        currentBubblePhotos: photos,
        isLoadingBubbleDetail: false,
        hasMorePhotos: photos.length < photoCount,
        totalPhotoCount: photoCount,
        isCreator,
      });
    } catch (error) {
      console.error('Error fetching bubble detail:', error);
      set({ isLoadingBubbleDetail: false });
    }
  },

  loadMorePhotos: async () => {
    const { currentBubble, currentBubblePhotos, hasMorePhotos } = get();

    if (!currentBubble || !hasMorePhotos) return;

    try {
      const newPhotos = await photoService.fetchPhotos(
        currentBubble.id,
        20,
        currentBubblePhotos.length
      );

      set({
        currentBubblePhotos: [...currentBubblePhotos, ...newPhotos],
        hasMorePhotos: newPhotos.length === 20,
      });
    } catch (error) {
      console.error('Error loading more photos:', error);
    }
  },

  refreshBubbleDetail: async () => {
    const { currentBubble } = get();
    if (currentBubble) {
      await get().fetchBubbleDetail(currentBubble.id);
    }
  },

  createBubble: async (name: string, description: string | null, coverImageUri?: string) => {
    const bubble = await bubbleService.createBubble(name, description, coverImageUri);

    set(state => ({
      myBubbles: [bubble, ...state.myBubbles],
    }));

    return bubble;
  },

  updateBubble: async (id: string, name: string, description: string | null, coverImageUri?: string, updateCover?: boolean) => {
    const bubble = await bubbleService.updateBubble(id, name, description, coverImageUri, updateCover);

    set(state => ({
      myBubbles: state.myBubbles.map(b => (b.id === id ? bubble : b)),
      currentBubble: state.currentBubble?.id === id ? bubble : state.currentBubble,
    }));

    return bubble;
  },

  deleteBubble: async (id: string) => {
    await bubbleService.deleteBubble(id);

    set(state => ({
      myBubbles: state.myBubbles.filter(b => b.id !== id),
      currentBubble: state.currentBubble?.id === id ? null : state.currentBubble,
    }));
  },

  joinBubble: async (bubbleId: string) => {
    await bubbleService.joinBubble(bubbleId);
    await get().fetchSharedBubbles();
  },

  leaveBubble: async (bubbleId: string) => {
    await bubbleService.leaveBubble(bubbleId);

    set(state => ({
      sharedBubbles: state.sharedBubbles.filter(b => b.id !== bubbleId),
    }));
  },

  clearCurrentBubble: () => {
    set({
      currentBubble: null,
      currentBubblePhotos: [],
      isLoadingBubbleDetail: false,
      hasMorePhotos: false,
      totalPhotoCount: 0,
      isCreator: false,
    });
  },
}));
