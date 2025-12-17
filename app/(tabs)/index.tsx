import { useEffect, useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useBubbleStore } from '../../src/stores/bubbleStore';
import { Colors, Typography, Spacing, BorderRadius } from '../../src/utils/theme';
import BubbleCard from '../../src/components/BubbleCard';
import RecentPhotoCard from '../../src/components/RecentPhotoCard';
import TypewriterText from '../../src/components/TypewriterText';

export default function MyBubblesScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const {
    myBubbles,
    isLoadingMyBubbles,
    recentPhotos,
    fetchMyBubbles,
    fetchRecentPhotos,
  } = useBubbleStore();

  useEffect(() => {
    fetchMyBubbles();
  }, []);

  useEffect(() => {
    if (myBubbles.length > 0) {
      fetchRecentPhotos();
    }
  }, [myBubbles]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchMyBubbles();
    await fetchRecentPhotos();
    setRefreshing(false);
  }, []);

  const handleCreateBubble = () => {
    router.push('/bubble/create');
  };

  const handleBubblePress = (bubbleId: string) => {
    router.push(`/bubble/${bubbleId}`);
  };

  if (isLoadingMyBubbles && myBubbles.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.accent} />
        </View>
      </SafeAreaView>
    );
  }

  if (myBubbles.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <Ionicons
            name="chatbubbles-outline"
            size={60}
            color={Colors.textTertiary}
          />
          <Text style={styles.emptyTitle}>Aucune bulle</Text>
          <Text style={styles.emptySubtitle}>
            Créez votre première bulle pour commencer à partager des photos
          </Text>
          <TouchableOpacity style={styles.createButton} onPress={handleCreateBubble}>
            <Ionicons name="add" size={20} color={Colors.white} />
            <Text style={styles.createButtonText}>Créer une bulle</Text>
          </TouchableOpacity>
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

        {/* My Bubbles Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Mes Bulles</Text>
            <TouchableOpacity onPress={handleCreateBubble}>
              <Ionicons name="add-circle" size={28} color={Colors.accent} />
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.bubblesContainer}
          >
            {myBubbles.map((bubble) => (
              <BubbleCard
                key={bubble.id}
                bubble={bubble}
                onPress={() => handleBubblePress(bubble.id)}
              />
            ))}
          </ScrollView>
        </View>

        {/* Recent Photos Section */}
        {recentPhotos.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { paddingHorizontal: Spacing.lg }]}>
              Dernières photos
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.photosContainer}
            >
              {recentPhotos.map((photo) => (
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
    marginBottom: Spacing.xl,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.accent,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  createButtonText: {
    ...Typography.headline,
    color: Colors.white,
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
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    ...Typography.title2,
    color: Colors.textPrimary,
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
