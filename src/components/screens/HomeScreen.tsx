import { useMemo } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { BookOpen } from 'lucide-react-native';

import { GuideNativeAdCard } from '@/components/ads/GuideNativeAdCard';
import { StoryCard } from '@/components/stories/StoryCard';
import { AppText } from '@/components/ui/app-text';
import { APP_NAME } from '@/config/branding';
import { useStories, type Story } from '@/content';
import { useI18n } from '@/i18n';
import { useSettings } from '@/store/settings';
import { layout } from '@/theme/scale';
import { useTheme } from '@/theme/ThemeProvider';

type FeedItem =
  | { kind: 'story'; story: Story }
  | { kind: 'ad'; id: string };

export function HomeScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const adsConsented = useSettings((state) => state.adsConsented);
  const stories = useStories();

  const feedItems = useMemo<FeedItem[]>(() => {
    const items: FeedItem[] = [];
    stories.forEach((story, idx) => {
      items.push({ kind: 'story', story });
      if (adsConsented && (idx + 1) % 6 === 0) {
        items.push({ kind: 'ad', id: `feed-ad-${idx}` });
      }
    });
    return items;
  }, [stories, adsConsented]);

  const listEmpty = (
    <View style={{ alignItems: 'center', paddingHorizontal: 28, paddingTop: 72 }}>
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: 32,
          backgroundColor: colors.surface2,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <BookOpen size={26} color={colors.muted} strokeWidth={1.6} />
      </View>
      <AppText
        variant="subtitle"
        font="sans-semibold"
        className="text-[17px] leading-[22px]"
        style={{ textAlign: 'center', marginTop: 16 }}>
        {t('home.emptyTitle')}
      </AppText>
      <AppText
        variant="body"
        tone="muted"
        style={{ textAlign: 'center', marginTop: 6, maxWidth: 280, lineHeight: 20 }}>
        {t('home.emptyBody')}
      </AppText>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.paper }}>
      {/* Sticky header: app name only, centred */}
      <View
        style={{
          height: 56,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.surfaceGlass,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: colors.line,
        }}>
        <AppText
          variant="subtitle"
          font="sans-semibold"
          className="text-[17px] leading-[20px]"
          style={{ letterSpacing: -0.2, textAlign: 'center' }}>
          {APP_NAME}
        </AppText>
      </View>

      <FlatList<FeedItem>
        data={feedItems}
        keyExtractor={(item) => (item.kind === 'story' ? item.story.slug : item.id)}
        renderItem={({ item, index }) =>
          item.kind === 'ad' ? (
            <View style={{ borderRadius: 12, overflow: 'hidden' }}>
              <GuideNativeAdCard index={index} />
            </View>
          ) : (
            <StoryCard story={item.story} index={index} />
          )
        }
        ItemSeparatorComponent={() => <View style={{ height: 22 }} />}
        ListEmptyComponent={listEmpty}
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: layout.gutter,
          paddingTop: 18,
          paddingBottom: layout.tabBarSpace,
        }}
        showsVerticalScrollIndicator={false}
        initialNumToRender={4}
        maxToRenderPerBatch={4}
        windowSize={7}
      />
    </View>
  );
}
