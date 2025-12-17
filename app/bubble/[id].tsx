import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Dimensions,
  Share,
  FlatList,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

import { useBubbleStore } from '../../src/stores/bubbleStore';
import { bubbleService } from '../../src/services/bubbleService';
import { Colors, Typography, Spacing, BorderRadius } from '../../src/utils/theme';
import PhotoCard from '../../src/components/PhotoCard';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PHOTO_SIZE = (SCREEN_WIDTH - Spacing.lg * 3) / 2;

export default function BubbleDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const {
    currentBubble,
    currentBubblePhotos,
    isLoadingBubbleDetail,
    hasMorePhotos,
    totalPhotoCount,
    isCreator,
    fetchBubbleDetail,
    loadMorePhotos,
    clearCurrentBubble,
  } = useBubbleStore();

  useEffect(() => {
    if (id) {
      fetchBubbleDetail(id);
    }
    return () => {
      clearCurrentBubble();
    };
  }, [id]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    if (id) {
      await fetchBubbleDetail(id);
    }
    setRefreshing(false);
  }, [id]);

  const handleShare = async () => {
    if (!currentBubble) return;
    try {
      await Share.share({
        message: bubbleService.getShareText(currentBubble),
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleAddPhoto = () => {
    router.push({ pathname: '/photo/upload', params: { bubbleId: id } });
  };

  const handlePhotoPress = (photoId: string) => {
    router.push(`/photo/${photoId}`);
  };

  const handleEdit = () => {
    router.push(`/bubble/edit/${id}`);
  };

  if (isLoadingBubbleDetail && !currentBubble) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.accent} />
        </View>
      </SafeAreaView>
    );
  }

  if (!currentBubble) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={50} color={Colors.error} />
          <Text style={styles.errorTitle}>Bulle introuvable</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Retour</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const coverUrl = currentBubble.coverPhotoPath
    ? bubbleService.getCoverUrl(currentBubble.coverPhotoPath)
    : null;

  const formattedDate = format(currentBubble.createdAt, 'd MMM yyyy', { locale: fr });

  return (
    <View style={styles.container}>
      <FlatList
        data={currentBubblePhotos}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.photoRow}
        contentContainerStyle={styles.photoList}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.accent}
          />
        }
        ListHeaderComponent={
          <>
            {/* Cover Header */}
            <View style={styles.coverContainer}>
              {coverUrl ? (
                <Image source={{ uri: coverUrl }} style={styles.coverImage} />
              ) : (
                <LinearGradient
                  colors={[Colors.accent + 'AA', Colors.accent]}
                  style={styles.coverGradient}
                />
              )}
              <LinearGradient
                colors={['rgba(0,0,0,0.4)', 'rgba(0,0,0,0.1)', 'rgba(0,0,0,0.3)', 'rgba(0,0,0,0.7)']}
                style={styles.coverOverlay}
              />

              {/* Back button */}
              <SafeAreaView style={styles.headerButtons}>
                <TouchableOpacity style={styles.headerButton} onPress={() => router.back()}>
                  <Ionicons name="chevron-back" size={24} color={Colors.white} />
                </TouchableOpacity>
                <View style={styles.headerRight}>
                  {isCreator && (
                    <>
                      <TouchableOpacity style={styles.headerButton} onPress={handleEdit}>
                        <Ionicons name="pencil" size={20} color={Colors.white} />
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.headerButton}>
                        <Ionicons name="ellipsis-horizontal" size={20} color={Colors.white} />
                      </TouchableOpacity>
                    </>
                  )}
                </View>
              </SafeAreaView>

              {/* Bubble Info */}
              <View style={styles.bubbleInfo}>
                <Text style={styles.bubbleName}>{currentBubble.name}</Text>
                {currentBubble.description && (
                  <Text style={styles.bubbleDescription}>{currentBubble.description}</Text>
                )}

                <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
                  <Ionicons name="share-outline" size={16} color={Colors.white} />
                  <Text style={styles.shareButtonText}>Partager la bulle</Text>
                </TouchableOpacity>

                <View style={styles.statsRow}>
                  <View style={styles.stat}>
                    <Ionicons name="calendar-outline" size={14} color="rgba(255,255,255,0.9)" />
                    <Text style={styles.statText}>{formattedDate}</Text>
                  </View>
                  <View style={styles.stat}>
                    <Ionicons name="images-outline" size={14} color="rgba(255,255,255,0.9)" />
                    <Text style={styles.statText}>
                      {totalPhotoCount} photo{totalPhotoCount > 1 ? 's' : ''}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Empty state */}
            {currentBubblePhotos.length === 0 && (
              <View style={styles.emptyPhotos}>
                <Ionicons name="images-outline" size={50} color={Colors.textTertiary} />
                <Text style={styles.emptyTitle}>Aucune photo</Text>
                <Text style={styles.emptySubtitle}>Soyez le premier à ajouter des photos</Text>
              </View>
            )}
          </>
        }
        renderItem={({ item }) => (
          <PhotoCard
            photo={item}
            size={PHOTO_SIZE}
            onPress={() => handlePhotoPress(item.id)}
          />
        )}
        onEndReached={() => {
          if (hasMorePhotos) {
            loadMorePhotos();
          }
        }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          hasMorePhotos ? (
            <View style={styles.loadingMore}>
              <ActivityIndicator size="small" color={Colors.accent} />
            </View>
          ) : null
        }
      />

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={handleAddPhoto}>
        <Ionicons name="add" size={28} color={Colors.white} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  errorTitle: {
    ...Typography.title3,
    color: Colors.textPrimary,
    marginTop: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  backButton: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    backgroundColor: Colors.accent,
    borderRadius: BorderRadius.md,
  },
  backButtonText: {
    ...Typography.headline,
    color: Colors.white,
  },
  coverContainer: {
    height: 320,
    position: 'relative',
  },
  coverImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  coverGradient: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  coverOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  headerButtons: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  headerRight: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  headerButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bubbleInfo: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.lg,
  },
  bubbleName: {
    ...Typography.title,
    color: Colors.white,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  bubbleDescription: {
    ...Typography.body,
    color: 'rgba(255,255,255,0.9)',
    marginTop: Spacing.xs,
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.full,
    alignSelf: 'flex-start',
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  shareButtonText: {
    ...Typography.callout,
    color: Colors.white,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.lg,
    marginTop: Spacing.md,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  statText: {
    ...Typography.caption,
    color: 'rgba(255,255,255,0.9)',
  },
  photoList: {
    paddingBottom: 100,
  },
  photoRow: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.lg,
    marginTop: Spacing.lg,
  },
  emptyPhotos: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    ...Typography.title3,
    color: Colors.textPrimary,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  emptySubtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
  },
  loadingMore: {
    paddingVertical: Spacing.xl,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
});
