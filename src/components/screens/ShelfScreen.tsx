import { useMemo } from 'react';
import { FlatList, View, StyleSheet, Pressable, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { Bookmark, BookmarkCheck, BookOpen, Clock, Sparkles, Trash2, ArrowRight } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStories, type Story } from '@/content';
import { useLibrary } from '@/store/library';
import { useTheme } from '@/theme/ThemeProvider';
import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { haptics } from '@/lib/haptics';

export function ShelfScreen() {
  const { colors, isDark } = useTheme();
  const allStories = useStories();
  const insets = useSafeAreaInsets();

  const favorites = useLibrary((state) => state.favorites);
  const readingProgress = useLibrary((state) => state.readingProgress);
  const toggleFavorite = useLibrary((state) => state.toggleFavorite);

  // In-progress stories
  const inProgress = useMemo(() => {
    return allStories
      .map((s) => ({ story: s, progress: readingProgress[s.slug] ?? 0 }))
      .filter((item) => item.progress > 0 && item.progress < 0.98);
  }, [allStories, readingProgress]);

  // Saved favorite stories
  const savedStories = useMemo(() => {
    return allStories.filter((s) => favorites.includes(s.slug));
  }, [allStories, favorites]);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.paper }}
      contentContainerStyle={{
        paddingTop: Math.max(insets.top, 16),
        paddingBottom: 130,
        paddingHorizontal: 20,
      }}
      showsVerticalScrollIndicator={false}>
      {/* Shelf Header */}
      <View style={{ marginBottom: 20 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: 'rgba(244, 63, 94, 0.18)',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <BookmarkCheck size={18} color="#F43F5E" />
          </View>
          <AppText
            style={{
              fontSize: 12,
              fontWeight: '800',
              color: '#F43F5E',
              textTransform: 'uppercase',
              letterSpacing: 1,
            }}>
            My Collection
          </AppText>
        </View>

        <AppText style={{ fontSize: 26, fontWeight: '800', color: colors.ink, letterSpacing: -0.5 }}>
          Personal Shelf
        </AppText>

        {/* Quick Stats Pill */}
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
          <View
            style={{
              flex: 1,
              borderRadius: 16,
              backgroundColor: isDark ? '#11141E' : '#FFFFFF',
              borderWidth: 1,
              borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
              padding: 14,
            }}>
            <AppText style={{ fontSize: 24, fontWeight: '800', color: isDark ? '#A5B4FC' : '#4F46E5' }}>
              {inProgress.length}
            </AppText>
            <AppText style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>In Progress</AppText>
          </View>

          <View
            style={{
              flex: 1,
              borderRadius: 16,
              backgroundColor: isDark ? '#11141E' : '#FFFFFF',
              borderWidth: 1,
              borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
              padding: 14,
            }}>
            <AppText style={{ fontSize: 24, fontWeight: '800', color: '#F43F5E' }}>
              {savedStories.length}
            </AppText>
            <AppText style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>Saved Books</AppText>
          </View>
        </View>
      </View>

      {/* Continue Reading Section */}
      {inProgress.length > 0 && (
        <View style={{ marginBottom: 28 }}>
          <AppText
            style={{
              fontSize: 17,
              fontWeight: '700',
              color: colors.ink,
              marginBottom: 12,
            }}>
            Continue Reading
          </AppText>

          {inProgress.map(({ story, progress }) => {
            const pct = Math.round(progress * 100);
            return (
              <PressableScale
                key={story.slug}
                scaleTo={0.97}
                onPress={() => {
                  haptics.selection();
                  router.push({ pathname: '/story/[slug]', params: { slug: story.slug } });
                }}
                className="mb-3.5">
                <View
                  style={{
                    borderRadius: 18,
                    backgroundColor: isDark ? '#11141E' : '#FFFFFF',
                    borderWidth: 1,
                    borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
                    padding: 12,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                  }}>
                  <Image
                    source={story.cardCover as any}
                    style={{ width: 68, height: 68, borderRadius: 12 }}
                    contentFit="cover"
                  />
                  <View style={{ flex: 1 }}>
                    <AppText
                      numberOfLines={1}
                      style={{ fontSize: 14, fontWeight: '700', color: colors.ink, marginBottom: 4 }}>
                      {story.title}
                    </AppText>
                    {/* Progress Bar */}
                    <View
                      style={{
                        height: 5,
                        borderRadius: 3,
                        backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)',
                        overflow: 'hidden',
                        marginBottom: 6,
                      }}>
                      <View
                        style={{
                          height: '100%',
                          width: `${pct}%`,
                          backgroundColor: '#6366F1',
                          borderRadius: 3,
                        }}
                      />
                    </View>
                    <AppText style={{ fontSize: 11, color: colors.muted }}>
                      {pct}% read · Tap to resume
                    </AppText>
                  </View>
                  <ArrowRight size={18} color={colors.muted} />
                </View>
              </PressableScale>
            );
          })}
        </View>
      )}

      {/* Bookmarks Section */}
      <View>
        <AppText
          style={{
            fontSize: 17,
            fontWeight: '700',
            color: colors.ink,
            marginBottom: 12,
          }}>
          Saved Stories ({savedStories.length})
        </AppText>

        {savedStories.length === 0 ? (
          <View
            style={{
              borderRadius: 20,
              backgroundColor: isDark ? '#11141E' : '#FFFFFF',
              borderWidth: 1,
              borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
              padding: 32,
              alignItems: 'center',
            }}>
            <Bookmark size={36} color={colors.muted} />
            <AppText style={{ fontSize: 16, fontWeight: '700', color: colors.ink, marginTop: 12 }}>
              No Saved Books Yet
            </AppText>
            <AppText
              style={{
                fontSize: 13,
                color: colors.muted,
                textAlign: 'center',
                marginTop: 4,
                lineHeight: 18,
              }}>
              Tap the bookmark icon on any story to keep it here for offline reading.
            </AppText>
          </View>
        ) : (
          savedStories.map((story) => (
            <PressableScale
              key={story.slug}
              scaleTo={0.97}
              onPress={() => {
                haptics.selection();
                router.push({ pathname: '/story/[slug]', params: { slug: story.slug } });
              }}
              className="mb-3.5">
              <View
                style={{
                  borderRadius: 18,
                  backgroundColor: isDark ? '#11141E' : '#FFFFFF',
                  borderWidth: 1,
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
                  padding: 12,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                }}>
                <Image
                  source={story.cardCover as any}
                  style={{ width: 68, height: 68, borderRadius: 12 }}
                  contentFit="cover"
                />
                <View style={{ flex: 1 }}>
                  <AppText
                    numberOfLines={1}
                    style={{ fontSize: 14, fontWeight: '700', color: colors.ink, marginBottom: 2 }}>
                    {story.title}
                  </AppText>
                  <AppText numberOfLines={1} style={{ fontSize: 12, color: colors.inkSoft, marginBottom: 4 }}>
                    {story.preview}
                  </AppText>
                  <AppText style={{ fontSize: 11, color: colors.muted }}>
                    ⏱ {story.minutes} min read {story.audio ? '· 🎧 Audio' : ''}
                  </AppText>
                </View>
                <Pressable
                  hitSlop={10}
                  onPress={() => {
                    haptics.selection();
                    toggleFavorite(story.slug);
                  }}>
                  <BookmarkCheck size={20} color="#F43F5E" />
                </Pressable>
              </View>
            </PressableScale>
          ))
        )}
      </View>
    </ScrollView>
  );
}
