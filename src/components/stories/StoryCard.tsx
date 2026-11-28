import { StyleSheet, View, Pressable } from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { Headphones, Heart, BookOpen, Clock, Play } from 'lucide-react-native';

import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import type { Story } from '@/content';
import { useIsFavorite, useLibrary, useReadingProgress } from '@/store/library';
import { useTheme } from '@/theme/ThemeProvider';
import { useSettings } from '@/store/settings';
import { haptics } from '@/lib/haptics';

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
  const language = useSettings((state) => state.language);

  const progressPercent = Math.round(readingProgress * 100);

  const readLabel = language === 'en' ? 'Read' : language === 'hinglish' ? 'Padhein' : 'पढ़ें';
  const listenLabel = language === 'en' ? 'Listen' : language === 'hinglish' ? 'Sunein' : 'सुनें';
  const audioBadgeLabel = language === 'en' ? 'Audio Story' : language === 'hinglish' ? 'Audio Kahani' : 'ऑडियो कहानी';

  return (
    <View
      style={{
        marginBottom: 16,
        borderRadius: 20,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.line,
        overflow: 'hidden',
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: isDark ? 0.35 : 0.07,
        shadowRadius: 8,
        elevation: 3,
      }}>
      {/* Top Cover Image */}
      <PressableScale
        scaleTo={0.98}
        onPress={() => {
          haptics.tap();
          router.push({ pathname: '/story/[slug]', params: { slug: story.slug } });
        }}>
        <View style={{ width: '100%', height: 190, position: 'relative' }}>
          <Image
            source={story.cardCover as any}
            style={StyleSheet.absoluteFill as any}
            contentFit="cover"
            alt={story.title}
          />

          {/* Heart / Save Button */}
          <Pressable
            hitSlop={14}
            onPress={(e) => {
              e.stopPropagation();
              haptics.tap();
              toggleFavorite(story.slug);
            }}
            style={{
              position: 'absolute',
              top: 12,
              right: 12,
              width: 38,
              height: 38,
              borderRadius: 19,
              backgroundColor: 'rgba(0, 0, 0, 0.65)',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Heart
              size={20}
              color={saved ? '#EF4444' : '#FFFFFF'}
              fill={saved ? '#EF4444' : 'none'}
              strokeWidth={2.2}
            />
          </Pressable>

          {/* Audio Badge on Image */}
          {story.audio && (
            <View
              style={{
                position: 'absolute',
                top: 12,
                left: 12,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 5,
                backgroundColor: 'rgba(16, 185, 129, 0.95)',
                paddingHorizontal: 10,
                paddingVertical: 5,
                borderRadius: 99,
              }}>
              <Headphones size={13} color="#FFFFFF" strokeWidth={2.5} />
              <AppText style={{ fontSize: 11, fontWeight: '800', color: '#FFFFFF' }}>
                {audioBadgeLabel}
              </AppText>
            </View>
          )}

          {/* Time Badge on bottom right of image */}
          <View
            style={{
              position: 'absolute',
              bottom: 10,
              right: 12,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              backgroundColor: 'rgba(0, 0, 0, 0.75)',
              paddingHorizontal: 9,
              paddingVertical: 4,
              borderRadius: 99,
            }}>
            <Clock size={12} color="#FFFFFF" />
            <AppText style={{ fontSize: 11, fontWeight: '700', color: '#FFFFFF' }}>
              {story.minutes} {language === 'en' ? 'min' : 'मिनट'}
            </AppText>
          </View>
        </View>
      </PressableScale>

      {/* Story Details & Big Buttons */}
      <View style={{ padding: 16 }}>
        {/* Title */}
        <Pressable
          onPress={() => {
            haptics.tap();
            router.push({ pathname: '/story/[slug]', params: { slug: story.slug } });
          }}>
          <AppText
            numberOfLines={2}
            style={{
              fontSize: 18,
              fontWeight: '800',
              color: colors.ink,
              lineHeight: 25,
              marginBottom: 6,
            }}>
            {story.title}
          </AppText>
        </Pressable>

        {/* Short Preview */}
        <AppText
          numberOfLines={2}
          style={{
            fontSize: 13.5,
            color: colors.inkSoft,
            lineHeight: 20,
            marginBottom: 14,
          }}>
          {story.preview}
        </AppText>

        {/* Reading Progress Line (if started) */}
        {progressPercent > 0 && (
          <View style={{ marginBottom: 12 }}>
            <View
              style={{
                height: 5,
                borderRadius: 3,
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)',
                overflow: 'hidden',
                marginBottom: 4,
              }}>
              <View
                style={{
                  height: '100%',
                  width: `${progressPercent}%`,
                  backgroundColor: colors.accent,
                  borderRadius: 3,
                }}
              />
            </View>
            <AppText style={{ fontSize: 11, color: colors.muted, fontWeight: '600' }}>
              {progressPercent}% {language === 'en' ? 'read' : 'पढ़ा हुआ'}
            </AppText>
          </View>
        )}

        {/* Big Friendly Action Buttons */}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {/* Read Button */}
          <PressableScale
            scaleTo={0.96}
            onPress={() => {
              haptics.tap();
              router.push({ pathname: '/story/[slug]', params: { slug: story.slug } });
            }}
            style={{
              flex: 1,
              backgroundColor: colors.accent,
              borderRadius: 14,
              paddingVertical: 12,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              shadowColor: colors.accent,
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.3,
              shadowRadius: 4,
              elevation: 2,
            }}>
            <BookOpen size={18} color="#FFFFFF" strokeWidth={2.2} />
            <AppText style={{ fontSize: 15, fontWeight: '800', color: '#FFFFFF' }}>
              {readLabel}
            </AppText>
          </PressableScale>

          {/* Listen Button (if audio available) */}
          {story.audio && (
            <PressableScale
              scaleTo={0.96}
              onPress={() => {
                haptics.tap();
                router.push({ pathname: '/story/[slug]', params: { slug: story.slug } });
              }}
              style={{
                flex: 1,
                backgroundColor: isDark ? '#1F2937' : '#ECFDF5',
                borderWidth: 1.5,
                borderColor: '#10B981',
                borderRadius: 14,
                paddingVertical: 12,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}>
              <Play size={16} color="#10B981" fill="#10B981" />
              <AppText style={{ fontSize: 15, fontWeight: '800', color: '#10B981' }}>
                {listenLabel}
              </AppText>
            </PressableScale>
          )}
        </View>
      </View>
    </View>
  );
};
