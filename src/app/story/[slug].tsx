import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, View, StyleSheet, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeft, Heart, Type, Bookmark, BookmarkCheck } from 'lucide-react-native';

import { AdSlot } from '@/components/ads/AdSlot';
import { InlineNativeAdCard } from '@/components/ads/InlineNativeAdCard';
import { markStoryClosedForInterstitial } from '@/ads/adManager';
import { StoryAudioPlayer } from '@/components/stories/StoryAudioPlayer';
import { StoryBlock } from '@/components/stories/StoryBlock';
import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { useStory } from '@/content';
import { useIsFavorite, useLibrary } from '@/store/library';
import { useSettings, type ReaderFontSize } from '@/store/settings';
import { useTheme } from '@/theme/ThemeProvider';
import type { Language } from '@/i18n/types';
import { haptics } from '@/lib/haptics';

function close() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/home');
  }
}

const fontSizes: ReaderFontSize[] = ['normal', 'large', 'xlarge'];

export default function StoryScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();

  const story = useStory(slug);
  const adsConsented = useSettings((state) => state.adsConsented);
  const activeLanguage = useSettings((state) => state.language);
  const setLanguage = useSettings((state) => state.setLanguage);
  const readerFontSize = useSettings((state) => state.readerFontSize);
  const setReaderFontSize = useSettings((state) => state.setReaderFontSize);

  const scrollRef = useRef<any>(null);
  const [progressPercent, setProgressPercent] = useState(0);

  const saved = useIsFavorite(story?.slug ?? '');
  const toggleFavorite = useLibrary((state) => state.toggleFavorite);
  const setReadingProgress = useLibrary((state) => state.setReadingProgress);
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  const cycleFontSize = useCallback(() => {
    haptics.tap();
    const nextIdx = (fontSizes.indexOf(readerFontSize) + 1) % fontSizes.length;
    setReaderFontSize(fontSizes[nextIdx]);
  }, [readerFontSize, setReaderFontSize]);

  const languages: { key: Language; label: string }[] = [
    { key: 'hi', label: 'हिन्दी' },
    { key: 'en', label: 'English' },
    { key: 'hinglish', label: 'Hinglish' },
  ];

  const chapterBlockCounts = useMemo(
    () => story?.chapters.map((ch) => ch.blocks.length) ?? [],
    [story?.chapters],
  );

  const chapterOffsets = useMemo(() => {
    return chapterBlockCounts.reduce((acc, n) => {
      acc.push(acc.length ? acc[acc.length - 1] + n : 0);
      return acc;
    }, [] as number[]);
  }, [chapterBlockCounts]);

  const adAfterIndexes = useMemo(() => {
    const total = chapterBlockCounts.reduce((sum, count) => sum + count, 0);
    const set = new Set<number>();
    if (!adsConsented) return set;
    for (let i = 3; i < total; i += 4) {
      set.add(i);
    }
    return set;
  }, [chapterBlockCounts, adsConsented]);

  const onScroll = useCallback(
    (event: any) => {
      const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
      const maxScroll = Math.max(1, contentSize.height - layoutMeasurement.height);
      const ratio = Math.min(1, Math.max(0, contentOffset.y / maxScroll));
      const pct = Math.round(ratio * 100);
      setProgressPercent(pct);
      if (story) {
        setReadingProgress(story.slug, ratio);
      }
    },
    [story, setReadingProgress],
  );

  useEffect(() => {
    return () => {
      markStoryClosedForInterstitial();
    };
  }, []);

  if (!story) {
    return null;
  }

  const backLabel = activeLanguage === 'en' ? 'Back' : 'वापस';

  return (
    <View style={{ flex: 1, backgroundColor: colors.paper }}>
      {/* Top Friendly Header Bar */}
      <View
        style={{
          paddingTop: Math.max(insets.top, 10),
          paddingHorizontal: 14,
          paddingBottom: 10,
          backgroundColor: colors.surface,
          borderBottomWidth: 1,
          borderBottomColor: colors.line,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
        {/* Back Button */}
        <PressableScale
          scaleTo={0.92}
          onPress={close}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: isDark ? '#2B2623' : '#F5EFE6',
            paddingHorizontal: 10,
            paddingVertical: 6,
            borderRadius: 12,
            gap: 2,
          }}>
          <ChevronLeft size={20} color={colors.ink} />
          <AppText style={{ fontSize: 13, fontWeight: '700', color: colors.ink }}>
            {backLabel}
          </AppText>
        </PressableScale>

        {/* Clear Language Switcher */}
        <View
          style={{
            flexDirection: 'row',
            backgroundColor: isDark ? '#2B2623' : '#F5EFE6',
            borderRadius: 12,
            padding: 3,
          }}>
          {languages.map((l) => {
            const active = activeLanguage === l.key;
            return (
              <Pressable
                key={l.key}
                hitSlop={6}
                onPress={() => {
                  haptics.tap();
                  setLanguage(l.key);
                }}
                style={{
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  borderRadius: 9,
                  backgroundColor: active ? colors.accent : 'transparent',
                }}>
                <AppText
                  style={{
                    fontSize: 11,
                    fontWeight: active ? '800' : '600',
                    color: active ? '#FFFFFF' : colors.muted,
                  }}>
                  {l.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>

        {/* Font Size & Bookmark */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <PressableScale
            scaleTo={0.92}
            onPress={cycleFontSize}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: isDark ? '#2B2623' : '#F5EFE6',
              paddingHorizontal: 8,
              paddingVertical: 6,
              borderRadius: 10,
              gap: 2,
            }}>
            <Type size={13} color={colors.ink} />
            <AppText style={{ fontSize: 11, fontWeight: '800', color: colors.ink }}>
              {readerFontSize === 'xlarge' ? 'XL' : readerFontSize === 'large' ? 'L' : 'M'}
            </AppText>
          </PressableScale>

          <PressableScale
            scaleTo={0.92}
            onPress={() => {
              haptics.tap();
              toggleFavorite(story.slug);
            }}
            style={{
              padding: 6,
              borderRadius: 10,
              backgroundColor: isDark ? '#2B2623' : '#F5EFE6',
            }}>
            <Heart
              size={18}
              color={saved ? '#EF4444' : colors.ink}
              fill={saved ? '#EF4444' : 'none'}
            />
          </PressableScale>
        </View>
      </View>

      {/* Reader Story Body */}
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 20,
          paddingBottom: 110,
        }}>
        {/* Story Title in Clear Large Text */}
        <AppText
          style={{
            fontSize: 24,
            fontWeight: '900',
            color: colors.ink,
            lineHeight: 32,
            marginBottom: 8,
          }}>
          {story.title}
        </AppText>

        <AppText style={{ fontSize: 13, color: colors.muted, fontWeight: '600', marginBottom: 16 }}>
          ⏱ {story.minutes} {activeLanguage === 'en' ? 'min read' : 'मिनट'} · {progressPercent}% {activeLanguage === 'en' ? 'completed' : 'पढ़ा हुआ'}
        </AppText>

        {/* Audio Player if available */}
        {story.audio && (
          <StoryAudioPlayer
            source={story.audio.source}
            locked={false}
            onRequestUnlock={() => {}}
          />
        )}

        {/* Summary */}
        {story.summary ? (
          <View
            style={{
              backgroundColor: colors.surface2,
              borderRadius: 14,
              padding: 14,
              marginBottom: 20,
              borderLeftWidth: 4,
              borderLeftColor: colors.accent,
            }}>
            <AppText style={{ fontSize: 14, fontStyle: 'italic', color: colors.inkSoft, lineHeight: 22 }}>
              “{story.summary}”
            </AppText>
          </View>
        ) : null}

        {/* Story Content Blocks */}
        {story.chapters.map((chapter, chapterIdx) => {
          const offset = chapterOffsets[chapterIdx] ?? 0;
          return (
            <Fragment key={`chapter-${chapterIdx}`}>
              {chapter.title ? (
                <View style={{ marginTop: 20, marginBottom: 10 }}>
                  <AppText style={{ fontSize: 18, fontWeight: '800', color: colors.ink }}>
                    {chapter.title}
                  </AppText>
                </View>
              ) : null}

              {chapter.blocks.map((block, blockIdx) => {
                const globalIdx = offset + blockIdx;
                const isFirst = globalIdx === 0;
                const showAdAfter = adAfterIndexes.has(globalIdx);

                return (
                  <Fragment key={`block-${globalIdx}`}>
                    <StoryBlock
                      block={block}
                      dropCap={isFirst}
                      fontSize={readerFontSize}
                    />
                    {showAdAfter && (
                      <View style={{ marginVertical: 18 }}>
                        <InlineNativeAdCard id={`inline-ad-${globalIdx}`} />
                      </View>
                    )}
                  </Fragment>
                );
              })}
            </Fragment>
          );
        })}

        {/* Story Complete End Marker */}
        <View style={{ alignItems: 'center', marginTop: 36, marginBottom: 20 }}>
          <View
            style={{
              paddingHorizontal: 16,
              paddingVertical: 8,
              borderRadius: 12,
              backgroundColor: colors.surface2,
            }}>
            <AppText style={{ fontSize: 12, fontWeight: '800', color: colors.muted }}>
              ✦ कहानी समाप्त ✦
            </AppText>
          </View>
        </View>
      </ScrollView>

      {/* Bottom AdSlot */}
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: colors.surface,
          borderTopWidth: 1,
          borderTopColor: colors.line,
          paddingBottom: Math.max(insets.bottom, 4),
          alignItems: 'center',
          zIndex: 40,
        }}>
        <AdSlot />
      </View>
    </View>
  );
}
