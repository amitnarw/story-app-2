import { router } from 'expo-router';
import { BookOpen, Search } from 'lucide-react-native';
import { useMemo } from 'react';
import { ScrollView, View, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GuideNativeAdCard } from '@/components/ads/GuideNativeAdCard';
import { StoryCard } from '@/components/stories/StoryCard';
import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { useStories, type Story } from '@/content';
import { useI18n } from '@/i18n';
import { useLibrary } from '@/store/library';
import { useSettings } from '@/store/settings';
import { useTheme } from '@/theme/ThemeProvider';
import { haptics } from '@/lib/haptics';

export function HomeScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const adsConsented = useSettings((state) => state.adsConsented);
  const matureOn = useSettings((state) => state.mature);
  const allStories = useStories();
  const readingProgress = useLibrary((state) => state.readingProgress);
  const insets = useSafeAreaInsets();

  const stories = useMemo<Story[]>(() => {
    return matureOn ? allStories : allStories.filter((s) => !s.mature);
  }, [allStories, matureOn]);

  const inProgress = useMemo(() => {
    return stories
      .filter((story) => {
        const p = readingProgress[story.slug] ?? 0;
        return p > 0 && p < 0.98;
      })
      .slice(0, 3);
  }, [stories, readingProgress]);

  const libraryItems = useMemo(() => {
    const items: Array<{ kind: 'story'; story: Story } | { kind: 'ad'; id: string }> = [];
    stories.forEach((story, idx) => {
      items.push({ kind: 'story', story });
      if (adsConsented && (idx + 1) % 6 === 0) {
        items.push({ kind: 'ad', id: `feed-ad-${idx}` });
      }
    });
    return items;
  }, [stories, adsConsented]);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.paper }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingTop: Math.max(insets.top, 16) + 8,
        paddingBottom: 130,
        paddingHorizontal: 20,
      }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View>
          <AppText style={{ fontSize: 26, fontWeight: '600', color: colors.ink }}>
            {t('tabs.home')}
          </AppText>
          <AppText style={{ fontSize: 14, color: colors.muted, marginTop: 4 }}>
            {t('home.subtitle')}
          </AppText>
        </View>
        <Pressable
          hitSlop={12}
          onPress={() => {
            haptics.tap();
            router.push('/search');
          }}
          style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Search size={22} color={colors.ink} />
        </Pressable>
      </View>

      {inProgress.length > 0 && (
        <View style={{ marginTop: 28 }}>
          <AppText style={{ fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 12 }}>
            {t('home.continueReading')}
          </AppText>
          {inProgress.map((story) => (
            <PressableScale
              key={story.slug}
              scaleTo={0.99}
              onPress={() => {
                haptics.selection();
                router.push({ pathname: '/story/[slug]', params: { slug: story.slug } });
              }}
              style={{ marginBottom: 14 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Image
                  source={story.cardCover as any}
                  style={{ width: 64, height: 64, borderRadius: 8 }}
                  contentFit="cover"
                />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <AppText
                    numberOfLines={1}
                    style={{ fontSize: 15, fontWeight: '600', color: colors.ink, marginBottom: 4 }}>
                    {story.title}
                  </AppText>
                  <AppText style={{ fontSize: 12, color: colors.muted }}>
                    {story.minutes} min read
                  </AppText>
                </View>
              </View>
            </PressableScale>
          ))}
        </View>
      )}

      <View style={{ marginTop: 28 }}>
        <AppText style={{ fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 12 }}>
          Your library
        </AppText>

        {libraryItems.map((item, idx) => {
          if (item.kind === 'ad') {
            return <GuideNativeAdCard key={item.id} index={idx} />;
          }
          return <StoryCard key={`${item.story.slug}-${idx}`} story={item.story} index={idx} />;
        })}

        {stories.length === 0 && (
          <View style={{ paddingVertical: 32, alignItems: 'center' }}>
            <BookOpen size={32} color={colors.muted} />
            <AppText style={{ fontSize: 16, fontWeight: '600', color: colors.ink, marginTop: 12 }}>
              {t('home.emptyTitle')}
            </AppText>
            <AppText style={{ fontSize: 13, color: colors.muted, textAlign: 'center', marginTop: 6 }}>
              {t('home.emptyBody')}
            </AppText>
          </View>
        )}
      </View>
    </ScrollView>
  );
}