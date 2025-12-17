import { useEffect, useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useBubbleStore } from '../../src/stores/bubbleStore';
import { Colors, Typography, Spacing } from '../../src/utils/theme';
import BubbleCard from '../../src/components/BubbleCard';
import RecentPhotoCard from '../../src/components/RecentPhotoCard';
import TypewriterText from '../../src/components/TypewriterText';

export default function SharedBubblesScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const {
    sharedBubbles,
    isLoadingSharedBubbles,
    sharedRecentPhotos,
    fetchSharedBubbles,
    fetchSharedRecentPhotos,
  } = useBubbleStore();

  useEffect(() => {
    fetchSharedBubbles();
  }, []);

  useEffect(() => {
    if (sharedBubbles.length > 0) {
      fetchSharedRecentPhotos();
    }
  }, [sharedBubbles]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchSharedBubbles();
    await fetchSharedRecentPhotos();
    setRefreshing(false);
  }, []);

  const handleBubblePress = (bubbleId: string) => {
    router.push(`/bubble/${bubbleId}`);
  };

  if (isLoadingSharedBubbles && sharedBubbles.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.accent} />
        </View>
      </SafeAreaView>
    );
  }

  if (sharedBubbles.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <Ionicons
            name="people-outline"
            size={60}
            color={Colors.textTertiary}
          />
          <Text style={styles.emptyTitle}>Aucune bulle partagée</Text>
          <Text style={styles.emptySubtitle}>
            Rejoignez des bulles via un lien de partage pour les voir apparaître ici
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.accent}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header with logo and typewriter */}
        <View style={styles.header}>
          <Image
            source={require('../../assets/images/logopng.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <TypewriterText words={['Souvenirs', 'Moments', 'Partages', 'Émotions']} />
        </View>

        {/* Shared Bubbles Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { paddingHorizontal: Spacing.lg }]}>
            Bulles partagées
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.bubblesContainer}
          >
            {sharedBubbles.map((bubble) => (
              <BubbleCard
                key={bubble.id}
                bubble={bubble}
                onPress={() => handleBubblePress(bubble.id)}
              />
            ))}
          </ScrollView>
        </View>

        {/* Recent Shared Photos Section */}
        {sharedRecentPhotos.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { paddingHorizontal: Spacing.lg }]}>
              Derniers partages
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.photosContainer}
            >
              {sharedRecentPhotos.map((photo) => (
                <RecentPhotoCard
                  key={photo.id}
                  photo={photo}
                  onPress={() => router.push(`/photo/${photo.id}`)}
                />
              ))}
            </ScrollView>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Spacing.xl,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xxl,
  },
  emptyTitle: {
    ...Typography.title2,
    color: Colors.textPrimary,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  emptySubtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
    gap: Spacing.md,
  },
  logo: {
    width: 70,
    height: 70,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    ...Typography.title2,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  bubblesContainer: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.lg,
  },
  photosContainer: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    gap: Spacing.md,
  },
});
