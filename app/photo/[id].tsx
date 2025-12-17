import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Dimensions,
  Modal,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { Photo, Comment, Reaction, REACTION_EMOJIS } from '../../src/types';
import { photoService } from '../../src/services/photoService';
import { reactionService } from '../../src/services/reactionService';
import { commentService } from '../../src/services/commentService';
import { Colors, Typography, Spacing, BorderRadius } from '../../src/utils/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function PhotoDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [photo, setPhoto] = useState<Photo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showReactions, setShowReactions] = useState(false);

  // Reactions state
  const [reactions, setReactions] = useState<Reaction[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [userName, setUserName] = useState('');
  const [isLoadingComments, setIsLoadingComments] = useState(true);

  useEffect(() => {
    if (id) {
      loadPhoto();
      loadReactions();
      loadComments();
      loadUserName();
    }
  }, [id]);

  const loadPhoto = async () => {
    try {
      const fetchedPhoto = await photoService.fetchPhoto(id!);
      setPhoto(fetchedPhoto);
    } catch (error) {
      console.error('Error loading photo:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadReactions = async () => {
    try {
      const fetchedReactions = await reactionService.fetchReactions(id!);
      setReactions(fetchedReactions);
    } catch (error) {
      console.error('Error loading reactions:', error);
    }
  };

  const loadComments = async () => {
    setIsLoadingComments(true);
    try {
      const fetchedComments = await commentService.fetchComments(id!);
      setComments(fetchedComments);
    } catch (error) {
      console.error('Error loading comments:', error);
    } finally {
      setIsLoadingComments(false);
    }
  };

  const loadUserName = async () => {
    try {
      const name = await AsyncStorage.getItem('com.bulle.userName');
      if (name) setUserName(name);
    } catch (error) {
      console.error('Error loading user name:', error);
    }
  };

  const handleAddReaction = async (emoji: string) => {
    try {
      await reactionService.toggleReaction(id!, emoji, userName || undefined);
      await loadReactions();
      setShowReactions(false);
    } catch (error) {
      console.error('Error adding reaction:', error);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    try {
      await commentService.addComment(
        id!,
        userName || 'Anonyme',
        newComment.trim()
      );
      setNewComment('');
      await loadComments();
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  if (isLoading || !photo) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.accent} />
        </View>
      </SafeAreaView>
    );
  }

  const photoUrl = photoService.getPhotoUrl(photo.storagePath);
  const reactionCounts = reactionService.groupReactions(reactions);

  const getAuthorInitials = (name: string) => {
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <View style={styles.container}>
      {/* Photo View */}
      <View style={styles.photoContainer}>
        <Image
          source={{ uri: photoUrl }}
          style={styles.photo}
          resizeMode="contain"
        />

        {/* Header */}
        <SafeAreaView style={styles.header}>
          <TouchableOpacity style={styles.headerButton} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={24} color={Colors.white} />
          </TouchableOpacity>
        </SafeAreaView>

        {/* Bottom button */}
        <View style={styles.bottomContainer}>
          <TouchableOpacity
            style={styles.reactionsButton}
            onPress={() => setShowReactions(true)}
          >
            <Ionicons name="happy-outline" size={18} color="rgba(255,255,255,0.7)" />
            <Text style={styles.reactionsButtonText}>Afficher les réactions</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Reactions Modal */}
      <Modal
        visible={showReactions}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowReactions(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.modalContent}
          >
            {/* Reactions Section */}
            <View style={styles.modalSection}>
              <Text style={styles.modalTitle}>Ajouter une réaction</Text>
              <View style={styles.emojisRow}>
                {REACTION_EMOJIS.map((emoji) => (
                  <TouchableOpacity
                    key={emoji}
                    style={styles.emojiButton}
                    onPress={() => handleAddReaction(emoji)}
                  >
                    <Text style={styles.emoji}>{emoji}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.divider} />

            {/* Comments Section */}
            <View style={styles.commentsSection}>
              <Text style={styles.modalTitle}>Commentaires</Text>

              {isLoadingComments ? (
                <View style={styles.commentsLoading}>
                  <ActivityIndicator size="small" color={Colors.accent} />
                </View>
              ) : comments.length === 0 ? (
                <View style={styles.noComments}>
                  <Text style={styles.noCommentsText}>
                    Aucun commentaire pour le moment
                  </Text>
                </View>
              ) : (
                <FlatList
                  data={comments}
                  keyExtractor={(item) => item.id}
                  style={styles.commentsList}
                  renderItem={({ item }) => (
                    <View style={styles.commentRow}>
                      <View style={styles.commentAvatar}>
                        <Text style={styles.commentAvatarText}>
                          {getAuthorInitials(item.authorName)}
                        </Text>
                      </View>
                      <View style={styles.commentContent}>
                        <View style={styles.commentHeader}>
                          <Text style={styles.commentAuthor}>{item.authorName}</Text>
                          <Text style={styles.commentTime}>
                            {formatDistanceToNow(item.createdAt, {
                              addSuffix: false,
                              locale: fr,
                            })}
                          </Text>
                        </View>
                        <Text style={styles.commentText}>{item.content}</Text>
                      </View>
                    </View>
                  )}
                />
              )}
            </View>

            <View style={styles.divider} />

            {/* Comment Input */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Écrire un commentaire..."
                placeholderTextColor={Colors.textTertiary}
                value={newComment}
                onChangeText={setNewComment}
                multiline
              />
              <TouchableOpacity
                style={[
                  styles.sendCommentButton,
                  !newComment.trim() && styles.sendCommentButtonDisabled,
                ]}
                onPress={handleAddComment}
                disabled={!newComment.trim()}
              >
                <Ionicons
                  name="arrow-up-circle"
                  size={32}
                  color={newComment.trim() ? Colors.accent : Colors.textTertiary}
                />
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.black,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  photo: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT * 0.7,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.lg,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomContainer: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  reactionsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.full,
    gap: Spacing.sm,
  },
  reactionsButtonText: {
    ...Typography.footnote,
    color: 'rgba(255,255,255,0.7)',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalContent: {
    flex: 1,
  },
  modalSection: {
    padding: Spacing.lg,
    alignItems: 'center',
  },
  modalTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  emojisRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.lg,
  },
  emojiButton: {
    padding: Spacing.sm,
  },
  emoji: {
    fontSize: 40,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.cardBackground,
    marginHorizontal: Spacing.lg,
  },
  commentsSection: {
    flex: 1,
    padding: Spacing.lg,
  },
  commentsLoading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noComments: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noCommentsText: {
    ...Typography.body,
    color: Colors.textSecondary,
  },
  commentsList: {
    flex: 1,
  },
  commentRow: {
    flexDirection: 'row',
    marginBottom: Spacing.lg,
    gap: Spacing.md,
  },
  commentAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.accent + '33',
    justifyContent: 'center',
    alignItems: 'center',
  },
  commentAvatarText: {
    ...Typography.callout,
    color: Colors.accent,
    fontWeight: '600',
  },
  commentContent: {
    flex: 1,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  commentAuthor: {
    ...Typography.callout,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  commentTime: {
    ...Typography.caption,
    color: Colors.textTertiary,
  },
  commentText: {
    ...Typography.body,
    color: Colors.textPrimary,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: Spacing.lg,
    gap: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.cardBackground,
  },
  input: {
    flex: 1,
    ...Typography.body,
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    maxHeight: 100,
    color: Colors.textPrimary,
  },
  sendCommentButton: {
    padding: Spacing.xs,
  },
  sendCommentButtonDisabled: {
    opacity: 0.5,
  },
});
