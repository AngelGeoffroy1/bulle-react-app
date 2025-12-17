import { useEffect, useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useBubbleStore } from '../../src/stores/bubbleStore';
import { Colors, Typography, Spacing, BorderRadius } from '../../src/utils/theme';
import BubbleCard from '../../src/components/BubbleCard';

export default function SharedBubblesScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const {
    sharedBubbles,
    isLoadingSharedBubbles,
    fetchSharedBubbles,
  } = useBubbleStore();

  useEffect(() => {
    fetchSharedBubbles();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchSharedBubbles();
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

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Bulles partagées</Text>
      </View>

      {sharedBubbles.length === 0 ? (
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
      ) : (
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
          <View style={styles.bubblesGrid}>
            {sharedBubbles.map((bubble) => (
              <BubbleCard
                key={bubble.id}
                bubble={bubble}
                onPress={() => handleBubblePress(bubble.id)}
              />
            ))}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
  },
  title: {
    ...Typography.largeTitle,
    color: Colors.textPrimary,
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
  bubblesGrid: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.lg,
  },
});
