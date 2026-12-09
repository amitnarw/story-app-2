import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeft, Type } from 'lucide-react-native';

import { AdSlot } from '@/components/ads/AdSlot';
import { InlineNativeAdCard } from '@/components/ads/InlineNativeAdCard';
import { markStoryClosedForInterstitial, showRewarded } from '@/ads/adManager';
import { StoryAudioPlayer } from '@/components/stories/StoryAudioPlayer';
import { StoryBlock } from '@/components/stories/StoryBlock';
import { AppText } from '@/components/ui/app-text';
import { ConfirmSheet } from '@/components/ui/confirm-sheet';
import { PressableScale } from '@/components/ui/pressable-scale';
import { useStory } from '@/content';
import { useI18n } from '@/i18n';
import { useNow } from '@/lib/use-now';
import { useLibrary } from '@/store/library';
import { useSettings, type ReaderFontSize } from '@/store/settings';
import { useTheme } from '@/theme/ThemeProvider';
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
  const readerFontSize = useSettings((state) => state.readerFontSize);
  const setReaderFontSize = useSettings((state) => state.setReaderFontSize);
  const audioUnlockedUntil = useSettings((state) => state.audioUnlockedUntil);
  const unlockAudio = useSettings((state) => state.unlockAudio);

  const [progressPercent, setProgressPercent] = useState(0);
  const [unlockVisible, setUnlockVisible] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const now = useNow(30_000);
  const { t } = useI18n();

  const setReadingProgress = useLibrary((state) => state.setReadingProgress);
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const cycleFontSize = useCallback(() => {
    haptics.tap();
    const nextIdx = (fontSizes.indexOf(readerFontSize) + 1) % fontSizes.length;
    setReaderFontSize(fontSizes[nextIdx]);
  }, [readerFontSize, setReaderFontSize]);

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
    for (let i = 6; i < total; i += 6) {
      set.add(i);
    }
    return set;
  }, [chapterBlockCounts, adsConsented]);

  const onScroll = useCallback(
    (event: any) => {
      const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
      const maxScroll = Math.max(1, contentSize.height - layoutMeasurement.height);
      const ratio = Math.min(1, Math.max(0, contentOffset.y / maxScroll));
      setProgressPercent(Math.round(ratio * 100));
      if (story) setReadingProgress(story.slug, ratio);
    },
    [story, setReadingProgress],
  );

  useEffect(() => {
    return () => markStoryClosedForInterstitial();
  }, []);

  const unlockedUntil = story ? (audioUnlockedUntil[story.slug] ?? 0) : 0;
  const audioLocked = adsConsented && unlockedUntil <= now;

  const requestAudioUnlock = useCallback(() => {
    setUnlockError(null);
    setUnlockVisible(true);
  }, []);

  const cancelAudioUnlock = useCallback(() => {
    if (unlocking) return;
    setUnlockVisible(false);
    setUnlockError(null);
  }, [unlocking]);

  const confirmAudioUnlock = useCallback(async () => {
    if (!story || !adsConsented || unlocking) return;
    setUnlocking(true);
    setUnlockError(null);
    try {
      const outcome = await showRewarded();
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
    } finally {
      setUnlocking(false);
    }
  }, [story, adsConsented, unlocking, unlockAudio, t]);

  if (!story) return null;

  return (
    <View style={{ flex: 1, backgroundColor: colors.paper }}>
      {/* Header — same language as other screens */}
      <View
        style={{
          paddingTop: Math.max(insets.top, 10),
          paddingHorizontal: 20,
          paddingBottom: 10,
          backgroundColor: colors.paper,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
        <PressableScale
          scaleTo={0.94}
          onPress={close}
          accessibilityRole="button"
          accessibilityLabel="Back"
          style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}>
          <ChevronLeft size={24} color={colors.ink} />
        </PressableScale>

        <AppText
          numberOfLines={1}
          style={{
            flex: 1,
            marginHorizontal: 12,
            fontSize: 13,
            fontWeight: '500',
            color: colors.ink,
            textAlign: 'center',
          }}>
          {story.title}
        </AppText>

        <PressableScale
          scaleTo={0.94}
          onPress={cycleFontSize}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 3,
            paddingHorizontal: 8,
            paddingVertical: 6,
            borderRadius: 10,
            backgroundColor: colors.surface2,
          }}>
          <Type size={14} color={colors.ink} />
          <AppText style={{ fontSize: 11, fontWeight: '600', color: colors.ink }}>
            {readerFontSize === 'xlarge' ? 'A++' : readerFontSize === 'large' ? 'A+' : 'A'}
          </AppText>
        </PressableScale>
      </View>

      <View style={{ height: 3, backgroundColor: colors.surface2 }}>
        <View style={{ height: '100%', width: `${progressPercent}%`, backgroundColor: colors.accent }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{
          paddingBottom: 110,
          paddingHorizontal: 20,
        }}>
        {/* Title block */}
        <View style={{ marginTop: 8 }}>
          <AppText style={{ fontSize: 24, fontWeight: '600', color: colors.ink, lineHeight: 31 }}>
            {story.title}
          </AppText>
          <AppText style={{ fontSize: 13, color: colors.muted, marginTop: 6 }}>
            {story.minutes} min read · {progressPercent}% completed
          </AppText>
        </View>

        {story.audio && (
          <View style={{ marginTop: 20 }}>
            <StoryAudioPlayer
              source={story.audio.source}
              locked={audioLocked}
              onRequestUnlock={requestAudioUnlock}
            />
          </View>
        )}

        {story.summary ? (
          <View
            style={{
              backgroundColor: colors.surface2,
              borderRadius: 18,
              padding: 16,
              marginTop: 20,
            }}>
            <AppText style={{ fontSize: 15, fontStyle: 'italic', color: colors.inkSoft, lineHeight: 24 }}>
              “{story.summary}”
            </AppText>
          </View>
        ) : null}

        <View style={{ marginTop: 24 }}>
          {story.chapters.map((chapter, chapterIdx) => {
            const offset = chapterOffsets[chapterIdx] ?? 0;
            return (
              <Fragment key={`chapter-${chapterIdx}`}>
                {chapter.title ? (
                  <View style={{ marginTop: 20, marginBottom: 10 }}>
                    <AppText style={{ fontSize: 18, fontWeight: '600', color: colors.ink }}>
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
                        block={isFirst && block.kind === 'paragraph' ? { ...block, dropCap: true } : block}
                      />
                      {showAdAfter && (
                        <View style={{ marginVertical: 18 }}>
                          <InlineNativeAdCard index={globalIdx} />
                        </View>
                      )}
                    </Fragment>
                  );
                })}
              </Fragment>
            );
          })}
        </View>

        <View style={{ alignItems: 'center', marginTop: 36, marginBottom: 20 }}>
          <View style={{ paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, backgroundColor: colors.surface2 }}>
            <AppText style={{ fontSize: 12, fontWeight: '500', color: colors.muted }}>
              ✦ Story complete ✦
            </AppText>
          </View>
        </View>
      </ScrollView>

      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: colors.surface,
          paddingBottom: Math.max(insets.bottom, 4),
          alignItems: 'center',
          zIndex: 40,
        }}>
        <AdSlot variant="dock" />
      </View>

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
    </View>
  );
}