import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

import { Photo } from '../types';
import { photoService } from '../services/photoService';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';

interface RecentPhotoCardProps {
  photo: Photo;
  onPress: () => void;
}

export default function RecentPhotoCard({ photo, onPress }: RecentPhotoCardProps) {
  const [isLoading, setIsLoading] = useState(true);

  const thumbnailUrl = photo.thumbnailPath
    ? photoService.getThumbnailUrl(photo.thumbnailPath)
    : photoService.getPhotoUrl(photo.storagePath);

  const relativeTime = formatDistanceToNow(photo.createdAt, {
    addSuffix: false,
    locale: fr,
  });

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.imageContainer}>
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
      </View>
      <View style={styles.infoContainer}>
        {photo.uploadedByName && (
          <Text style={styles.authorText} numberOfLines={1}>
            {photo.uploadedByName}
          </Text>
        )}
        <Text style={styles.timeText}>{relativeTime}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 140,
  },
  imageContainer: {
    width: 140,
    height: 140,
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
  infoContainer: {
    paddingTop: Spacing.sm,
  },
  authorText: {
    ...Typography.footnote,
    color: Colors.textPrimary,
    fontWeight: '500',
  },
  timeText: {
    ...Typography.caption,
    color: Colors.textTertiary,
    opacity: 0.7,
  },
});
