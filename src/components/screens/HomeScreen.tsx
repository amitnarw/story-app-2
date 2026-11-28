import { router } from 'expo-router';
import { BookOpen, Headphones, Heart, Search } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { FlatList, View, Pressable, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GuideNativeAdCard } from '@/components/ads/GuideNativeAdCard';
import { StoryCard } from '@/components/stories/StoryCard';
import { AppText } from '@/components/ui/app-text';
import { useStories, type Story } from '@/content';
import { useI18n } from '@/i18n';
import type { Language } from '@/i18n/types';
import { useLibrary } from '@/store/library';
import { useSettings } from '@/store/settings';
import { useTheme } from '@/theme/ThemeProvider';
import { haptics } from '@/lib/haptics';

type FilterType = 'all' | 'audio' | 'saved';

type ListItem =
  | { kind: 'story'; story: Story; key: string }
  | { kind: 'native-ad'; id: string; key: string };

export function HomeScreen() {
  const { colors, isDark } = useTheme();
  const adsConsented = useSettings((state) => state.adsConsented);
  const matureOn = useSettings((state) => state.mature);
  const activeLanguage = useSettings((state) => state.language);
  const setLanguage = useSettings((state) => state.setLanguage);
  const favorites = useLibrary((state) => state.favorites);
  const allStories = useStories();
  const insets = useSafeAreaInsets();

  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Translations for simple header
  const titleText =
    activeLanguage === 'en'
      ? 'Romantic Stories'
      : activeLanguage === 'hinglish'
      ? 'Romantic Kahaniyan'
      : 'रोमांटिक कहानियाँ';

  const searchPlaceholder =
    activeLanguage === 'en'
      ? 'Search story...'
      : activeLanguage === 'hinglish'
      ? 'Kahani khojein...'
      : 'कहानी खोजें...';

  const filterTabs = [
    {
      key: 'all' as FilterType,
      label: activeLanguage === 'en' ? `All (${allStories.length})` : `सभी कहानियाँ (${allStories.length})`,
      icon: BookOpen,
    },
    {
      key: 'audio' as FilterType,
      label: activeLanguage === 'en' ? 'Audio Stories' : '🎧 ऑडियो',
      icon: Headphones,
    },
    {
      key: 'saved' as FilterType,
      label: activeLanguage === 'en' ? `Saved (${favorites.length})` : `❤️ पसंद (${favorites.length})`,
      icon: Heart,
    },
  ];

  // Filtered stories
  const filteredStories = useMemo<Story[]>(() => {
    let list = matureOn ? allStories : allStories.filter((s) => !s.mature);

    if (activeFilter === 'audio') {
      list = list.filter((s) => Boolean(s.audio));
    } else if (activeFilter === 'saved') {
      list = list.filter((s) => favorites.includes(s.slug));
    }

    if (searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          (s.subtitle && s.subtitle.toLowerCase().includes(q)) ||
          s.preview.toLowerCase().includes(q),
      );
    }

    return list;
  }, [allStories, matureOn, activeFilter, favorites, searchQuery]);

  // Feed with interleaved test ads
  const listItems = useMemo<ListItem[]>(() => {
    const items: ListItem[] = [];
    let count = 0;
    filteredStories.forEach((story, idx) => {
      count += 1;
      items.push({ kind: 'story', story, key: `story-${story.slug}-${idx}` });
      if (adsConsented && count % 4 === 0) {
        items.push({ kind: 'native-ad', id: `native-feed-ad-${count}`, key: `feed-ad-${count}` });
      }
    });
    return items;
  }, [filteredStories, adsConsented]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.paper }}>
      {/* Top Friendly Header Bar */}
      <View
        style={{
          paddingTop: Math.max(insets.top, 12),
          paddingHorizontal: 18,
          paddingBottom: 14,
          backgroundColor: colors.surface,
          borderBottomWidth: 1,
          borderBottomColor: colors.line,
        }}>
        {/* App Title & Language Selector Right in Front */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 12,
          }}>
          <View>
            <AppText
              style={{
                fontSize: 22,
                fontWeight: '900',
                color: colors.ink,
                letterSpacing: -0.3,
              }}>
              {titleText}
            </AppText>
          </View>

          {/* Big Clear Language Buttons */}
          <View
            style={{
              flexDirection: 'row',
              backgroundColor: isDark ? '#2B2623' : '#F5EFE6',
              borderRadius: 12,
              padding: 3,
            }}>
            {[
              { key: 'hi' as Language, label: 'हिन्दी' },
              { key: 'en' as Language, label: 'English' },
              { key: 'hinglish' as Language, label: 'Hinglish' },
            ].map((lang) => {
              const active = activeLanguage === lang.key;
              return (
                <Pressable
                  key={lang.key}
                  hitSlop={6}
                  onPress={() => {
                    haptics.tap();
                    setLanguage(lang.key);
                  }}
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 6,
                    borderRadius: 9,
                    backgroundColor: active ? colors.accent : 'transparent',
                  }}>
                  <AppText
                    style={{
                      fontSize: 12,
                      fontWeight: active ? '800' : '600',
                      color: active ? '#FFFFFF' : colors.muted,
                    }}>
                    {lang.label}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Simple Search Input Bar */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: isDark ? '#2B2623' : '#F5EFE6',
            borderRadius: 14,
            paddingHorizontal: 12,
            height: 42,
            marginBottom: 10,
          }}>
          <Search size={18} color={colors.muted} />
          <TextInput
            placeholder={searchPlaceholder}
            placeholderTextColor={colors.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={{
              flex: 1,
              marginLeft: 8,
              fontSize: 14,
              fontWeight: '600',
              color: colors.ink,
              paddingVertical: 0,
            }}
          />
        </View>

        {/* 3 Simple, Clear Filter Pills */}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {filterTabs.map((tab) => {
            const active = activeFilter === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => {
                  haptics.tap();
                  setActiveFilter(tab.key);
                }}
                style={{
                  flex: 1,
                  paddingVertical: 8,
                  borderRadius: 12,
                  backgroundColor: active ? colors.accent : colors.surface2,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: 1,
                  borderColor: active ? colors.accent : colors.line,
                }}>
                <AppText
                  numberOfLines={1}
                  style={{
                    fontSize: 12.5,
                    fontWeight: active ? '800' : '600',
                    color: active ? '#FFFFFF' : colors.inkSoft,
                  }}>
                  {tab.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Main Story List */}
      <FlatList
        data={listItems}
        keyExtractor={(item) => item.key}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom: 110,
        }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={{ paddingVertical: 48, alignItems: 'center' }}>
            <AppText style={{ fontSize: 16, fontWeight: '700', color: colors.muted }}>
              {activeFilter === 'saved' ? 'कोई कहानी सेव नहीं की गई है' : 'कोई कहानी नहीं मिली'}
            </AppText>
          </View>
        }
        renderItem={({ item, index }) => {
          if (item.kind === 'story') {
            return <StoryCard story={item.story} index={index} />;
          }
          return <GuideNativeAdCard id={item.id} />;
        }}
      />
    </View>
  );
}
