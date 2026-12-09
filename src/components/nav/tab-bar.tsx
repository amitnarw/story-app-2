import { BookOpen, Heart, Settings } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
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

export function TabBar({ activeIndex, onChangeTab }: TabBarProps) {
  const { colors } = useTheme();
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
        backgroundColor: colors.surface,
        paddingBottom: Math.max(insets.bottom, 8),
        paddingTop: 8,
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
                  width: 38,
                  height: 38,
                  borderRadius: 19,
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
                style={{
                  fontSize: 11,
                  fontWeight: focused ? '600' : '400',
                  color: focused ? colors.accent : colors.muted,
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