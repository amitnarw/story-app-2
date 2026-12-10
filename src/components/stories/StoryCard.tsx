import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { Heart } from 'lucide-react-native';

import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Appear, staggerDelay } from '@/components/ui/reveal';
import type { Story } from '@/content';
import { useI18n } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { useIsFavorite, useLibrary } from '@/store/library';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * YouTube-style story card: fixed 16:9 thumbnail. Below it, an author
 * monogram (the "channel" avatar) sits beside the title, meta line and a
 * save toggle. No read-time or progress overlays on the thumbnail.
 *
 * Spacing between cards is owned by the parent list — this card carries no
 * bottom margin.
 */
export const StoryCard = function StoryCard({
  story,
  index,
}: {
  story: Story;
  index: number;
}) {
  const { colors } = useTheme();
  const { t } = useI18n();
  const saved = useIsFavorite(story.slug);
  const toggleFavorite = useLibrary((state) => state.toggleFavorite);

  const initial = [...story.author][0] ?? '?';

  return (
    <Appear delay={staggerDelay(index)}>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={t('story.rowA11y', { title: story.title, author: story.author })}
        scaleTo={0.97}
        onPress={() => {
          haptics.tap();
          router.push({ pathname: '/story/[slug]', params: { slug: story.slug } });
        }}>
        <View
          style={{
            aspectRatio: 16 / 9,
            borderRadius: 12,
            overflow: 'hidden',
            backgroundColor: colors.surface2,
          }}>
          <Image
            source={story.cardCover as any}
            style={StyleSheet.absoluteFill as any}
            contentFit="cover"
            recyclingKey={story.slug}
            transition={180}
            alt={story.title}
          />
        </View>

        <View style={{ flexDirection: 'row', marginTop: 10, paddingHorizontal: 2 }}>
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: colors.surface2,
              marginRight: 10,
              marginTop: 1,
            }}>
            <AppText
              variant="caption"
              font="sans-semibold"
              style={{ color: colors.inkSoft }}
              className="text-[13px] leading-[16px]">
              {initial}
            </AppText>
          </View>

          <View style={{ flex: 1, minWidth: 0 }}>
            <AppText
              variant="subtitle"
              font="sans-semibold"
              numberOfLines={2}
              className="text-[15px] leading-[19px]">
              {story.title}
            </AppText>
            <AppText
              variant="caption"
              tone="muted"
              numberOfLines={1}
              style={{ marginTop: 3 }}>
              {story.author}
              {story.audio ? ` · ${t('home.audio')}` : ''}
            </AppText>
          </View>

          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={
              saved ? t('saved.removeFavorite') : t('saved.saveStory')
            }
            accessibilityState={{ selected: saved }}
            scaleTo={0.8}
            haptic="select"
            hitSlop={8}
            onPress={() => toggleFavorite(story.slug)}
            className="p-1.5">
            <Heart
              size={20}
              color={saved ? colors.accent : colors.muted}
              fill={saved ? colors.accent : 'transparent'}
              strokeWidth={saved ? 2.1 : 1.8}
            />
          </PressableScale>
        </View>
      </PressableScale>
    </Appear>
  );
};
