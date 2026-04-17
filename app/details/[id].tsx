import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  Platform,
  Share,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';

interface Post {
  id: number;
  title: string;
  body: string;
  userId: number;
}

interface Comment {
  id: number;
  name: string;
  email: string;
  body: string;
}

export default function BlogDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useTheme();

  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const [postRes, commentsRes] = await Promise.all([
          fetch(`https://jsonplaceholder.typicode.com/posts/${id}`),
          fetch(`https://jsonplaceholder.typicode.com/posts/${id}/comments`),
        ]);
        if (!postRes.ok) throw new Error('Post not found');
        const postData: Post = await postRes.json();
        const commentsData: Comment[] = await commentsRes.json();
        setPost(postData);
        setComments(commentsData.slice(0, 3));
      } catch (e: any) {
        setError(e.message || 'Something went wrong');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchData();
  }, [id]);

  const handleShare = async () => {
    if (!post) return;
    try {
      await Share.share({
        message: `Check out this post: ${post.title}\n\nOpen in DaustBlog: daustblog://details/${post.id}`,
        title: post.title,
      });
    } catch {}
  };

  const styles = makeStyles(colors);

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backBtnText}>←</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={styles.loadingText}>Loading post…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !post) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backBtnText}>←</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.centered}>
          <Text style={styles.errorEmoji}>😕</Text>
          <Text style={styles.errorText}>{error || 'Post not found'}</Text>
          <TouchableOpacity style={styles.backButtonLarge} onPress={() => router.back()}>
            <Text style={styles.backButtonLargeText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Post #{post.id}</Text>
        <TouchableOpacity style={styles.shareBtn} onPress={handleShare}>
          <Text style={styles.shareBtnText}>↑</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Meta */}
        <View style={styles.metaRow}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>POST #{String(post.id).padStart(2, '0')}</Text>
          </View>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>AUTHOR #{post.userId}</Text>
          </View>
        </View>

        {/* Title */}
        <Text style={styles.title}>{post.title}</Text>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Body */}
        <Text style={styles.body}>{post.body}</Text>

        {/* Extended content (padded out) */}
        <Text style={styles.body}>
          {'\n'}This article explores the nuances behind the topic in depth, offering readers
          a comprehensive look at the subject matter. The insights shared here are meant to
          provoke thoughtful discussion and inspire further exploration.
          {'\n\n'}Whether you're new to the topic or an experienced reader, this post aims
          to deliver value through clear, engaging prose. Stay curious and keep exploring!
        </Text>

        {/* Deep link info */}
        <View style={styles.deepLinkCard}>
          <Text style={styles.deepLinkLabel}>🔗 Deep Link</Text>
          <Text style={styles.deepLinkUrl}>daustblog://details/{post.id}</Text>
          <Text style={styles.deepLinkHint}>Share this link to open directly in the app</Text>
        </View>

        {/* Comments */}
        {comments.length > 0 && (
          <View style={styles.commentsSection}>
            <Text style={styles.commentsSectionTitle}>💬 Comments ({comments.length})</Text>
            {comments.map((comment) => (
              <View key={comment.id} style={styles.commentCard}>
                <View style={styles.commentHeader}>
                  <View style={styles.commentAvatar}>
                    <Text style={styles.commentAvatarText}>
                      {comment.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.commentName} numberOfLines={1}>
                      {comment.name}
                    </Text>
                    <Text style={styles.commentEmail} numberOfLines={1}>
                      {comment.email}
                    </Text>
                  </View>
                </View>
                <Text style={styles.commentBody}>{comment.body}</Text>
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function makeStyles(colors: ReturnType<typeof import('@/hooks/useTheme').useTheme>['colors']) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 12,
      backgroundColor: colors.headerBg,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      ...Platform.select({
        ios: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.06,
          shadowRadius: 6,
        },
        android: { elevation: 3 },
      }),
    },
    backBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1.5,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    backBtnText: {
      fontSize: 20,
      color: colors.text,
      fontWeight: '700',
    },
    headerTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
    },
    shareBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
    shareBtnText: {
      fontSize: 18,
      color: '#FFFFFF',
      fontWeight: '700',
    },
    centered: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
    },
    loadingText: {
      color: colors.subtext,
      fontSize: 14,
      marginTop: 8,
    },
    errorEmoji: { fontSize: 48 },
    errorText: {
      color: colors.text,
      fontSize: 16,
      textAlign: 'center',
      paddingHorizontal: 32,
    },
    backButtonLarge: {
      backgroundColor: colors.accent,
      paddingHorizontal: 28,
      paddingVertical: 13,
      borderRadius: 24,
      marginTop: 8,
    },
    backButtonLargeText: {
      color: '#FFFFFF',
      fontWeight: '700',
      fontSize: 15,
    },
    scrollView: { flex: 1 },
    scrollContent: { padding: 20 },
    metaRow: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 16,
    },
    badge: {
      backgroundColor: colors.accent + '18',
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 10,
    },
    badgeText: {
      color: colors.accent,
      fontSize: 11,
      fontWeight: '800',
      letterSpacing: 0.8,
    },
    title: {
      fontSize: 26,
      fontWeight: '800',
      color: colors.text,
      lineHeight: 36,
      textTransform: 'capitalize',
      marginBottom: 18,
    },
    divider: {
      height: 3,
      backgroundColor: colors.accent,
      width: 48,
      borderRadius: 3,
      marginBottom: 20,
    },
    body: {
      fontSize: 16,
      color: colors.text,
      lineHeight: 27,
      letterSpacing: 0.1,
    },
    deepLinkCard: {
      backgroundColor: colors.accent + '12',
      borderWidth: 1.5,
      borderColor: colors.accent + '40',
      borderRadius: 14,
      padding: 16,
      marginTop: 28,
      marginBottom: 8,
    },
    deepLinkLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.accent,
      textTransform: 'uppercase',
      letterSpacing: 1,
      marginBottom: 6,
    },
    deepLinkUrl: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.text,
      fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
      marginBottom: 4,
    },
    deepLinkHint: {
      fontSize: 12,
      color: colors.subtext,
    },
    commentsSection: {
      marginTop: 28,
    },
    commentsSectionTitle: {
      fontSize: 17,
      fontWeight: '800',
      color: colors.text,
      marginBottom: 14,
    },
    commentCard: {
      backgroundColor: colors.cardBg,
      borderRadius: 14,
      padding: 14,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    commentHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginBottom: 10,
    },
    commentAvatar: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
    commentAvatarText: {
      color: '#FFFFFF',
      fontSize: 15,
      fontWeight: '800',
    },
    commentName: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.text,
    },
    commentEmail: {
      fontSize: 11,
      color: colors.subtext,
      marginTop: 1,
    },
    commentBody: {
      fontSize: 13,
      color: colors.subtext,
      lineHeight: 19,
    },
  });
}
