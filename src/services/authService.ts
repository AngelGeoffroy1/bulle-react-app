import { supabase } from './supabase';
import { User, UserRow, mapUserRow } from '../types';

export type AuthError = {
  type: 'invalidCredentials' | 'emailAlreadyInUse' | 'weakPassword' | 'networkError' | 'unknown';
  message: string;
};

const getAuthErrorMessage = (error: AuthError): string => {
  switch (error.type) {
    case 'invalidCredentials':
      return 'Email ou mot de passe incorrect';
    case 'emailAlreadyInUse':
      return 'Email déjà utilisé';
    case 'weakPassword':
      return 'Le mot de passe doit contenir au moins 6 caractères';
    case 'networkError':
      return 'Erreur de connexion. Vérifiez votre connexion internet.';
    default:
      return error.message || 'Une erreur est survenue';
  }
};

class AuthService {
  private static instance: AuthService;

  private constructor() {}

  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  async signUp(
    firstName: string,
    lastName: string,
    email: string,
    password: string
  ): Promise<User> {
    try {
      // Check if email is already in use
      const { data: existingUsers } = await supabase
        .from('users')
        .select()
        .eq('email', email);

      if (existingUsers && existingUsers.length > 0) {
        throw { type: 'emailAlreadyInUse', message: getAuthErrorMessage({ type: 'emailAlreadyInUse', message: '' }) };
      }

      // Create auth account
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (authError) {
        if (authError.message.includes('already registered')) {
          throw { type: 'emailAlreadyInUse', message: getAuthErrorMessage({ type: 'emailAlreadyInUse', message: '' }) };
        }
        throw { type: 'unknown', message: authError.message };
      }

      if (!authData.user) {
        throw { type: 'unknown', message: 'Erreur lors de la création du compte' };
      }

      const userId = authData.user.id;

      // Wait for the database trigger to create the user record
      await this.waitForUserRecord(userId);

      // Update user with firstName and lastName
      await supabase
        .from('users')
        .update({
          first_name: firstName,
          last_name: lastName,
        })
        .eq('id', userId);

      // Fetch and return the user
      return await this.fetchUser(userId);
    } catch (error: any) {
      if (error.type) {
        throw error;
      }
      throw { type: 'unknown', message: error.message || 'Une erreur est survenue' };
    }
  }

  async signIn(email: string, password: string): Promise<User> {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        if (error.message.includes('Invalid login credentials')) {
          throw { type: 'invalidCredentials', message: getAuthErrorMessage({ type: 'invalidCredentials', message: '' }) };
        }
        throw { type: 'unknown', message: error.message };
      }

      if (!data.user) {
        throw { type: 'unknown', message: 'Erreur lors de la connexion' };
      }

      return await this.fetchUser(data.user.id);
    } catch (error: any) {
      if (error.type) {
        throw error;
      }
      throw { type: 'unknown', message: error.message || 'Une erreur est survenue' };
    }
  }

  async signOut(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw { type: 'unknown', message: error.message };
    }
  }

  async getCurrentUser(): Promise<User | null> {
    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session?.user) {
        return null;
      }

      return await this.fetchUser(session.user.id);
    } catch (error) {
      console.error('Error getting current user:', error);
      return null;
    }
  }

  async getCurrentUserId(): Promise<string | null> {
    const { data: { session } } = await supabase.auth.getSession();
    return session?.user?.id || null;
  }

  private async waitForUserRecord(userId: string, maxAttempts = 10, delayMs = 200): Promise<void> {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const { data } = await supabase
        .from('users')
        .select('id')
        .eq('id', userId)
        .single();

      if (data) {
        return;
      }

      await new Promise(resolve => setTimeout(resolve, delayMs));
    }

    throw { type: 'unknown', message: 'Erreur lors de la création du compte. Veuillez réessayer.' };
  }

  private async fetchUser(userId: string): Promise<User> {
    const { data, error } = await supabase
      .from('users')
      .select()
      .eq('id', userId)
      .single();

    if (error || !data) {
      throw { type: 'unknown', message: 'Utilisateur introuvable' };
    }

    return mapUserRow(data as UserRow);
  }

  onAuthStateChange(callback: (user: User | null) => void): () => void {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          try {
            const user = await this.fetchUser(session.user.id);
            callback(user);
          } catch {
            callback(null);
          }
        } else if (event === 'SIGNED_OUT') {
          callback(null);
        }
      }
    );

    return () => subscription.unsubscribe();
  }
}

export const authService = AuthService.getInstance();
