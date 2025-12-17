import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { bubbleService } from '../../../src/services/bubbleService';
import { useAuthStore } from '../../../src/stores/authStore';
import { useBubbleStore } from '../../../src/stores/bubbleStore';
import { Bubble } from '../../../src/types';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '../../../src/utils/theme';

export default function JoinBubbleScreen() {
    const router = useRouter();
    const { token } = useLocalSearchParams<{ token: string }>();
    const { isAuthenticated } = useAuthStore();
    const { joinBubble, fetchSharedBubbles, fetchMyBubbles, myBubbles, sharedBubbles } = useBubbleStore();

    const [bubble, setBubble] = useState<Bubble | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isJoining, setIsJoining] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [membershipStatus, setMembershipStatus] = useState<'none' | 'creator' | 'member'>('none');

    useEffect(() => {
        loadBubble();
    }, [token]);

    const loadBubble = async () => {
        if (!token) {
            setError('Lien invalide');
            setIsLoading(false);
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const foundBubble = await bubbleService.fetchBubbleByShareToken(token);

            if (!foundBubble) {
                setError('Cette bulle n\'existe pas ou a été supprimée');
                setIsLoading(false);
                return;
            }

            setBubble(foundBubble);

            // Check if user is already creator or member
            const [isCreator, isMember] = await Promise.all([
                bubbleService.isCreator(foundBubble),
                bubbleService.isMember(foundBubble),
            ]);

            if (isCreator) {
                setMembershipStatus('creator');
            } else if (isMember) {
                setMembershipStatus('member');
            } else {
                setMembershipStatus('none');
            }
        } catch (err: any) {
            console.error('Error loading bubble:', err);
            setError('Impossible de charger la bulle');
        } finally {
            setIsLoading(false);
        }
    };

    const handleJoin = async () => {
        if (!bubble) return;

        if (!isAuthenticated) {
            // Redirect to login first
            Alert.alert(
                'Connexion requise',
                'Vous devez vous connecter pour rejoindre une bulle.',
                [
                    {
                        text: 'Annuler',
                        style: 'cancel',
                    },
                    {
                        text: 'Se connecter',
                        onPress: () => {
                            router.replace('/(auth)/sign-in');
                        },
                    },
                ]
            );
            return;
        }

        setIsJoining(true);

        try {
            await joinBubble(bubble.id);
            await fetchSharedBubbles();

            // Navigate to the bubble
            router.replace(`/bubble/${bubble.id}`);
        } catch (err: any) {
            console.error('Error joining bubble:', err);

            if (err.code === '23505') {
                // Duplicate key - already a member
                setMembershipStatus('member');
                Alert.alert(
                    'Déjà membre',
                    'Vous êtes déjà membre de cette bulle.',
                    [
                        {
                            text: 'OK',
                            onPress: () => router.replace(`/bubble/${bubble.id}`),
                        },
                    ]
                );
            } else {
                Alert.alert(
                    'Erreur',
                    err.message || 'Impossible de rejoindre la bulle'
                );
            }
        } finally {
            setIsJoining(false);
        }
    };

    const handleGoToBubble = () => {
        if (bubble) {
            router.replace(`/bubble/${bubble.id}`);
        }
    };

    const handleClose = () => {
        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace('/(tabs)');
        }
    };

    const coverUrl = bubble?.coverPhotoPath
        ? bubbleService.getCoverUrl(bubble.coverPhotoPath)
        : null;

    if (isLoading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={Colors.accent} />
                    <Text style={styles.loadingText}>Chargement de la bulle...</Text>
                </View>
            </SafeAreaView>
        );
    }

    if (error || !bubble) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.errorContainer}>
                    <View style={styles.errorIconContainer}>
                        <Ionicons name="sad-outline" size={60} color={Colors.error} />
                    </View>
                    <Text style={styles.errorTitle}>Oups !</Text>
                    <Text style={styles.errorMessage}>{error || 'Bulle introuvable'}</Text>
                    <TouchableOpacity style={styles.errorButton} onPress={handleClose}>
                        <Text style={styles.errorButtonText}>Retour</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <View style={styles.container}>
            {/* Background with cover or gradient */}
            <View style={styles.backgroundContainer}>
                {coverUrl ? (
                    <Image source={{ uri: coverUrl }} style={styles.backgroundImage} />
                ) : (
                    <LinearGradient
                        colors={[Colors.accent, Colors.accent + 'CC']}
                        style={styles.backgroundGradient}
                    />
                )}
                <View style={styles.backgroundOverlay} />
            </View>

            {/* Close button */}
            <SafeAreaView style={styles.closeButtonContainer}>
                <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
                    <Ionicons name="close" size={24} color={Colors.white} />
                </TouchableOpacity>
            </SafeAreaView>

            {/* Content Card */}
            <View style={styles.contentContainer}>
                <View style={[styles.card, Shadows.card]}>
                    {/* Bubble Icon */}
                    <View style={styles.bubbleIconContainer}>
                        {coverUrl ? (
                            <Image source={{ uri: coverUrl }} style={styles.bubbleIcon} />
                        ) : (
                            <LinearGradient
                                colors={[Colors.accent, Colors.accent + 'AA']}
                                style={styles.bubbleIconGradient}
                            >
                                <Ionicons name="sparkles" size={32} color={Colors.white} />
                            </LinearGradient>
                        )}
                    </View>

                    {/* Bubble Info */}
                    <Text style={styles.bubbleName}>{bubble.name}</Text>
                    {bubble.description && (
                        <Text style={styles.bubbleDescription}>{bubble.description}</Text>
                    )}

                    {/* Invitation message */}
                    <View style={styles.invitationBadge}>
                        <Ionicons name="mail-outline" size={16} color={Colors.accent} />
                        <Text style={styles.invitationText}>Vous avez été invité(e)</Text>
                    </View>

                    {/* Action buttons */}
                    {membershipStatus === 'creator' ? (
                        <View style={styles.statusContainer}>
                            <Ionicons name="star" size={20} color={Colors.warning} />
                            <Text style={styles.statusText}>Vous êtes le créateur de cette bulle</Text>
                            <TouchableOpacity style={styles.primaryButton} onPress={handleGoToBubble}>
                                <Text style={styles.primaryButtonText}>Voir la bulle</Text>
                            </TouchableOpacity>
                        </View>
                    ) : membershipStatus === 'member' ? (
                        <View style={styles.statusContainer}>
                            <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
                            <Text style={styles.statusText}>Vous êtes déjà membre</Text>
                            <TouchableOpacity style={styles.primaryButton} onPress={handleGoToBubble}>
                                <Text style={styles.primaryButtonText}>Voir la bulle</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <TouchableOpacity
                            style={[styles.primaryButton, isJoining && styles.primaryButtonDisabled]}
                            onPress={handleJoin}
                            disabled={isJoining}
                        >
                            {isJoining ? (
                                <ActivityIndicator size="small" color={Colors.white} />
                            ) : (
                                <>
                                    <Ionicons name="enter-outline" size={20} color={Colors.white} />
                                    <Text style={styles.primaryButtonText}>Rejoindre la bulle</Text>
                                </>
                            )}
                        </TouchableOpacity>
                    )}

                    {/* Cancel button */}
                    {membershipStatus === 'none' && (
                        <TouchableOpacity
                            style={styles.secondaryButton}
                            onPress={handleClose}
                            disabled={isJoining}
                        >
                            <Text style={styles.secondaryButtonText}>Non merci</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>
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
        gap: Spacing.lg,
    },
    loadingText: {
        ...Typography.body,
        color: Colors.textSecondary,
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: Spacing.xl,
    },
    errorIconContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: Colors.error + '1A',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    errorTitle: {
        ...Typography.title2,
        color: Colors.textPrimary,
        marginBottom: Spacing.sm,
    },
    errorMessage: {
        ...Typography.body,
        color: Colors.textSecondary,
        textAlign: 'center',
        marginBottom: Spacing.xl,
    },
    errorButton: {
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.xxl,
        backgroundColor: Colors.accent,
        borderRadius: BorderRadius.md,
    },
    errorButtonText: {
        ...Typography.headline,
        color: Colors.white,
    },
    backgroundContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '50%',
    },
    backgroundImage: {
        width: '100%',
        height: '100%',
    },
    backgroundGradient: {
        width: '100%',
        height: '100%',
    },
    backgroundOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.3)',
    },
    closeButtonContainer: {
        position: 'absolute',
        top: 0,
        right: 0,
        padding: Spacing.lg,
        zIndex: 10,
    },
    closeButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    contentContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: Spacing.lg,
    },
    card: {
        width: '100%',
        maxWidth: 350,
        backgroundColor: Colors.white,
        borderRadius: BorderRadius.xl,
        padding: Spacing.xl,
        alignItems: 'center',
    },
    bubbleIconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        overflow: 'hidden',
        marginBottom: Spacing.lg,
        borderWidth: 3,
        borderColor: Colors.white,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 8,
    },
    bubbleIcon: {
        width: '100%',
        height: '100%',
    },
    bubbleIconGradient: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    bubbleName: {
        ...Typography.title2,
        color: Colors.textPrimary,
        textAlign: 'center',
        marginBottom: Spacing.sm,
    },
    bubbleDescription: {
        ...Typography.body,
        color: Colors.textSecondary,
        textAlign: 'center',
        marginBottom: Spacing.lg,
    },
    invitationBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.accent + '1A',
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.lg,
        borderRadius: BorderRadius.full,
        marginBottom: Spacing.xl,
        gap: Spacing.sm,
    },
    invitationText: {
        ...Typography.footnote,
        color: Colors.accent,
        fontWeight: '600',
    },
    statusContainer: {
        alignItems: 'center',
        marginBottom: Spacing.lg,
        gap: Spacing.sm,
    },
    statusText: {
        ...Typography.footnote,
        color: Colors.textSecondary,
        textAlign: 'center',
        marginBottom: Spacing.md,
    },
    primaryButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.accent,
        paddingVertical: Spacing.lg,
        paddingHorizontal: Spacing.xxl,
        borderRadius: BorderRadius.md,
        width: '100%',
        gap: Spacing.sm,
    },
    primaryButtonDisabled: {
        opacity: 0.7,
    },
    primaryButtonText: {
        ...Typography.headline,
        color: Colors.white,
    },
    secondaryButton: {
        paddingVertical: Spacing.md,
        marginTop: Spacing.md,
    },
    secondaryButtonText: {
        ...Typography.body,
        color: Colors.textSecondary,
    },
});
