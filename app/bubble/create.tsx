import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

import { useBubbleStore } from '../../src/stores/bubbleStore';
import { Colors, Typography, Spacing, BorderRadius } from '../../src/utils/theme';

export default function CreateBubbleScreen() {
  const router = useRouter();
  const { createBubble } = useBubbleStore();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setCoverImage(result.assets[0].uri);
    }
  };

  const handleRemoveImage = () => {
    setCoverImage(null);
  };

  const handleCreate = async () => {
    if (!name.trim()) {
      setErrorMessage('Le nom est requis');
      return;
    }

    setIsCreating(true);
    setErrorMessage(null);

    try {
      const bubble = await createBubble(
        name.trim(),
        description.trim() || null,
        coverImage || undefined
      );
      router.back();
      // Navigate to the new bubble
      setTimeout(() => {
        router.push(`/bubble/${bubble.id}`);
      }, 300);
    } catch (error: any) {
      console.error('Error creating bubble:', error);
      setErrorMessage(error.message || 'Impossible de créer la bulle');
    } finally {
      setIsCreating(false);
    }
  };

  const isDisabled = isCreating || !name.trim();

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} disabled={isCreating}>
          <Text style={styles.cancelButton}>Annuler</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nouvelle Bulle</Text>
        <TouchableOpacity
          onPress={handleCreate}
          disabled={isDisabled}
        >
          {isCreating ? (
            <ActivityIndicator size="small" color={Colors.accent} />
          ) : (
            <Text style={[styles.createButton, isDisabled && styles.createButtonDisabled]}>
              Créer
            </Text>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} keyboardShouldPersistTaps="handled">
        {/* Name Input */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informations</Text>
          <TextInput
            style={styles.input}
            placeholder="Nom de la bulle"
            placeholderTextColor={Colors.textTertiary}
            value={name}
            onChangeText={setName}
            autoFocus
          />
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Description (optionnel)"
            placeholderTextColor={Colors.textTertiary}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Cover Image */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Photo de couverture (optionnel)</Text>
          {coverImage ? (
            <View style={styles.coverPreview}>
              <Image source={{ uri: coverImage }} style={styles.coverImage} />
              <TouchableOpacity
                style={styles.removeCoverButton}
                onPress={handleRemoveImage}
              >
                <Ionicons name="close-circle" size={28} color={Colors.white} />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.addCoverButton} onPress={handlePickImage}>
              <Ionicons name="image" size={40} color={Colors.accent} />
              <Text style={styles.addCoverText}>Ajouter une photo de couverture</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Info Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>À propos</Text>
          <View style={styles.infoItem}>
            <Ionicons name="link" size={20} color={Colors.textSecondary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Partage facile</Text>
              <Text style={styles.infoDescription}>
                Un lien unique sera généré pour partager votre bulle
              </Text>
            </View>
          </View>
          <View style={styles.infoItem}>
            <Ionicons name="images" size={20} color={Colors.textSecondary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Photos instantanées</Text>
              <Text style={styles.infoDescription}>
                Tous les participants peuvent ajouter des photos
              </Text>
            </View>
          </View>
          <View style={styles.infoItem}>
            <Ionicons name="heart" size={20} color={Colors.textSecondary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Réactions & Commentaires</Text>
              <Text style={styles.infoDescription}>
                Interagissez avec les photos en temps réel
              </Text>
            </View>
          </View>
        </View>

        {/* Error message */}
        {errorMessage && (
          <Text style={styles.errorText}>{errorMessage}</Text>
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
  createButton: {
    ...Typography.headline,
    color: Colors.accent,
  },
  createButtonDisabled: {
    opacity: 0.5,
  },
  content: {
    flex: 1,
  },
  section: {
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.cardBackground,
  },
  sectionTitle: {
    ...Typography.callout,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    ...Typography.body,
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  coverPreview: {
    height: 200,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    position: 'relative',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  removeCoverButton: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 14,
  },
  addCoverButton: {
    height: 150,
    backgroundColor: Colors.accent + '1A',
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.accent,
    borderStyle: 'dashed',
  },
  addCoverText: {
    ...Typography.body,
    color: Colors.accent,
    marginTop: Spacing.sm,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.lg,
    gap: Spacing.md,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    ...Typography.callout,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  infoDescription: {
    ...Typography.footnote,
    color: Colors.textSecondary,
  },
  errorText: {
    ...Typography.footnote,
    color: Colors.error,
    textAlign: 'center',
    padding: Spacing.lg,
  },
});
