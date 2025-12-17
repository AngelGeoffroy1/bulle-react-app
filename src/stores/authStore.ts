import { create } from 'zustand';
import { User } from '../types';
import { authService, AuthError } from '../services/authService';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  errorMessage: string | null;

  // Actions
  initialize: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (firstName: string, lastName: string, email: string, password: string, confirmPassword: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  isInitialized: false,
  errorMessage: null,

  initialize: async () => {
    try {
      const user = await authService.getCurrentUser();
      set({
        user,
        isAuthenticated: !!user,
        isInitialized: true,
      });
    } catch (error) {
      set({
        user: null,
        isAuthenticated: false,
        isInitialized: true,
      });
    }
  },

  signIn: async (email: string, password: string) => {
    set({ isLoading: true, errorMessage: null });

    try {
      const user = await authService.signIn(email, password);
      set({
        user,
        isAuthenticated: true,
        isLoading: false,
      });
      return true;
    } catch (error: any) {
      set({
        isLoading: false,
        errorMessage: error.message || 'Une erreur est survenue',
      });
      return false;
    }
  },

  signUp: async (firstName: string, lastName: string, email: string, password: string, confirmPassword: string) => {
    if (password !== confirmPassword) {
      set({ errorMessage: 'Les mots de passe ne correspondent pas' });
      return false;
    }

    if (password.length < 6) {
      set({ errorMessage: 'Le mot de passe doit contenir au moins 6 caractères' });
      return false;
    }

    set({ isLoading: true, errorMessage: null });

    try {
      const user = await authService.signUp(firstName, lastName, email, password);
      set({
        user,
        isAuthenticated: true,
        isLoading: false,
      });
      return true;
    } catch (error: any) {
      set({
        isLoading: false,
        errorMessage: error.message || 'Une erreur est survenue',
      });
      return false;
    }
  },

  signOut: async () => {
    set({ isLoading: true });

    try {
      await authService.signOut();
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
    }
  },

  clearError: () => {
    set({ errorMessage: null });
  },
}));
