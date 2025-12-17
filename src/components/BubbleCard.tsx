import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Share,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

import { Bubble } from '../types';
import { bubbleService } from '../services/bubbleService';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../utils/theme';

interface BubbleCardProps {
  bubble: Bubble;
  onPress: () => void;
}

export default function BubbleCard({ bubble, onPress }: BubbleCardProps) {
  const [photoCount, setPhotoCount] = useState(0);
  const [memberCount, setMemberCount] = useState(1);
  const [isLoadingCover, setIsLoadingCover] = useState(false);

  useEffect(() => {
    loadCounts();
  }, [bubble.id]);

  const loadCounts = async () => {
    try {
      const [photos, members] = await Promise.all([
        bubbleService.getBubblePhotoCount(bubble.id),
        bubbleService.getBubbleMemberCount(bubble.id),
      ]);
      setPhotoCount(photos);
      setMemberCount(members);
    } catch (error) {
      console.error('Error loading counts:', error);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: bubbleService.getShareText(bubble),
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const coverUrl = bubble.coverPhotoPath
    ? bubbleService.getCoverUrl(bubble.coverPhotoPath)
    : null;

  const relativeTime = formatDistanceToNow(bubble.createdAt, {
    addSuffix: false,
    locale: fr,
  });

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.8}>
      {/* Cover image */}
      <View style={styles.coverContainer}>
        {coverUrl ? (
          <Image
            source={{ uri: coverUrl }}
            style={styles.coverImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.coverPlaceholder}>
            <Ionicons name="images" size={40} color="rgba(255,255,255,0.8)" />
          </View>
        )}
      </View>

      {/* Name and share button */}
      <View style={styles.nameRow}>
        <Text style={styles.name} numberOfLines={1}>
          {bubble.name}
        </Text>
        <TouchableOpacity onPress={handleShare} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="share-outline" size={18} color={Colors.accent} />
        </TouchableOpacity>
      </View>

      {/* Description */}
      {bubble.description && (
        <Text style={styles.description} numberOfLines={1}>
          {bubble.description}
        </Text>
      )}

      {/* Stats */}
      <View style={styles.statsRow}>
        <Text style={styles.statText}>{relativeTime}</Text>
        <Text style={styles.statDot}>•</Text>
        <View style={styles.stat}>
          <Ionicons name="images-outline" size={12} color={Colors.textSecondary} />
          <Text style={styles.statText}>{photoCount}</Text>
        </View>
        <View style={styles.spacer} />
        <View style={styles.stat}>
          <Ionicons name="people" size={12} color={Colors.textSecondary} />
          <Text style={styles.statText}>{memberCount}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 240,
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    ...Shadows.card,
  },
  coverContainer: {
    height: 140,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  coverPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.accent,
    opacity: 0.6,
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  name: {
    ...Typography.headline,
    color: Colors.textPrimary,
    flex: 1,
    marginRight: Spacing.sm,
  },
  description: {
    ...Typography.footnote,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    ...Typography.caption,
    color: Colors.textTertiary,
  },
  statDot: {
    ...Typography.caption,
    color: Colors.textTertiary,
    marginHorizontal: Spacing.sm,
  },
  spacer: {
    flex: 1,
  },
});
