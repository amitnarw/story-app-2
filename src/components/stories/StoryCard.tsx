import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { Headphones, Heart, Clock } from 'lucide-react-native';

import { useImageSize } from '@/lib/use-image-size';
import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Appear, staggerDelay } from '@/components/ui/reveal';
import type { Story } from '@/content';
import { useI18n } from '@/i18n';
import { useIsFavorite, useLibrary, useReadingProgress } from '@/store/library';
import { useTheme } from '@/theme/ThemeProvider';
import type { StyleProp, ViewStyle } from 'react-native';

const heartColor = '#FFFFFF';

/**
 * Story card styled like a modern physical book cover with spine depth,
 * badges for audio and reading duration, and reading progress indicator.
 */
export const StoryCard = function StoryCard({
  story,
  index,
}: {
  story: Story;
  index: number;
}) {
  const { colors, isDark } = useTheme();
  const saved = useIsFavorite(story.slug);
  const toggleFavorite = useLibrary((state) => state.toggleFavorite);
  const readingProgress = useReadingProgress(story.slug);
  const { t } = useI18n();

  const cardCoverSize = useImageSize(story.cardCover);
  const cardRatio = cardCoverSize.size.ratio ?? 16 / 9;

  const cardStyle: StyleProp<ViewStyle> = {
    aspectRatio: cardRatio,
    borderRadius: 20,
    backgroundColor: colors.surface,
  };

  const progressPercent = Math.round(readingProgress * 100);

  return (
    <Appear delay={staggerDelay(index)} className="w-full">
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={story.title}
        scaleTo={0.965}
        haptic="none"
        onPress={() => router.push({ pathname: '/story/[slug]', params: { slug: story.slug } })}
        className="w-full">
        {/* Book Cover Frame */}
        <View
          className="w-full overflow-hidden"
          style={[
            cardStyle,
            {
              borderWidth: 1,
              borderColor: colors.line,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: isDark ? 0.35 : 0.12,
              shadowRadius: 10,
              elevation: 6,
            },
          ]}>
          <Image
            source={story.cardCover as any}
            style={StyleSheet.absoluteFill as any}
            contentFit="cover"
            transition={140}
            alt={story.title}
          />

          {/* Realistic Book Spine Crease & Shading on left edge */}
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: 14,
              backgroundColor: 'rgba(0, 0, 0, 0.32)',
              borderRightWidth: 1,
              borderRightColor: 'rgba(255, 255, 255, 0.12)',
            }}
          />

          {/* Top Badges */}
          <View className="absolute left-4 top-3.5 flex-row items-center gap-1.5">
            {story.audio ? (
              <View
                className="flex-row items-center gap-1 px-2.5 py-1 rounded-full"
                style={{
                  backgroundColor: 'rgba(20, 16, 14, 0.72)',
                  borderColor: 'rgba(255, 255, 255, 0.15)',
                  borderWidth: 0.5,
                }}>
                <Headphones size={12} color="#FFF" />
                <AppText variant="caption" className="text-[11px] font-sans-medium text-white">
                  Audio
                </AppText>
              </View>
            ) : null}
            <View
              className="px-2.5 py-1 rounded-full"
              style={{
                backgroundColor: 'rgba(20, 16, 14, 0.72)',
                borderColor: 'rgba(255, 255, 255, 0.15)',
                borderWidth: 0.5,
              }}>
              <AppText variant="caption" className="text-[11px] font-sans-medium text-white capitalize">
                {story.genre}
              </AppText>
            </View>
          </View>

          {/* Bookmark Button */}
          <View className="absolute right-3.5 top-3.5">
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={
                saved
                  ? t('story.removeCardA11y', { title: story.title })
                  : t('story.saveCardA11y', { title: story.title })
              }
              accessibilityState={{ selected: saved }}
              scaleTo={0.82}
              haptic="select"
              onPress={(event) => {
                event.stopPropagation();
                toggleFavorite(story.slug);
              }}
              className="h-9 w-9 items-center justify-center">
              <View
                className="absolute inset-0 rounded-full"
                style={{
                  backgroundColor: 'rgba(20, 16, 14, 0.65)',
                  borderColor: 'rgba(255, 255, 255, 0.15)',
                  borderWidth: 0.5,
                }}
              />
              <Heart
                size={20}
                color={heartColor}
                fill={saved ? heartColor : 'transparent'}
                strokeWidth={1.8}
              />
            </PressableScale>
          </View>

          {/* Bottom Duration Badge on Cover */}
          <View className="absolute left-4 bottom-3 flex-row items-center gap-1 px-2.5 py-0.5 rounded-full"
            style={{
              backgroundColor: 'rgba(15, 13, 12, 0.72)',
              borderColor: 'rgba(255, 255, 255, 0.1)',
              borderWidth: 0.5,
            }}>
            <Clock size={11} color="#E5DFD7" />
            <AppText variant="caption" className="text-[11px] text-[#E5DFD7]">
              {story.minutes} min
            </AppText>
          </View>
        </View>

        {/* Title & Metadata below the book */}
        <View className="mt-2.5 px-1.5">
          <AppText
            variant="headline"
            numberOfLines={2}
            tone="ink"
            style={{ color: colors.ink }}
            className="w-full text-[17px] font-display-semibold leading-snug">
            {story.title}
          </AppText>

          {/* Reading Progress bar if in progress */}
          {readingProgress > 0 && (
            <View className="mt-2 flex-row items-center gap-2">
              <View
                className="flex-1 h-1.5 rounded-full overflow-hidden"
                style={{ backgroundColor: colors.surface2 }}>
                <View
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.min(100, Math.max(5, progressPercent))}%`,
                    backgroundColor: colors.clay,
                  }}
                />
              </View>
              <AppText variant="caption" tone="muted" className="text-[11px]">
                {progressPercent}%
              </AppText>
            </View>
          )}

          {story.summary ? (
            <AppText
              variant="caption"
              numberOfLines={1}
              tone="muted"
              className="mt-1 text-[13px]">
              {story.summary}
            </AppText>
          ) : null}
        </View>
      </PressableScale>
    </Appear>
  );
};

StoryCard.displayName = 'StoryCard';
