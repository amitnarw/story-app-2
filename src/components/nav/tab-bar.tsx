import { BookOpen, Heart, Settings } from 'lucide-react-native';
import { BlurView } from 'expo-blur';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { haptics } from '@/lib/haptics';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';

const TABS = [
  { icon: BookOpen, key: 'tabs.home' as const },
  { icon: Heart, key: 'tabs.saved' as const },
  { icon: Settings, key: 'tabs.settings' as const },
];

type TabBarProps = {
  activeIndex: number;
  onChangeTab: (index: number) => void;
};

/** Parse a `#RRGGBB` token colour into an rgba() string at the given alpha. */
function withAlpha(hex: string, alpha: number): string {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return hex;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Glass tab bar: a blurred, translucent surface (derived from the paper
 * token) with a hairline top border, so the feed scrolls visibly underneath
 * instead of meeting a hard-edged block. The active tab gets a pill behind
 * its icon in the accent glow.
 */
export function TabBar({ activeIndex, onChangeTab }: TabBarProps) {
  const { colors, scheme } = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        elevation: 9999,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: colors.line,
        overflow: 'hidden',
      }}>
      <BlurView
        intensity={70}
        tint={scheme === 'dark' ? 'dark' : 'light'}
        style={StyleSheet.absoluteFill}
      />
      <View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: withAlpha(colors.paper, scheme === 'dark' ? 0.78 : 0.85) },
        ]}
      />

      <View
        style={{
          paddingTop: 8,
          paddingBottom: Math.max(insets.bottom, 10),
        }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', height: 56 }}>
          {TABS.map((tab, index) => {
            const focused = activeIndex === index;
            const Icon = tab.icon;
            const label = t(tab.key);
            return (
              <Pressable
                key={tab.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: focused }}
                accessibilityLabel={label}
                onPress={() => {
                  haptics.tap();
                  onChangeTab(index);
                }}
                style={{
                  flex: 1,
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 3,
                }}>
                <View
                  style={{
                    width: 52,
                    height: 30,
                    borderRadius: 999,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: focused ? colors.accentGlow : 'transparent',
                  }}>
                  <Icon
                    size={22}
                    color={focused ? colors.accent : colors.muted}
                    strokeWidth={focused ? 2.3 : 1.8}
                  />
                </View>
                <AppText
                  variant="caption"
                  font={focused ? 'sans-semibold' : 'sans'}
                  style={{
                    fontSize: 11,
                    lineHeight: 14,
                    color: focused ? colors.accent : colors.muted,
                  }}>
                  {label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}
