import { router } from 'expo-router';
import { BookOpen, Headphones, Heart, Moon, Search, Sparkles, Sun, Zap } from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import { Animated, FlatList, ScrollView, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { GuideNativeAdCard } from '@/components/ads/GuideNativeAdCard';
import { StoryCard } from '@/components/stories/StoryCard';
import { AppText } from '@/components/ui/app-text';
import { IconButton } from '@/components/ui/icon-button';
import { PressableScale } from '@/components/ui/pressable-scale';
import { useStories, type Story } from '@/content';
import { useI18n } from '@/i18n';
import type { Language } from '@/i18n/types';
import { useLibrary } from '@/store/library';
import { useSettings } from '@/store/settings';
import { useTheme } from '@/theme/ThemeProvider';
import { APP_NAME } from '@/config/branding';

const INITIAL_FIXED_COUNT = 15;
const BATCH_SIZE = 15;

function shuffle<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

type ListItem =
  | { kind: 'story'; story: Story; key: string }
  | { kind: 'native-ad'; id: string; key: string };

type FilterCategory = 'all' | 'audio' | 'quick' | 'favorites';

/**
 * Modern Book App Home Screen:
 * - Refined Library Header with one-tap language switcher & stats
 * - "Continue Reading" shelf for in-progress books
 * - Filter pills (All, Audio Stories, Quick Reads, Saved)
 * - Featured Novel Hero presentation
 * - Infinite curated feed of physical book cards with interleaved native ads
 */
export function HomeScreen() {
  const { scheme, colors, isDark } = useTheme();
  const setTheme = useSettings((state) => state.setTheme);
  const adsConsented = useSettings((state) => state.adsConsented);
  const matureOn = useSettings((state) => state.mature);
  const activeLanguage = useSettings((state) => state.language);
  const setLanguage = useSettings((state) => state.setLanguage);
  const favorites = useLibrary((state) => state.favorites);
  const readingProgress = useLibrary((state) => state.readingProgress);
  const history = useLibrary((state) => state.history);
  const { t } = useI18n();
  const allStories = useStories();

  const [activeFilter, setActiveFilter] = useState<FilterCategory>('all');
  const [scrollY] = useState(() => new Animated.Value(0));

  const topFadeOpacity = useMemo(
    () =>
      scrollY.interpolate({
        inputRange: [0, 24],
        outputRange: [0, 1],
        extrapolate: 'clamp',
      }),
    [scrollY],
  );

  const onScrollEvent = useMemo(
    () =>
      Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
        useNativeDriver: false,
      }),
    [scrollY],
  );

  // In-progress stories for "Continue Reading" shelf
  const inProgressStories = useMemo(() => {
    return allStories.filter(
      (s) => (readingProgress[s.slug] ?? 0) > 0 && (readingProgress[s.slug] ?? 0) < 0.98,
    );
  }, [allStories, readingProgress]);

  // Filtered stories based on selected category & mature toggle
  const filteredStories = useMemo<Story[]>(() => {
    let list = matureOn ? allStories : allStories.filter((s) => !s.mature);

    if (activeFilter === 'audio') {
      list = list.filter((s) => Boolean(s.audio));
    } else if (activeFilter === 'quick') {
      list = list.filter((s) => s.minutes <= 2);
    } else if (activeFilter === 'favorites') {
      list = list.filter((s) => favorites.includes(s.slug));
    }

    return list;
  }, [allStories, matureOn, activeFilter, favorites]);

  // First 15 stories in fixed order, plus initial randomized batch
  const initialItems = useMemo<ListItem[]>(() => {
    if (filteredStories.length === 0) return [];
    const items: ListItem[] = [];
    let sCount = 0;
    let uid = 0;

    const fixedStories = filteredStories.slice(0, INITIAL_FIXED_COUNT);
    fixedStories.forEach((story) => {
      uid += 1;
      sCount += 1;
      items.push({
        kind: 'story',
        story,
        key: `story-${story.slug}-${uid}`,
      });
      if (adsConsented && sCount % 4 === 0) {
        uid += 1;
        const adIdx = Math.floor(sCount / 4);
        items.push({
          kind: 'native-ad',
          id: `native-ad-${adIdx}`,
          key: `ad-${adIdx}-${uid}`,
        });
      }
    });

    const shuffled = shuffle(filteredStories);
    const initialRandom = shuffled.slice(0, BATCH_SIZE);
    initialRandom.forEach((story) => {
      uid += 1;
      sCount += 1;
      items.push({
        kind: 'story',
        story,
        key: `story-${story.slug}-${uid}`,
      });
      if (adsConsented && sCount % 4 === 0) {
        uid += 1;
        const adIdx = Math.floor(sCount / 4);
        items.push({
          kind: 'native-ad',
          id: `native-ad-${adIdx}`,
          key: `ad-${adIdx}-${uid}`,
        });
      }
    });

    return items;
  }, [filteredStories, adsConsented]);

  const [extraItems, setExtraItems] = useState<ListItem[]>([]);
  const currentFilterKey = `${matureOn}-${adsConsented}-${filteredStories.length}-${activeFilter}`;
  const [prevFilterKey, setPrevFilterKey] = useState(currentFilterKey);

  if (prevFilterKey !== currentFilterKey) {
    setPrevFilterKey(currentFilterKey);
    setExtraItems([]);
  }

  const feedItems = useMemo<ListItem[]>(
    () => [...initialItems, ...extraItems],
    [initialItems, extraItems],
  );

  const loadMore = useCallback(() => {
    if (filteredStories.length === 0) return;

    setExtraItems((prev) => {
      const nextItems = [...prev];
      const allCurrent = prev.length > 0 ? prev : initialItems;
      const shuffled = shuffle(filteredStories);

      const lastStory = allCurrent.slice().reverse().find((it) => it.kind === 'story');
      if (lastStory && shuffled[0]?.slug === lastStory.story.slug && shuffled.length > 1) {
        [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
      }

      let sCount =
        INITIAL_FIXED_COUNT +
        BATCH_SIZE +
        prev.filter((it) => it.kind === 'story').length;
      let uid = Date.now() + nextItems.length;

      const toAdd = shuffled.slice(0, BATCH_SIZE);
      toAdd.forEach((story) => {
        uid += 1;
        sCount += 1;
        nextItems.push({
          kind: 'story',
          story,
          key: `story-${story.slug}-${uid}`,
        });
        if (adsConsented && sCount % 4 === 0) {
          uid += 1;
          const adIdx = Math.floor(sCount / 4);
          nextItems.push({
            kind: 'native-ad',
            id: `native-ad-${adIdx}`,
            key: `ad-${adIdx}-${uid}`,
          });
        }
      });
      return nextItems;
    });
  }, [filteredStories, adsConsented, initialItems]);

  const languages: { key: Language; label: string }[] = [
    { key: 'hi', label: 'हिन्दी' },
    { key: 'en', label: 'EN' },
    { key: 'hinglish', label: 'Hinglish' },
  ];

  // Header with quick controls
  const header = (
    <View className="px-5 pb-2 pt-2">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <BookOpen size={24} color={colors.clay} strokeWidth={2.2} />
          <AppText variant="display" className="text-[24px] font-display-bold leading-[30px]">
            {APP_NAME}
          </AppText>
        </View>

        <View className="flex-row items-center gap-2">
          {/* Language Switcher Pill */}
          <View
            className="flex-row items-center rounded-full p-0.5 border"
            style={{
              backgroundColor: colors.surface2,
              borderColor: colors.line,
            }}>
            {languages.map((l) => {
              const active = activeLanguage === l.key;
              return (
                <PressableScale
                  key={l.key}
                  scaleTo={0.92}
                  haptic="select"
                  onPress={() => setLanguage(l.key)}
                  className="px-2 py-1 rounded-full"
                  style={active ? { backgroundColor: colors.surface } : undefined}>
                  <AppText
                    variant="caption"
                    className="text-[11px] font-sans-semibold"
                    style={{ color: active ? colors.clay : colors.muted }}>
                    {l.label}
                  </AppText>
                </PressableScale>
              );
            })}
          </View>

          <IconButton
            icon={Search}
            label={t('home.a11ySearch')}
            size={18}
            onPress={() => router.push('/search' as any)}
          />
          <IconButton
            icon={Heart}
            label={t('home.a11ySaved')}
            size={18}
            onPress={() => router.push('/favorites' as any)}
          />
          <IconButton
            icon={scheme === 'dark' ? Sun : Moon}
            label={t('home.a11yTheme')}
            size={17}
            onPress={() => setTheme(scheme === 'dark' ? 'light' : 'dark')}
          />
        </View>
      </View>

      {/* Library Eyebrow / Tagline */}
      <View className="flex-row items-center justify-between mt-1">
        <AppText variant="subtitle" tone="muted" className="text-[13px]">
          {activeLanguage === 'hi'
            ? 'कहानियों का अनूठा संग्रह · ५५ पुस्तकें'
            : activeLanguage === 'hinglish'
              ? 'Stories ki digital library · 55 Novellas'
              : 'A curated library of 55 romance novellas'}
        </AppText>
      </View>
    </View>
  );

  // Featured Hero Book
  const featuredStory = allStories[0];

  const listHeader = (
    <View className="gap-5 pb-3">
      {/* Continue Reading Shelf (if user has active reads) */}
      {inProgressStories.length > 0 && (
        <View className="mt-1">
          <View className="flex-row items-center justify-between mb-2.5">
            <View className="flex-row items-center gap-1.5">
              <Sparkles size={14} color={colors.clay} />
              <AppText variant="label" className="text-[12px] font-sans-semibold tracking-wider uppercase text-clay">
                {activeLanguage === 'hi' ? 'पढ़ना जारी रखें' : 'Continue Reading'}
              </AppText>
            </View>
            <AppText variant="caption" tone="muted">
              {inProgressStories.length} {activeLanguage === 'hi' ? 'किताबें' : 'in progress'}
            </AppText>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 14 }}>
            {inProgressStories.map((story) => {
              const pct = Math.round((readingProgress[story.slug] ?? 0) * 100);
              return (
                <PressableScale
                  key={story.slug}
                  scaleTo={0.96}
                  onPress={() =>
                    router.push({ pathname: '/story/[slug]', params: { slug: story.slug } })
                  }
                  className="rounded-xl overflow-hidden border p-2 flex-row items-center gap-3"
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.line,
                    width: 250,
                  }}>
                  <Image
                    source={story.cardCover as any}
                    style={{ width: 64, height: 44, borderRadius: 8 }}
                    contentFit="cover"
                  />
                  <View className="flex-1">
                    <AppText
                      variant="headline"
                      numberOfLines={1}
                      className="text-[13px] font-display-semibold">
                      {story.title}
                    </AppText>
                    <View className="mt-1 flex-row items-center gap-2">
                      <View
                        className="flex-1 h-1.5 rounded-full overflow-hidden"
                        style={{ backgroundColor: colors.surface2 }}>
                        <View
                          className="h-full rounded-full"
                          style={{ width: `${pct}%`, backgroundColor: colors.clay }}
                        />
                      </View>
                      <AppText variant="caption" tone="muted" className="text-[10px]">
                        {pct}%
                      </AppText>
                    </View>
                  </View>
                </PressableScale>
              );
            })}
          </ScrollView>
        </View>
      )}

      {/* Category Filter Pills */}
      <View className="flex-row items-center gap-2">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          <PressableScale
            scaleTo={0.94}
            haptic="select"
            onPress={() => setActiveFilter('all')}
            className="px-3.5 py-1.5 rounded-full border flex-row items-center gap-1.5"
            style={{
              backgroundColor: activeFilter === 'all' ? colors.clay : colors.surface,
              borderColor: activeFilter === 'all' ? colors.clay : colors.line,
            }}>
            <BookOpen size={13} color={activeFilter === 'all' ? '#FFF' : colors.muted} />
            <AppText
              variant="caption"
              className="text-[12px] font-sans-medium"
              style={{ color: activeFilter === 'all' ? '#FFF' : colors.ink }}>
              {activeLanguage === 'hi' ? 'सभी कहानियाँ' : 'All Stories'} ({allStories.length})
            </AppText>
          </PressableScale>

          <PressableScale
            scaleTo={0.94}
            haptic="select"
            onPress={() => setActiveFilter('audio')}
            className="px-3.5 py-1.5 rounded-full border flex-row items-center gap-1.5"
            style={{
              backgroundColor: activeFilter === 'audio' ? colors.clay : colors.surface,
              borderColor: activeFilter === 'audio' ? colors.clay : colors.line,
            }}>
            <Headphones size={13} color={activeFilter === 'audio' ? '#FFF' : colors.muted} />
            <AppText
              variant="caption"
              className="text-[12px] font-sans-medium"
              style={{ color: activeFilter === 'audio' ? '#FFF' : colors.ink }}>
              {activeLanguage === 'hi' ? 'ऑडियो कहानियाँ' : 'Audio Stories'}
            </AppText>
          </PressableScale>

          <PressableScale
            scaleTo={0.94}
            haptic="select"
            onPress={() => setActiveFilter('quick')}
            className="px-3.5 py-1.5 rounded-full border flex-row items-center gap-1.5"
            style={{
              backgroundColor: activeFilter === 'quick' ? colors.clay : colors.surface,
              borderColor: activeFilter === 'quick' ? colors.clay : colors.line,
            }}>
            <Zap size={13} color={activeFilter === 'quick' ? '#FFF' : colors.muted} />
            <AppText
              variant="caption"
              className="text-[12px] font-sans-medium"
              style={{ color: activeFilter === 'quick' ? '#FFF' : colors.ink }}>
              {activeLanguage === 'hi' ? 'झटपट पढ़ें' : 'Quick Reads'}
            </AppText>
          </PressableScale>

          {favorites.length > 0 && (
            <PressableScale
              scaleTo={0.94}
              haptic="select"
              onPress={() => setActiveFilter('favorites')}
              className="px-3.5 py-1.5 rounded-full border flex-row items-center gap-1.5"
              style={{
                backgroundColor: activeFilter === 'favorites' ? colors.clay : colors.surface,
                borderColor: activeFilter === 'favorites' ? colors.clay : colors.line,
              }}>
              <Heart size={13} color={activeFilter === 'favorites' ? '#FFF' : colors.muted} />
              <AppText
                variant="caption"
                className="text-[12px] font-sans-medium"
                style={{ color: activeFilter === 'favorites' ? '#FFF' : colors.ink }}>
                {activeLanguage === 'hi' ? 'पसंदीदा' : 'Favorites'} ({favorites.length})
              </AppText>
            </PressableScale>
          )}
        </ScrollView>
      </View>

      {/* Featured Book of the Day Hero Banner (shown on 'all' filter) */}
      {activeFilter === 'all' && featuredStory && (
        <PressableScale
          scaleTo={0.98}
          haptic="none"
          onPress={() =>
            router.push({ pathname: '/story/[slug]', params: { slug: featuredStory.slug } })
          }
          className="rounded-2xl overflow-hidden border"
          style={{
            backgroundColor: colors.surface,
            borderColor: colors.line,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: isDark ? 0.35 : 0.1,
            shadowRadius: 12,
            elevation: 6,
          }}>
          <View style={{ height: 190, width: '100%' }}>
            <Image
              source={featuredStory.cardCover as any}
              style={StyleSheet.absoluteFill as any}
              contentFit="cover"
            />
            {/* Book Spine crease effect */}
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: 14,
                backgroundColor: 'rgba(0, 0, 0, 0.35)',
                borderRightWidth: 1,
                borderRightColor: 'rgba(255, 255, 255, 0.15)',
              }}
            />
            {/* Dark gradient for text contrast */}
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                inset: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.3)',
              }}
            />

            <View className="absolute top-3 left-4 flex-row items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-600/90">
              <Sparkles size={11} color="#FFF" />
              <AppText variant="caption" className="text-[10.5px] font-sans-semibold text-white tracking-wider uppercase">
                {activeLanguage === 'hi' ? 'विशेष कहानी · Book of the Day' : 'Featured Novel'}
              </AppText>
            </View>

            <View className="absolute bottom-3 left-4 right-4 flex-row items-end justify-between">
              <View className="flex-1 pr-3">
                <AppText
                  variant="title"
                  numberOfLines={2}
                  className="text-white text-[19px] font-display-bold leading-tight">
                  {featuredStory.title}
                </AppText>
                <AppText variant="caption" className="text-white/80 text-[12px] mt-1">
                  ⏱ {featuredStory.minutes} min · 🎧 Audio Included
                </AppText>
              </View>

              <View
                className="px-3.5 py-2 rounded-xl flex-row items-center gap-1.5"
                style={{ backgroundColor: colors.clay }}>
                <BookOpen size={14} color="#FFF" />
                <AppText variant="caption" className="text-[12px] font-sans-semibold text-white">
                  {activeLanguage === 'hi' ? 'पढ़ें' : 'Read'}
                </AppText>
              </View>
            </View>
          </View>
        </PressableScale>
      )}

      {/* Shelf Header */}
      <View className="flex-row items-center justify-between pt-1">
        <AppText variant="headline" className="text-[17px] font-display-semibold">
          {activeFilter === 'audio'
            ? activeLanguage === 'hi' ? 'ऑडियो कहानियाँ' : 'Audio Stories'
            : activeFilter === 'quick'
              ? activeLanguage === 'hi' ? 'झटपट पढ़ें' : 'Quick Reads'
              : activeFilter === 'favorites'
                ? activeLanguage === 'hi' ? 'आपकी पसंदीदा कहानियाँ' : 'Saved Favorites'
                : activeLanguage === 'hi' ? 'सभी लोकप्रिय कहानियाँ' : 'Trending Novellas'}
        </AppText>
        <AppText variant="caption" tone="muted">
          {filteredStories.length} {activeLanguage === 'hi' ? 'कहानियाँ' : 'books'}
        </AppText>
      </View>
    </View>
  );

  const empty = (title: string, body: string) => (
    <View style={{ flex: 1, width: '100%', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 28, paddingVertical: 40 }}>
      <AppText variant="headline" style={{ textAlign: 'center' }}>
        {title}
      </AppText>
      <AppText variant="body" tone="muted" style={{ textAlign: 'center', marginTop: 8, maxWidth: 280 }}>
        {body}
      </AppText>
    </View>
  );

  const topFadeColor = scheme === 'dark' ? '#0F0D0C' : '#FBF8F3';

  return (
    <View className="flex-1">
      {header}

      <View className="flex-1 relative">
        <FlatList
          key="stories"
          data={feedItems}
          keyExtractor={(item) => item.key}
          ListHeaderComponent={listHeader}
          onScroll={onScrollEvent}
          scrollEventThrottle={16}
          onEndReached={loadMore}
          onEndReachedThreshold={0.8}
          renderItem={({ item, index }) => {
            if (item.kind === 'story') {
              return <StoryCard story={item.story} index={index} />;
            }
            return <GuideNativeAdCard index={index} />;
          }}
          contentContainerStyle={
            feedItems.length === 0
              ? {
                  flexGrow: 1,
                  justifyContent: 'center',
                  alignItems: 'center',
                  paddingHorizontal: 20,
                  paddingBottom: 220,
                }
              : { paddingHorizontal: 20, paddingTop: 6, paddingBottom: 160, gap: 26 }
          }
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={empty(t('home.emptyTitle'), t('home.emptyBody'))}
        />

        {/* Top edge fade */}
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 24,
            zIndex: 10,
            opacity: topFadeOpacity,
          }}>
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id="homeTopFade" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor={topFadeColor} stopOpacity="0.85" />
                <Stop offset="55%" stopColor={topFadeColor} stopOpacity="0.35" />
                <Stop offset="100%" stopColor={topFadeColor} stopOpacity="0" />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#homeTopFade)" />
          </Svg>
        </Animated.View>

        {/* Bottom edge fade */}
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 24,
            zIndex: 10,
          }}>
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id="homeBottomFade" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor={topFadeColor} stopOpacity="0" />
                <Stop offset="55%" stopColor={topFadeColor} stopOpacity="0.35" />
                <Stop offset="100%" stopColor={topFadeColor} stopOpacity="0.85" />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#homeBottomFade)" />
          </Svg>
        </Animated.View>
      </View>
    </View>
  );
}