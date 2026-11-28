import { BookOpen, Heart, Settings, type LucideIcon } from 'lucide-react-native';
import { useEffect, useState, type ComponentRef } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/ui/app-text';
import { haptics } from '@/lib/haptics';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';

type TabMeta = {
  icon: LucideIcon;
  key: 'tabs.home' | 'tabs.saved' | 'tabs.settings';
};

const TABS: TabMeta[] = [
  { icon: BookOpen, key: 'tabs.home' },
  { icon: Heart, key: 'tabs.saved' },
  { icon: Settings, key: 'tabs.settings' },
];

type TabBarProps = {
  activeIndex: number;
  onChangeTab: (index: number) => void;
  blurTarget?: React.RefObject<ComponentRef<typeof View> | null>;
};

/**
 * Super Simple, Clean, Friendly Bottom Navigation Bar:
 * - 3 large, crystal-clear tabs: कहानियाँ (Stories), पसंदीदा (Saved), सेटिंग्स (Settings)
 * - Large touch targets and readable labels
 */
export function TabBar({ activeIndex, onChangeTab }: TabBarProps) {
  const { colors, isDark } = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        elevation: 9999,
        backgroundColor: colors.surface,
        borderTopWidth: 1,
        borderTopColor: colors.line,
        paddingBottom: Math.max(insets.bottom, 8),
        paddingTop: 8,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: isDark ? 0.3 : 0.06,
        shadowRadius: 8,
      }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', height: 50 }}>
        {TABS.map((tab, index) => {
          const focused = activeIndex === index;
          const Icon = tab.icon;
          const label = t(tab.key);
          const activeColor = colors.accent;
          const inactiveColor = colors.muted;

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
                paddingVertical: 4,
              }}>
              <Icon
                size={24}
                color={focused ? activeColor : inactiveColor}
                strokeWidth={focused ? 2.5 : 1.8}
                fill={focused && tab.key === 'tabs.saved' ? activeColor : 'none'}
              />
              <AppText
                style={{
                  fontSize: 12,
                  marginTop: 3,
                  fontWeight: focused ? '800' : '600',
                  color: focused ? activeColor : inactiveColor,
                }}>
                {label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
