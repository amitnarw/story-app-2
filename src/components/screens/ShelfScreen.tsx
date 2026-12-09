import { useMemo } from 'react';
import { View, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { Heart, Play } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStories } from '@/content';
import { useLibrary } from '@/store/library';
import { useTheme } from '@/theme/ThemeProvider';
import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { useI18n } from '@/i18n';
import { haptics } from '@/lib/haptics';

export function ShelfScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const allStories = useStories();
  const insets = useSafeAreaInsets();

  const favorites = useLibrary((state) => state.favorites);
  const readingProgress = useLibrary((state) => state.readingProgress);

  const inProgress = useMemo(() => {
    return allStories
      .map((s) => ({ story: s, progress: readingProgress[s.slug] ?? 0 }))
      .filter((item) => item.progress > 0 && item.progress < 0.98);
  }, [allStories, readingProgress]);

  const savedStories = useMemo(() => {
    return allStories.filter((s) => favorites.includes(s.slug));
  }, [allStories, favorites]);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.paper }}
      contentContainerStyle={{
        paddingTop: Math.max(insets.top, 16) + 8,
        paddingBottom: 130,
        paddingHorizontal: 20,
      }}
      showsVerticalScrollIndicator={false}>
      <AppText style={{ fontSize: 26, fontWeight: '600', color: colors.ink }}>
        {t('saved.title')}
      </AppText>
      <AppText style={{ fontSize: 14, color: colors.muted, marginTop: 4 }}>
        {t('saved.subtitle')}
      </AppText>

      {inProgress.length > 0 && (
        <View style={{ marginTop: 28, marginBottom: 28 }}>
          <AppText style={{ fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 12 }}>
            {t('home.continueReading')}
          </AppText>

          {inProgress.map(({ story, progress }) => {
            const pct = Math.round(progress * 100);
            return (
              <PressableScale
                key={story.slug}
                scaleTo={0.98}
                onPress={() => {
                  haptics.selection();
                  router.push({ pathname: '/story/[slug]', params: { slug: story.slug } });
                }}
                style={{ marginBottom: 10 }}>
                <View
                  style={{
                    borderRadius: 18,
                    backgroundColor: colors.surface2,
                    padding: 12,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                  }}>
                  <Image
                    source={story.cardCover as any}
                    style={{ width: 64, height: 64, borderRadius: 14 }}
                    contentFit="cover"
                  />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <AppText
                      numberOfLines={1}
                      style={{ fontSize: 15, fontWeight: '600', color: colors.ink, marginBottom: 5 }}>
                      {story.title}
                    </AppText>
                    <View
                      style={{
                        height: 3,
                        borderRadius: 2,
                        backgroundColor: colors.surface3,
                        overflow: 'hidden',
                      }}>
                      <View style={{ height: '100%', width: `${pct}%`, backgroundColor: colors.accent }} />
                    </View>
                    <AppText style={{ fontSize: 11, color: colors.muted, marginTop: 4 }}>
                      {pct}% read
                    </AppText>
                  </View>
                  <View
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 18,
                      backgroundColor: colors.surface,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                    <Play size={15} color={colors.accent} fill={colors.accent} />
                  </View>
                </View>
              </PressableScale>
            );
          })}
        </View>
      )}

      <View>
        <AppText style={{ fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 12 }}>
          {t('tabs.saved')} ({savedStories.length})
        </AppText>

        {savedStories.length === 0 ? (
          <View
            style={{
              borderRadius: 18,
              backgroundColor: colors.surface2,
              padding: 28,
              alignItems: 'center',
            }}>
            <View
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                backgroundColor: colors.mango,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <Heart size={22} color={colors.accent} />
            </View>
            <AppText style={{ fontSize: 16, fontWeight: '600', color: colors.ink, marginTop: 14 }}>
              {t('saved.emptyTitle')}
            </AppText>
            <AppText
              style={{ fontSize: 13, color: colors.muted, textAlign: 'center', marginTop: 6, lineHeight: 20 }}>
              {t('saved.emptyBody')}
            </AppText>
          </View>
        ) : (
          savedStories.map((story) => (
            <PressableScale
              key={story.slug}
              scaleTo={0.98}
              onPress={() => {
                haptics.selection();
                router.push({ pathname: '/story/[slug]', params: { slug: story.slug } });
              }}
              style={{ marginBottom: 10 }}>
              <View
                style={{
                  borderRadius: 18,
                  backgroundColor: colors.surface,
                  padding: 12,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                }}>
                <Image
                  source={story.cardCover as any}
                  style={{ width: 72, height: 72, borderRadius: 14 }}
                  contentFit="cover"
                />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <AppText
                    numberOfLines={1}
                    style={{ fontSize: 15, fontWeight: '600', color: colors.ink, marginBottom: 3 }}>
                    {story.title}
                  </AppText>
                  <AppText numberOfLines={1} style={{ fontSize: 12, color: colors.muted, marginBottom: 3 }}>
                    {story.summary}
                  </AppText>
                  <AppText style={{ fontSize: 11, color: colors.muted }}>
                    {story.minutes} min {story.audio ? '· Audio' : ''}
                  </AppText>
                </View>
              </View>
            </PressableScale>
          ))
        )}
      </View>
    </ScrollView>
  );
}