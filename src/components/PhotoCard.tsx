import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';

import { Photo, Reaction } from '../types';
import { photoService } from '../services/photoService';
import { reactionService } from '../services/reactionService';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';

interface PhotoCardProps {
  photo: Photo;
  size: number;
  onPress: () => void;
}

export default function PhotoCard({ photo, size, onPress }: PhotoCardProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [reactions, setReactions] = useState<Reaction[]>([]);

  useEffect(() => {
    loadReactions();
  }, [photo.id]);

  const loadReactions = async () => {
    try {
      const fetchedReactions = await reactionService.fetchReactions(photo.id);
      setReactions(fetchedReactions);
    } catch (error) {
      console.error('Error loading reactions:', error);
    }
  };

  const thumbnailUrl = photo.thumbnailPath
    ? photoService.getThumbnailUrl(photo.thumbnailPath)
    : photoService.getPhotoUrl(photo.storagePath);

  const reactionCounts = reactionService.groupReactions(reactions);
  const topEmojis = Object.keys(reactionCounts).slice(0, 3);
  const totalReactions = reactions.length;

  return (
    <TouchableOpacity
      style={[styles.container, { width: size, height: size * 1.33 }]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Image
        source={{ uri: thumbnailUrl }}
        style={styles.image}
        resizeMode="cover"
        onLoadStart={() => setIsLoading(true)}
        onLoadEnd={() => setIsLoading(false)}
      />

      {isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="small" color={Colors.accent} />
        </View>
      )}

      {/* Author badge */}
      {photo.uploadedByName && (
        <View style={styles.authorBadge}>
          <Text style={styles.authorText}>{photo.uploadedByName}</Text>
        </View>
      )}

      {/* Reactions badge */}
      {totalReactions > 0 && (
        <View style={styles.reactionsBadge}>
          <View style={styles.emojisContainer}>
            {topEmojis.map((emoji, index) => (
              <Text key={index} style={styles.emoji}>
                {emoji}
              </Text>
            ))}
          </View>
          <Text style={styles.reactionCount}>{totalReactions}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    backgroundColor: Colors.cardBackground,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.cardBackground,
  },
  authorBadge: {
    position: 'absolute',
    top: Spacing.sm,
    left: Spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  authorText: {
    ...Typography.caption2,
    color: 'rgba(255,255,255,0.8)',
  },
  reactionsBadge: {
    position: 'absolute',
    bottom: Spacing.sm,
    left: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
    gap: 4,
  },
  emojisContainer: {
    flexDirection: 'row',
  },
  emoji: {
    fontSize: 12,
  },
  reactionCount: {
    ...Typography.caption,
    color: Colors.white,
  },
});
