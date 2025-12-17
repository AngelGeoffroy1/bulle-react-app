import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
  FlatList,
  Dimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

import { photoService } from '../../src/services/photoService';
import { useBubbleStore } from '../../src/stores/bubbleStore';
import { Colors, Typography, Spacing, BorderRadius } from '../../src/utils/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const IMAGE_SIZE = (SCREEN_WIDTH - Spacing.lg * 4) / 3;

export default function PhotoUploadScreen() {
  const { bubbleId } = useLocalSearchParams<{ bubbleId: string }>();
  const router = useRouter();
  const { refreshBubbleDetail } = useBubbleStore();

  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [successCount, setSuccessCount] = useState(0);

  useEffect(() => {
    // Open image picker automatically
    setTimeout(() => {
      handlePickImages();
    }, 300);
  }, []);

  const handlePickImages = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: 20,
      quality: 0.8,
    });

    if (!result.canceled && result.assets) {
      const uris = result.assets.map((asset) => asset.uri);
      setSelectedImages(uris);
    }
  };

  const handleRemoveImage = (index: number) => {
    setSelectedImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (!bubbleId || selectedImages.length === 0) return;

    setIsUploading(true);
    setUploadProgress(0);
    setSuccessCount(0);

    let uploaded = 0;

    for (const uri of selectedImages) {
      try {
        await photoService.uploadPhoto(uri, bubbleId);
        uploaded++;
        setSuccessCount(uploaded);
        setUploadProgress(uploaded / selectedImages.length);
      } catch (error) {
        console.error('Error uploading photo:', error);
      }
    }

    setIsUploading(false);

    if (uploaded > 0) {
      await refreshBubbleDetail();
    }

    router.back();
  };

  const isDisabled = isUploading || selectedImages.length === 0;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} disabled={isUploading}>
          <Text style={styles.cancelButton}>Annuler</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ajouter des photos</Text>
        <TouchableOpacity onPress={handleUpload} disabled={isDisabled}>
          {isUploading ? (
            <ActivityIndicator size="small" color={Colors.accent} />
          ) : (
            <Text style={[styles.sendButton, isDisabled && styles.sendButtonDisabled]}>
              Envoyer
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Toolbar */}
      <View style={styles.toolbar}>
        <TouchableOpacity
          style={styles.toolbarButton}
          onPress={handlePickImages}
          disabled={isUploading}
        >
          <Ionicons name="images-outline" size={24} color={Colors.accent} />
        </TouchableOpacity>
      </View>

      {/* Content */}
      {selectedImages.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="images" size={60} color={Colors.accent} />
          <Text style={styles.emptyTitle}>Sélectionnez des photos</Text>
          <Text style={styles.emptySubtitle}>Jusqu'à 20 photos à la fois</Text>
        </View>
      ) : (
        <View style={styles.content}>
          <FlatList
            data={selectedImages}
            keyExtractor={(item, index) => `${item}-${index}`}
            numColumns={3}
            contentContainerStyle={styles.imageGrid}
            renderItem={({ item, index }) => (
              <View style={styles.imageContainer}>
                <Image source={{ uri: item }} style={styles.image} />
                {!isUploading && (
                  <TouchableOpacity
                    style={styles.removeButton}
                    onPress={() => handleRemoveImage(index)}
                  >
                    <Ionicons name="close-circle" size={24} color={Colors.white} />
                  </TouchableOpacity>
                )}
              </View>
            )}
          />

          {/* Progress bar */}
          {isUploading && (
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View
                  style={[styles.progressFill, { width: `${uploadProgress * 100}%` }]}
                />
              </View>
              <Text style={styles.progressText}>
                {successCount} / {selectedImages.length} photos uploadées
              </Text>
            </View>
          )}
        </View>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.cardBackground,
  },
  headerTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  cancelButton: {
    ...Typography.body,
    color: Colors.accent,
  },
  sendButton: {
    ...Typography.headline,
    color: Colors.accent,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.cardBackground,
  },
  toolbarButton: {
    padding: Spacing.sm,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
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
  content: {
    flex: 1,
  },
  imageGrid: {
    padding: Spacing.lg,
  },
  imageContainer: {
    width: IMAGE_SIZE,
    height: IMAGE_SIZE,
    margin: Spacing.xs,
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  removeButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 12,
  },
  progressContainer: {
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.cardBackground,
  },
  progressBar: {
    height: 4,
    backgroundColor: Colors.cardBackground,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: Spacing.sm,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.accent,
  },
  progressText: {
    ...Typography.caption,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
