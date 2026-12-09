import Constants from 'expo-constants';
import { router } from 'expo-router';
import {
  Check,
  ChevronRight,
  Globe2,
  Heart,
  Moon,
  ShieldCheck,
  Sun,
  Trash2,
  Type,
  Vibrate,
} from 'lucide-react-native';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Toggle } from '@/components/ui/toggle';
import { useI18n, type Language } from '@/i18n';
import { LANGUAGES } from '@/i18n/types';
import { useSettings, type ReaderFontSize } from '@/store/settings';
import { useTheme } from '@/theme/ThemeProvider';
import { haptics } from '@/lib/haptics';

type IconType = typeof Globe2;

function Group({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        borderRadius: 18,
        backgroundColor: colors.surface,
        marginBottom: 20,
        overflow: 'hidden',
      }}>
      {children}
    </View>
  );
}

function Row({
  icon: Icon,
  label,
  value,
  selected,
  onPress,
}: {
  icon: IconType;
  label: string;
  value?: string;
  selected?: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <PressableScale
      scaleTo={0.99}
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 13,
        paddingHorizontal: 14,
      }}>
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 12,
          backgroundColor: selected ? colors.accentGlow : colors.surface2,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Icon size={19} color={selected ? colors.accent : colors.muted} strokeWidth={1.8} />
      </View>
      <AppText style={{ flex: 1, fontSize: 14, fontWeight: '500', color: colors.ink }}>
        {label}
      </AppText>
      {value ? (
        <AppText style={{ fontSize: 12, color: colors.muted }}>{value}</AppText>
      ) : null}
      {selected ? (
        <Check size={18} color={colors.accent} />
      ) : (
        <ChevronRight size={17} color={colors.muted} />
      )}
    </PressableScale>
  );
}

export function SettingsScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();

  const theme = useSettings((state) => state.theme);
  const hapticsOn = useSettings((state) => state.haptics);
  const language = useSettings((state) => state.language);
  const readerFontSize = useSettings((state) => state.readerFontSize);
  const mature = useSettings((state) => state.mature);

  const setTheme = useSettings((state) => state.setTheme);
  const setHaptics = useSettings((state) => state.setHaptics);
  const setLanguage = useSettings((state) => state.setLanguage);
  const setReaderFontSize = useSettings((state) => state.setReaderFontSize);
  const setMature = useSettings((state) => state.setMature);
  const resetAll = useSettings((state) => state.resetAll);

  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.paper }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingTop: Math.max(insets.top, 16) + 8,
        paddingBottom: 150,
        paddingHorizontal: 20,
      }}>
      <AppText style={{ fontSize: 26, fontWeight: '600', color: colors.ink }}>
        {t('settings.title')}
      </AppText>
      <AppText style={{ fontSize: 14, color: colors.muted, marginTop: 4 }}>
        {t('settings.subtitle')}
      </AppText>

      <View style={{ marginTop: 28 }}>
        <AppText style={{ fontSize: 12, fontWeight: '500', color: colors.muted, marginBottom: 8 }}>
          {t('settings.language')}
        </AppText>
        <Group>
          {LANGUAGES.map((item, idx) => (
            <View key={item.value}>
              <Row
                icon={Globe2}
                label={item.label}
                selected={language === item.value}
                onPress={() => {
                  haptics.tap();
                  setLanguage(item.value as Language);
                }}
              />
              {idx === LANGUAGES.length - 1 ? null : null}
            </View>
          ))}
        </Group>

        <AppText style={{ fontSize: 12, fontWeight: '500', color: colors.muted, marginBottom: 8 }}>
          {t('settings.appearance')}
        </AppText>
        <Group>
          <Row
            icon={Moon}
            label="Dark"
            selected={theme === 'dark'}
            onPress={() => {
              haptics.tap();
              setTheme('dark');
            }}
          />
          <Row
            icon={Sun}
            label="Light"
            selected={theme === 'light'}
            onPress={() => {
              haptics.tap();
              setTheme('light');
            }}
          />
          <Row
            icon={Sun}
            label="System"
            selected={theme === 'system'}
            onPress={() => {
              haptics.tap();
              setTheme('system');
            }}
          />
        </Group>

        <AppText style={{ fontSize: 12, fontWeight: '500', color: colors.muted, marginBottom: 8 }}>
          {t('settings.preferences')}
        </AppText>
        <Group>
          <Row
            icon={Type}
            label="Small"
            selected={readerFontSize === 'normal'}
            onPress={() => {
              haptics.tap();
              setReaderFontSize('normal' as ReaderFontSize);
            }}
          />
          <Row
            icon={Type}
            label="Medium"
            selected={readerFontSize === 'large'}
            onPress={() => {
              haptics.tap();
              setReaderFontSize('large' as ReaderFontSize);
            }}
          />
          <Row
            icon={Type}
            label="Large"
            selected={readerFontSize === 'xlarge'}
            onPress={() => {
              haptics.tap();
              setReaderFontSize('xlarge' as ReaderFontSize);
            }}
          />
        </Group>

        <Group>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              paddingVertical: 13,
              paddingHorizontal: 14,
            }}>
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                backgroundColor: colors.surface2,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <Vibrate size={19} color={colors.muted} strokeWidth={1.8} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText style={{ fontSize: 14, fontWeight: '500', color: colors.ink }}>
                {t('settings.haptics')}
              </AppText>
              <AppText style={{ fontSize: 12, color: colors.muted }}>
                {t('settings.hapticsDesc')}
              </AppText>
            </View>
            <Toggle value={hapticsOn} label={t('settings.haptics')} onValueChange={setHaptics} />
          </View>

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              paddingVertical: 13,
              paddingHorizontal: 14,
            }}>
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                backgroundColor: colors.surface2,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <Heart size={19} color={colors.muted} strokeWidth={1.8} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText style={{ fontSize: 14, fontWeight: '500', color: colors.ink }}>
                {t('settings.mature')}
              </AppText>
              <AppText style={{ fontSize: 12, color: colors.muted }}>
                {t('settings.matureDesc')}
              </AppText>
            </View>
            <Toggle value={mature} label={t('settings.mature')} onValueChange={setMature} />
          </View>
        </Group>

        <Group>
          <PressableScale
            scaleTo={0.99}
            onPress={() => router.push('/privacy')}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, paddingHorizontal: 14 }}>
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                backgroundColor: colors.surface2,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <ShieldCheck size={19} color={colors.muted} strokeWidth={1.8} />
            </View>
            <AppText style={{ flex: 1, fontSize: 14, fontWeight: '500', color: colors.ink }}>
              {t('settings.privacy')}
            </AppText>
            <ChevronRight size={17} color={colors.muted} />
          </PressableScale>
        </Group>

        <Group>
          <PressableScale
            scaleTo={0.99}
            onPress={() => {
              haptics.tap();
              resetAll();
            }}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, paddingHorizontal: 14 }}>
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                backgroundColor: colors.surface2,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <Trash2 size={19} color={colors.accent} strokeWidth={1.8} />
            </View>
            <AppText style={{ flex: 1, fontSize: 14, fontWeight: '500', color: colors.accent }}>
              {t('settings.reset')}
            </AppText>
          </PressableScale>
        </Group>
      </View>

      <AppText style={{ fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: 8 }}>
        Romantic Stories v{version}
      </AppText>
    </ScrollView>
  );
}