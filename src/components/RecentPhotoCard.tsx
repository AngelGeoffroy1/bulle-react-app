import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';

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

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.8}>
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
      {photo.uploadedByName && (
        <View style={styles.authorBadge}>
          <Text style={styles.authorText}>{photo.uploadedByName}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 120,
    height: 160,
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
    color: Colors.white,
  },
});
