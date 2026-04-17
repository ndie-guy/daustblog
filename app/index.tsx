import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  Platform,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';

interface Post {
  id: number;
  title: string;
  body: string;
  userId: number;
}

const READING_TIMES = [2, 3, 4, 5, 3, 2, 4];

export default function BlogList() {
  const router = useRouter();
  const { theme, toggleTheme, colors } = useTheme();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Animated value for theme toggle button
  const scaleAnim = useState(new Animated.Value(1))[0];

  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('https://jsonplaceholder.typicode.com/posts');
      if (!res.ok) throw new Error('Failed to fetch posts');
      const data: Post[] = await res.json();
      setPosts(data.slice(0, 7));
    } catch (e: any) {
      setError(e.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleToggleTheme = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.85, duration: 80, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();
    toggleTheme();
  };

  const styles = makeStyles(colors);

  const renderPost = ({ item, index }: { item: Post; index: number }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/details/${item.id}`)}
      activeOpacity={0.75}
    >
      <View style={styles.cardHeader}>
        <View style={styles.postNumberBadge}>
          <Text style={styles.postNumberText}>{String(item.id).padStart(2, '0')}</Text>
        </View>
        <View style={styles.readTimeBadge}>
          <Text style={styles.readTimeText}>⏱ {READING_TIMES[index]} min read</Text>
        </View>
      </View>

      <Text style={styles.cardTitle} numberOfLines={2}>
        {item.title}
      </Text>
      <Text style={styles.cardBody} numberOfLines={3}>
        {item.body}
      </Text>

      <View style={styles.cardFooter}>
        <Text style={styles.cardFooterText}>Read more →</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.safeArea]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerLogo}>✦</Text>
          <View>
            <Text style={styles.headerTitle}>DaustBlog</Text>
            <Text style={styles.headerSubtitle}>Stories worth reading</Text>
          </View>
        </View>
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <TouchableOpacity style={styles.themeToggle} onPress={handleToggleTheme}>
            <Text style={styles.themeToggleText}>
              {theme === 'light' ? '🌙' : '☀️'}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={styles.loadingText}>Loading posts…</Text>
        </View>
      ) : error ? (
        <View style={styles.centered}>
          <Text style={styles.errorEmoji}>⚠️</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchPosts}>
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={posts}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderPost}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={styles.listHeader}>
              <Text style={styles.listHeaderTitle}>Latest Posts</Text>
              <View style={styles.listHeaderDivider} />
            </View>
          }
        />
      )}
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
      paddingHorizontal: 20,
      paddingVertical: 14,
      backgroundColor: colors.headerBg,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      ...Platform.select({
        ios: {
          shadowColor: colors.shadow,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.06,
          shadowRadius: 6,
        },
        android: { elevation: 3 },
      }),
    },
    headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    headerLogo: {
      fontSize: 28,
      color: colors.accent,
    },
    headerTitle: {
      fontSize: 22,
      fontWeight: '800',
      color: colors.text,
      letterSpacing: -0.5,
    },
    headerSubtitle: {
      fontSize: 11,
      color: colors.subtext,
      marginTop: 1,
      letterSpacing: 0.3,
    },
    themeToggle: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.surface,
      borderWidth: 1.5,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    themeToggleText: {
      fontSize: 20,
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
      marginTop: 4,
    },
    errorEmoji: {
      fontSize: 40,
    },
    errorText: {
      color: colors.text,
      fontSize: 16,
      textAlign: 'center',
      paddingHorizontal: 32,
    },
    retryButton: {
      backgroundColor: colors.accent,
      paddingHorizontal: 24,
      paddingVertical: 12,
      borderRadius: 24,
      marginTop: 8,
    },
    retryButtonText: {
      color: '#FFFFFF',
      fontWeight: '700',
      fontSize: 15,
    },
    listContent: {
      paddingHorizontal: 16,
      paddingBottom: 32,
    },
    listHeader: {
      paddingTop: 20,
      paddingBottom: 8,
    },
    listHeaderTitle: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.accent,
      textTransform: 'uppercase',
      letterSpacing: 1.5,
      marginBottom: 10,
    },
    listHeaderDivider: {
      height: 2,
      backgroundColor: colors.accent,
      width: 32,
      borderRadius: 2,
    },
    card: {
      backgroundColor: colors.cardBg,
      borderRadius: 16,
      padding: 18,
      marginTop: 14,
      borderWidth: 1,
      borderColor: colors.border,
      ...Platform.select({
        ios: {
          shadowColor: colors.shadow,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.07,
          shadowRadius: 10,
        },
        android: { elevation: 2 },
      }),
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    postNumberBadge: {
      backgroundColor: colors.accent + '18',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
    },
    postNumberText: {
      color: colors.accent,
      fontSize: 12,
      fontWeight: '800',
      letterSpacing: 0.5,
    },
    readTimeBadge: {
      backgroundColor: colors.border,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
    },
    readTimeText: {
      color: colors.subtext,
      fontSize: 11,
      fontWeight: '500',
    },
    cardTitle: {
      fontSize: 17,
      fontWeight: '700',
      color: colors.text,
      lineHeight: 24,
      marginBottom: 8,
      textTransform: 'capitalize',
    },
    cardBody: {
      fontSize: 14,
      color: colors.subtext,
      lineHeight: 21,
      marginBottom: 14,
    },
    cardFooter: {
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingTop: 12,
    },
    cardFooterText: {
      color: colors.accent,
      fontSize: 13,
      fontWeight: '700',
    },
  });
}
