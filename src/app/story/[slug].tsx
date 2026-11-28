import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowUp, BookOpen, ChevronLeft, Heart, Type } from 'lucide-react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

import { AdSlot } from '@/components/ads/AdSlot';
import { InlineNativeAdCard } from '@/components/ads/InlineNativeAdCard';
import { markStoryClosedForInterstitial, showRewarded } from '@/ads/adManager';
import { StoryAudioPlayer } from '@/components/stories/StoryAudioPlayer';
import { StoryBlock } from '@/components/stories/StoryBlock';
import { ConfirmSheet } from '@/components/ui/confirm-sheet';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Appear } from '@/components/ui/reveal';
import { Screen } from '@/components/ui/screen';
import { useStory } from '@/content';
import { useIsFavorite, useLibrary } from '@/store/library';
import { useSettings, type ReaderFontSize } from '@/store/settings';
import { layout } from '@/theme/scale';
import { useTheme } from '@/theme/ThemeProvider';
import { useI18n } from '@/i18n';
import type { Language } from '@/i18n/types';
import { useImageSize } from '@/lib/use-image-size';
import { useNow } from '@/lib/use-now';

function close() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/home');
  }
}

function NotFound() {
  const { t } = useI18n();
  return (
    <Screen edges={['top', 'bottom']} padded>
      <View className="pt-2">
        <IconButton icon={ChevronLeft} label={t('common.back')} onPress={close} />
      </View>
      <View className="flex-1 items-center justify-center pb-20">
        <AppText variant="title" font="display-italic" className="text-center">
          {t('story.notFoundTitle')}
        </AppText>
        <AppText variant="body" className="mt-3 max-w-[300px] text-center">
          {t('story.notFoundBody')}
        </AppText>
        <Button label={t('story.backToStories')} variant="secondary" onPress={close} className="mt-6" />
      </View>
    </Screen>
  );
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

  const audioUnlockedUntil = useSettings(
    (state) => state.audioUnlockedUntil[story?.slug ?? ''],
  );
  const unlockAudio = useSettings((state) => state.unlockAudio);
  const now = useNow(30_000);
  const [unlockVisible, setUnlockVisible] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const { t } = useI18n();

  const scrollRef = useRef<any>(null);
  const scrollY = useSharedValue(0);
  const progress = useSharedValue(0);
  const [progressState, setProgressState] = useState(0);

  const saved = useIsFavorite(story?.slug ?? '');
  const toggleFavorite = useLibrary((state) => state.toggleFavorite);
  const setReadingProgress = useLibrary((state) => state.setReadingProgress);
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  const cycleFontSize = useCallback(() => {
    const nextIdx = (fontSizes.indexOf(readerFontSize) + 1) % fontSizes.length;
    setReaderFontSize(fontSizes[nextIdx]);
  }, [readerFontSize, setReaderFontSize]);

  const languages: { key: Language; label: string }[] = [
    { key: 'hi', label: 'हिन्दी' },
    { key: 'en', label: 'EN' },
    { key: 'hinglish', label: 'Hinglish' },
  ];

  // Running global block index across all chapters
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
    if (total < 2) return new Set<number>();
    const slots = Math.min(2, total - 1);
    return new Set(
      Array.from({ length: slots }, (_, slot) =>
        Math.floor(((slot + 1) * total) / (slots + 1)),
      ),
    );
  }, [chapterBlockCounts]);

  const onScroll = useCallback(
    (event: any) => {
      if (!story) return;
      const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
      scrollY.value = contentOffset.y;
      const scrollable = Math.max(contentSize.height - layoutMeasurement.height, 1);
      const curProgress = Math.min(1, Math.max(0, contentOffset.y / scrollable));
      progress.value = curProgress;
      setProgressState(curProgress);
    },
    [story],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    progress.value = 0;
    // eslint-disable-next-line react-hooks/immutability
    scrollY.value = 0;
    setProgressState(0);
  }, [story?.slug]);

  const lastSaveTime = useRef(0);
  useEffect(() => {
    if (!story) return;
    if (story.slug && progress.value > 0) {
      const now = Date.now();
      if (now - lastSaveTime.current > 1000) {
        lastSaveTime.current = now;
        setReadingProgress(story.slug, progress.value);
      }
    }
  }, [story, progress.value, setReadingProgress]);

  useEffect(() => () => markStoryClosedForInterstitial(), []);

  const scrollToTop = () => {
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const audioLocked = !audioUnlockedUntil || audioUnlockedUntil <= now;

  const requestAudioUnlock = () => {
    setUnlockError(null);
    setUnlockVisible(true);
  };

  const cancelAudioUnlock = () => {
    setUnlockVisible(false);
    setUnlockError(null);
  };

  const confirmAudioUnlock = async () => {
    if (!story || unlocking) return;
    setUnlocking(true);
    setUnlockError(null);
    const outcome = await showRewarded();
    setUnlocking(false);
    if (outcome?.kind === 'earned') {
      unlockAudio(story.slug, 7);
      setUnlockVisible(false);
      return;
    }
    if (outcome?.kind === 'user-closed') {
      setUnlockVisible(false);
      return;
    }
    setUnlockError(t('audio.unlockFailed'));
  };

  const animatedProgressStyle = useAnimatedStyle(
    () => ({
      width: `${progress.value * 100}%`,
    }),
    [progress],
  );

  if (!story) {
    return <NotFound />;
  }

  const progressPercent = Math.round(progressState * 100);
  const estMinsLeft = Math.max(1, Math.ceil(story.minutes * (1 - progressState)));

  return (
    <>
      <Screen
        edges={['top', 'bottom']}
        gradient
        style={{ width: '100%', maxWidth: layout.maxWidth, alignSelf: 'center' }}>
        {/* Sticky Top Header with Ambient Progress Line & Controls */}
        <View
          className="relative overflow-hidden"
          style={{
            marginTop: -insets.top,
            paddingTop: insets.top,
            backgroundColor: colors.paper,
            borderBottomWidth: 1,
            borderBottomColor: colors.line,
          }}>
          {/* Top Progress Bar */}
          <Animated.View
            pointerEvents="none"
            style={[
              {
                position: 'absolute',
                left: 0,
                bottom: 0,
                height: 2.5,
                backgroundColor: colors.clay,
                zIndex: 20,
              },
              animatedProgressStyle,
            ]}
          />

          <View className="px-4 py-2 flex-row items-center justify-between">
            {/* Back Button */}
            <IconButton icon={ChevronLeft} label={t('common.back')} onPress={close} />

            {/* In-reader Language Switcher */}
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
                    className="px-2 py-0.5 rounded-full"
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

            {/* Actions: Font Size Cycle & Bookmark */}
            <View className="flex-row items-center gap-1">
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel="Adjust font size"
                scaleTo={0.9}
                haptic="select"
                onPress={cycleFontSize}
                className="h-9 px-2.5 rounded-xl border flex-row items-center gap-1"
                style={{ backgroundColor: colors.surface2, borderColor: colors.line }}>
                <Type size={13} color={colors.ink} />
                <AppText variant="caption" className="text-[11px] font-sans-semibold uppercase">
                  {readerFontSize === 'xlarge' ? 'XL' : readerFontSize === 'large' ? 'L' : 'M'}
                </AppText>
              </PressableScale>

              <IconButton
                icon={Heart}
                label={saved ? t('story.removeSaved') : t('story.saveStory')}
                selected={saved}
                onPress={() => toggleFavorite(story.slug)}
              />
            </View>
          </View>
        </View>

        {/* Reader Content */}
        <ScrollView
          ref={scrollRef}
          className="flex-1"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          onScroll={onScroll}
          scrollEventThrottle={16}
          contentContainerStyle={{ paddingBottom: 32, flexGrow: 1 }}>
          <View className="px-5">
            {/* Book Header Section */}
            <Appear distance={16} className="mt-4">
              {/* Ornamental Book Flourish */}
              <View className="items-center justify-center flex-row gap-2 mb-2">
                <View className="w-8 h-px" style={{ backgroundColor: colors.line }} />
                <AppText variant="label" tone="muted" className="text-[12px] tracking-widest uppercase">
                  {activeLanguage === 'hi'
                    ? `कहानी संख्या ${story.order}`
                    : `CHAPTER ${String(story.order).padStart(2, '0')}`}
                </AppText>
                <View className="w-8 h-px" style={{ backgroundColor: colors.line }} />
              </View>

              {/* Story Title */}
              <AppText
                variant="display"
                className="text-[26px] leading-[34px] font-display-bold text-center mt-1">
                {story.title}
              </AppText>

              {/* Meta row: reading time & genre */}
              <View className="flex-row items-center justify-center gap-3 mt-3">
                <AppText variant="caption" tone="muted">
                  ⏱ {story.minutes} min read
                </AppText>
                <AppText variant="caption" tone="muted">
                  ·
                </AppText>
                <AppText variant="caption" tone="muted" className="capitalize">
                  {story.genre}
                </AppText>
              </View>

              {/* Audiobook Mini-Player if story has audio */}
              {story.audio ? (
                <View className="mt-5">
                  <StoryAudioPlayer
                    source={story.audio.source}
                    locked={audioLocked}
                    onRequestUnlock={requestAudioUnlock}
                  />
                </View>
              ) : null}

              {/* Summary / Epigraph block */}
              {story.summary ? (
                <View
                  className="mt-6 p-4 rounded-2xl border"
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.line,
                  }}>
                  <AppText variant="body" tone="soft" className="italic leading-relaxed text-center">
                    “{story.summary}”
                  </AppText>
                </View>
              ) : null}

              {/* Floral Section Divider */}
              <View className="my-8 items-center justify-center flex-row gap-3">
                <View className="w-16 h-px" style={{ backgroundColor: colors.line }} />
                <AppText variant="caption" tone="muted" className="text-[14px]">
                  ❦
                </AppText>
                <View className="w-16 h-px" style={{ backgroundColor: colors.line }} />
              </View>
            </Appear>

            {/* Chapters & Story Blocks */}
            {story.chapters.map((chapter, chapterIndex) => (
              <View key={chapterIndex}>
                {chapter.title && (
                  <Appear delay={chapterIndex * 40} className={chapterIndex === 0 ? 'mb-4' : 'mt-8 mb-4'}>
                    <View className="items-center mb-3">
                      <AppText variant="headline" className="text-[20px] font-display-semibold text-center">
                        {chapter.title}
                      </AppText>
                    </View>
                  </Appear>
                )}
                <View>
                  {chapter.blocks.map((block, blockIndex) => {
                    const globalIndex = chapterOffsets[chapterIndex] + blockIndex;
                    return (
                      <Fragment key={globalIndex}>
                        <StoryBlock block={block} />
                        {adsConsented && adAfterIndexes.has(globalIndex) && (
                          <InlineNativeAdCard index={globalIndex} />
                        )}
                      </Fragment>
                    );
                  })}
                </View>
              </View>
            ))}

            {/* Closing Artwork */}
            <View className="mt-8 items-center">
              <ImageStory source={story.cover} alt={story.coverAlt} />
            </View>

            {/* Story End Flourish */}
            <View className="mt-10 mb-4 items-center">
              <AppText variant="caption" tone="muted" className="text-[13px] tracking-widest uppercase">
                ✦  समाप्त · FINIS  ✦
              </AppText>
            </View>

            {/* Back to Top Button */}
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={t('story.backToTopA11y')}
              scaleTo={0.98}
              onPress={scrollToTop}
              className="mt-4 flex-row items-center justify-center gap-2 py-3 rounded-xl border"
              style={{ backgroundColor: colors.surface2, borderColor: colors.line }}>
              <ArrowUp size={16} color={colors.ink} strokeWidth={2} />
              <AppText variant="small" tone="ink" font="sans-medium">
                {t('story.backToTop')}
              </AppText>
            </PressableScale>
          </View>
        </ScrollView>

        {/* Sticky Reading Status Footer */}
        <View
          className="px-5 py-2 flex-row items-center justify-between border-t"
          style={{
            backgroundColor: colors.paper,
            borderTopColor: colors.line,
          }}>
          <AppText variant="caption" tone="muted" className="text-[11.5px]">
            {progressPercent}% completed
          </AppText>
          <AppText variant="caption" tone="muted" className="text-[11.5px]">
            ~{estMinsLeft} min left
          </AppText>
        </View>

        {/* Sticky Bottom Banner Ad */}
        <View className="items-center bg-surface">
          <AdSlot variant="dock" />
        </View>
      </Screen>

      {unlockVisible && (
        <ConfirmSheet
          visible={unlockVisible}
          title={t('audio.unlockTitle')}
          message={t('audio.unlockBody')}
          confirmLabel={t('audio.unlockConfirm')}
          cancelLabel={t('audio.unlockCancel')}
          busy={unlocking}
          error={unlockError}
          onCancel={cancelAudioUnlock}
          onConfirm={confirmAudioUnlock}
        />
      )}
    </>
  );
}

function ImageStory({ source, alt }: { source: any; alt: string }) {
  const { size } = useImageSize(source);
  const { width: screenW } = useWindowDimensions();
  const { colors } = useTheme();
  const ratio = size.ratio > 0 && isFinite(size.ratio) ? size.ratio : 16 / 9;
  const contentW = Math.min(screenW, layout.maxWidth) - 40;
  const width = Math.max(0, contentW);
  const height = width > 0 ? Math.min(width / ratio, 480) : 0;
  return width > 0 ? (
    <View
      style={{
        width,
        padding: 4,
        borderRadius: 22,
        backgroundColor: colors.surface2,
        borderWidth: 1,
        borderColor: colors.line,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
      }}>
      <Image
        source={source}
        style={{ width: width - 8, height: (width - 8) / ratio, borderRadius: 18 }}
        contentFit="cover"
        accessibilityLabel={alt}
      />
    </View>
  ) : null;
}