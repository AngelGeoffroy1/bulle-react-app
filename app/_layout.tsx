import { useFonts } from 'expo-font';
import * as Linking from 'expo-linking';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import 'react-native-reanimated';

import { useAuthStore } from '../src/stores/authStore';
import { Colors } from '../src/utils/theme';

export {
  ErrorBoundary
} from 'expo-router';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

// Parse deep link and extract share token
function parseDeepLink(url: string): { token: string } | null {
  try {
    // Handle bulle://join/TOKEN format
    const urlParts = url.split('://');
    if (urlParts.length > 1) {
      const pathParts = urlParts[1].split('/');
      if (pathParts[0] === 'join' && pathParts[1]) {
        return { token: pathParts[1] };
      }
    }
    return null;
  } catch {
    return null;
  }
}

function useDeepLinks() {
  const router = useRouter();
  const { isAuthenticated, isInitialized } = useAuthStore();
  const [pendingDeepLink, setPendingDeepLink] = useState<string | null>(null);

  useEffect(() => {
    // Handle deep link when app is opened via URL
    const handleDeepLink = (event: Linking.EventType) => {
      const parsed = parseDeepLink(event.url);
      if (parsed) {
        if (isInitialized) {
          router.push(`/bubble/join/${parsed.token}`);
        } else {
          setPendingDeepLink(event.url);
        }
      }
    };

    // Get initial URL if app was opened via deep link
    const getInitialURL = async () => {
      const initialUrl = await Linking.getInitialURL();
      if (initialUrl) {
        const parsed = parseDeepLink(initialUrl);
        if (parsed) {
          if (isInitialized) {
            router.push(`/bubble/join/${parsed.token}`);
          } else {
            setPendingDeepLink(initialUrl);
          }
        }
      }
    };

    // Add listener for deep links
    const subscription = Linking.addEventListener('url', handleDeepLink);
    getInitialURL();

    return () => {
      subscription.remove();
    };
  }, [isInitialized]);

  // Handle pending deep link once initialized
  useEffect(() => {
    if (isInitialized && pendingDeepLink) {
      const parsed = parseDeepLink(pendingDeepLink);
      if (parsed) {
        // Small delay to ensure navigation is ready
        setTimeout(() => {
          router.push(`/bubble/join/${parsed.token}`);
        }, 100);
      }
      setPendingDeepLink(null);
    }
  }, [isInitialized, pendingDeepLink]);
}

function useProtectedRoute() {
  const segments = useSegments();
  const router = useRouter();
  const { isAuthenticated, isInitialized } = useAuthStore();

  useEffect(() => {
    if (!isInitialized) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inJoinRoute = segments.includes('join' as never);

    // Allow join route even if not authenticated
    if (inJoinRoute) return;

    if (!isAuthenticated && !inAuthGroup) {
      // Redirect to sign in if not authenticated
      router.replace('/(auth)/sign-in');
    } else if (isAuthenticated && inAuthGroup) {
      // Redirect to home if authenticated
      router.replace('/(tabs)');
    }
  }, [isAuthenticated, isInitialized, segments]);
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    'SpaceGrotesk-Regular': require('../assets/fonts/SpaceGrotesk-Regular.ttf'),
    'SpaceGrotesk-SemiBold': require('../assets/fonts/SpaceGrotesk-SemiBold.ttf'),
    'SpaceGrotesk-Bold': require('../assets/fonts/SpaceGrotesk-Bold.ttf'),
  });

  const initialize = useAuthStore(state => state.initialize);
  const isInitialized = useAuthStore(state => state.isInitialized);

  useEffect(() => {
    if (fontError) throw fontError;
  }, [fontError]);

  useEffect(() => {
    initialize();
  }, []);

  useEffect(() => {
    if (fontsLoaded && isInitialized) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, isInitialized]);

  if (!fontsLoaded || !isInitialized) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background }}>
        <ActivityIndicator size="large" color={Colors.accent} />
      </View>
    );
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  useProtectedRoute();
  useDeepLinks();

  return (
    <>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="bubble/[id]"
          options={{
            headerShown: false,
            presentation: 'card',
          }}
        />
        <Stack.Screen
          name="bubble/create"
          options={{
            presentation: 'modal',
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="bubble/edit/[id]"
          options={{
            presentation: 'modal',
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="bubble/join/[token]"
          options={{
            presentation: 'modal',
            headerShown: false,
            animation: 'slide_from_bottom',
          }}
        />
        <Stack.Screen
          name="photo/[id]"
          options={{
            headerShown: false,
            presentation: 'card',
          }}
        />
        <Stack.Screen
          name="photo/upload"
          options={{
            presentation: 'modal',
            headerShown: false,
          }}
        />
      </Stack>
    </>
  );
}
