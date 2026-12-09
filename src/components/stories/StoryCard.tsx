import { View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';

import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import type { Story } from '@/content';
import { useTheme } from '@/theme/ThemeProvider';
import { useImageSize } from '@/lib/use-image-size';
import { haptics } from '@/lib/haptics';

export const StoryCard = function StoryCard({
  story,
  index,
}: {
  story: Story;
  index: number;
}) {
  const { colors } = useTheme();
  const { width: screenW } = useWindowDimensions();

  const { size, onLoad } = useImageSize(story.cardCover as any);
  const imageW = Math.min(screenW - 40, 520);
  const imageH = imageW / size.ratio;

  return (
    <PressableScale
      scaleTo={0.99}
      onPress={() => {
        haptics.tap();
        router.push({ pathname: '/story/[slug]', params: { slug: story.slug } });
      }}
      style={{ marginBottom: 24 }}>
      <Image
        source={story.cardCover as any}
        onLoad={onLoad}
        style={{ width: '100%', height: imageH }}
        contentFit="contain"
        alt={story.title}
      />

      <View style={{ paddingHorizontal: 2, paddingTop: 12 }}>
        <AppText
          numberOfLines={1}
          style={{ fontSize: 16, fontWeight: '600', color: colors.ink, marginBottom: 4 }}>
          {story.title}
        </AppText>
        <AppText style={{ fontSize: 12, color: colors.muted }}>
          {story.minutes} min read · {story.genre}
        </AppText>
      </View>
    </PressableScale>
  );
};