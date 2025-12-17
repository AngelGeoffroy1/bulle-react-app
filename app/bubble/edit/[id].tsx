import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { bubbleService } from '../../../src/services/bubbleService';
import { useBubbleStore } from '../../../src/stores/bubbleStore';
import { BorderRadius, Colors, Spacing, Typography } from '../../../src/utils/theme';

export default function EditBubbleScreen() {
    const router = useRouter();
    const { id } = useLocalSearchParams<{ id: string }>();

    const { currentBubble, updateBubble, deleteBubble, fetchBubbleDetail } = useBubbleStore();

    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [coverImage, setCoverImage] = useState<string | null>(null);
    const [originalCoverUrl, setOriginalCoverUrl] = useState<string | null>(null);
    const [coverChanged, setCoverChanged] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    // Load bubble data
    useEffect(() => {
        const loadBubble = async () => {
            if (!id) return;

            setIsLoading(true);
            try {
                // If we don't have the current bubble, fetch it
                if (!currentBubble || currentBubble.id !== id) {
                    await fetchBubbleDetail(id);
                }
            } catch (error) {
                console.error('Error loading bubble:', error);
            } finally {
                setIsLoading(false);
            }
        };

        loadBubble();
    }, [id]);

    // Populate form with bubble data
    useEffect(() => {
        if (currentBubble && currentBubble.id === id) {
            setName(currentBubble.name);
            setDescription(currentBubble.description || '');

            if (currentBubble.coverPhotoPath) {
                const url = bubbleService.getCoverUrl(currentBubble.coverPhotoPath);
                setOriginalCoverUrl(url);
                setCoverImage(url);
            }

            setIsLoading(false);
        }
    }, [currentBubble, id]);

    const handlePickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [16, 9],
            quality: 0.8,
        });

        if (!result.canceled && result.assets[0]) {
            setCoverImage(result.assets[0].uri);
            setCoverChanged(true);
        }
    };

    const handleRemoveImage = () => {
        setCoverImage(null);
        setCoverChanged(true);
    };

    const handleSave = async () => {
        if (!name.trim()) {
            setErrorMessage('Le nom est requis');
            return;
        }

        if (!id) return;

        setIsSaving(true);
        setErrorMessage(null);

        try {
            // Determine if we need to update the cover
            // If coverChanged is true, pass the new cover (or null if removed)
            // If coverChanged is false, don't update cover
            const coverUri = coverChanged
                ? (coverImage && !coverImage.startsWith('http') ? coverImage : (coverImage === null ? undefined : undefined))
                : undefined;

            await updateBubble(
                id,
                name.trim(),
                description.trim() || null,
                coverChanged ? (coverImage && !coverImage.startsWith('http') ? coverImage : undefined) : undefined,
                coverChanged
            );

            router.back();
        } catch (error: any) {
            console.error('Error updating bubble:', error);
            setErrorMessage(error.message || 'Impossible de modifier la bulle');
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = () => {
        Alert.alert(
            'Supprimer la bulle',
            'Êtes-vous sûr de vouloir supprimer cette bulle ? Cette action est irréversible.',
            [
                {
                    text: 'Annuler',
                    style: 'cancel',
                },
                {
                    text: 'Supprimer',
                    style: 'destructive',
                    onPress: confirmDelete,
                },
            ]
        );
    };

    const confirmDelete = async () => {
        if (!id) return;

        setIsDeleting(true);
        setErrorMessage(null);

        try {
            await deleteBubble(id);
            // Go back to the tabs home
            router.replace('/(tabs)');
        } catch (error: any) {
            console.error('Error deleting bubble:', error);
            setErrorMessage(error.message || 'Impossible de supprimer la bulle');
            setIsDeleting(false);
        }
    };

    const isDisabled = isSaving || isDeleting || !name.trim();

    if (isLoading) {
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
                    <TouchableOpacity style={styles.backButtonError} onPress={() => router.back()}>
                        <Text style={styles.backButtonErrorText}>Retour</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} disabled={isSaving || isDeleting}>
                    <Text style={styles.cancelButton}>Annuler</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Modifier la Bulle</Text>
                <TouchableOpacity onPress={handleSave} disabled={isDisabled}>
                    {isSaving ? (
                        <ActivityIndicator size="small" color={Colors.accent} />
                    ) : (
                        <Text style={[styles.saveButton, isDisabled && styles.saveButtonDisabled]}>
                            Enregistrer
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
                        editable={!isSaving && !isDeleting}
                    />
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        placeholder="Description (optionnel)"
                        placeholderTextColor={Colors.textTertiary}
                        value={description}
                        onChangeText={setDescription}
                        multiline
                        numberOfLines={3}
                        editable={!isSaving && !isDeleting}
                    />
                </View>

                {/* Cover Image */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Photo de couverture</Text>
                    {coverImage ? (
                        <View style={styles.coverPreview}>
                            <Image source={{ uri: coverImage }} style={styles.coverImage} />
                            <TouchableOpacity
                                style={styles.removeCoverButton}
                                onPress={handleRemoveImage}
                                disabled={isSaving || isDeleting}
                            >
                                <Ionicons name="close-circle" size={28} color={Colors.white} />
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.changeCoverButton}
                                onPress={handlePickImage}
                                disabled={isSaving || isDeleting}
                            >
                                <Ionicons name="camera" size={20} color={Colors.white} />
                                <Text style={styles.changeCoverText}>Changer</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <TouchableOpacity
                            style={styles.addCoverButton}
                            onPress={handlePickImage}
                            disabled={isSaving || isDeleting}
                        >
                            <Ionicons name="image" size={40} color={Colors.accent} />
                            <Text style={styles.addCoverText}>Ajouter une photo de couverture</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Share Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Partage</Text>
                    <View style={styles.shareInfo}>
                        <Ionicons name="link" size={20} color={Colors.accent} />
                        <View style={styles.shareContent}>
                            <Text style={styles.shareLabel}>Lien de partage</Text>
                            <Text style={styles.shareUrl} numberOfLines={1}>
                                {bubbleService.getShareUrl(currentBubble.shareToken)}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Error message */}
                {errorMessage && (
                    <Text style={styles.errorText}>{errorMessage}</Text>
                )}

                {/* Danger Zone */}
                <View style={styles.dangerSection}>
                    <Text style={styles.dangerTitle}>Zone de danger</Text>
                    <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={handleDelete}
                        disabled={isSaving || isDeleting}
                    >
                        {isDeleting ? (
                            <ActivityIndicator size="small" color={Colors.white} />
                        ) : (
                            <>
                                <Ionicons name="trash" size={20} color={Colors.white} />
                                <Text style={styles.deleteButtonText}>Supprimer cette bulle</Text>
                            </>
                        )}
                    </TouchableOpacity>
                    <Text style={styles.deleteWarning}>
                        Cette action est irréversible. Toutes les photos et données associées seront supprimées.
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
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
    backButtonError: {
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.xl,
        backgroundColor: Colors.accent,
        borderRadius: BorderRadius.md,
    },
    backButtonErrorText: {
        ...Typography.headline,
        color: Colors.white,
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
    saveButton: {
        ...Typography.headline,
        color: Colors.accent,
    },
    saveButtonDisabled: {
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
    changeCoverButton: {
        position: 'absolute',
        bottom: Spacing.sm,
        right: Spacing.sm,
        backgroundColor: 'rgba(0,0,0,0.5)',
        borderRadius: BorderRadius.full,
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.md,
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.xs,
    },
    changeCoverText: {
        ...Typography.footnote,
        color: Colors.white,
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
    shareInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.cardBackground,
        borderRadius: BorderRadius.md,
        padding: Spacing.lg,
        gap: Spacing.md,
    },
    shareContent: {
        flex: 1,
    },
    shareLabel: {
        ...Typography.callout,
        color: Colors.textPrimary,
        marginBottom: Spacing.xs,
    },
    shareUrl: {
        ...Typography.footnote,
        color: Colors.textSecondary,
    },
    errorText: {
        ...Typography.footnote,
        color: Colors.error,
        textAlign: 'center',
        padding: Spacing.lg,
    },
    dangerSection: {
        padding: Spacing.lg,
        marginTop: Spacing.lg,
    },
    dangerTitle: {
        ...Typography.callout,
        color: Colors.error,
        marginBottom: Spacing.md,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    deleteButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.error,
        borderRadius: BorderRadius.md,
        padding: Spacing.lg,
        gap: Spacing.sm,
    },
    deleteButtonText: {
        ...Typography.headline,
        color: Colors.white,
    },
    deleteWarning: {
        ...Typography.footnote,
        color: Colors.textSecondary,
        textAlign: 'center',
        marginTop: Spacing.md,
    },
});
