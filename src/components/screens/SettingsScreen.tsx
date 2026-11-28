import Constants from 'expo-constants';
import { router } from 'expo-router';
import { ChevronRight, ShieldCheck, Sliders, Moon, Globe, Type, Trash2, Heart } from 'lucide-react-native';
import { ScrollView, View, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Appear } from '@/components/ui/reveal';
import { Segmented } from '@/components/ui/segmented';
import { Toggle } from '@/components/ui/toggle';
import { useI18n, type Language } from '@/i18n';
import { LANGUAGES } from '@/i18n/types';
import { useSettings, type ReaderFontSize } from '@/store/settings';
import { useTheme } from '@/theme/ThemeProvider';
import { haptics } from '@/lib/haptics';

function SettingRow({
  title,
  description,
  right,
}: {
  title: string;
  description?: string;
  right: React.ReactNode;
}) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14 }}>
      <View style={{ flex: 1, paddingRight: 12 }}>
        <AppText style={{ fontSize: 15, fontWeight: '700' }}>
          {title}
        </AppText>
        {description ? (
          <AppText style={{ fontSize: 12, marginTop: 2 }} tone="muted">
            {description}
          </AppText>
        ) : null}
      </View>
      {right}
    </View>
  );
}

export function SettingsScreen() {
  const { colors, isDark } = useTheme();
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
  const { t } = useI18n();
  const insets = useSafeAreaInsets();

  const version = Constants.expoConfig?.version ?? '1.0.0';

  const cardStyle = {
    borderRadius: 20,
    backgroundColor: isDark ? '#11141E' : '#FFFFFF',
    borderWidth: 1,
    borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
    paddingHorizontal: 16,
    marginBottom: 16,
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.paper }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        paddingTop: Math.max(insets.top, 16),
        paddingBottom: 150,
        paddingHorizontal: 20,
      }}>
      <Appear>
        <View style={{ marginBottom: 20 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <View
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: 'rgba(99, 102, 241, 0.2)',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <Sliders size={18} color={isDark ? '#A5B4FC' : '#4F46E5'} />
            </View>
            <AppText style={{ fontSize: 12, fontWeight: '800', color: isDark ? '#A5B4FC' : '#4F46E5', textTransform: 'uppercase', letterSpacing: 1 }}>
              Preferences
            </AppText>
          </View>
          <AppText style={{ fontSize: 26, fontWeight: '800', color: colors.ink, letterSpacing: -0.5 }}>
            {t('settings.title')}
          </AppText>
          <AppText style={{ fontSize: 13, color: colors.muted, marginTop: 2 }}>
            Personalize your reading theme, audio & language
          </AppText>
        </View>
      </Appear>

      {/* Theme */}
      <Appear delay={40}>
        <AppText style={{ fontSize: 12, fontWeight: '700', color: colors.muted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>
          {t('settings.appearance')}
        </AppText>
        <View style={cardStyle}>
          <Segmented
            className="my-3"
            value={theme}
            options={[
              { value: 'dark', label: 'Midnight Dark' },
              { value: 'light', label: 'Clean Light' },
              { value: 'system', label: 'System' },
            ]}
            onChange={setTheme}
          />
        </View>
      </Appear>

      {/* Language */}
      <Appear delay={60}>
        <AppText style={{ fontSize: 12, fontWeight: '700', color: colors.muted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>
          {t('settings.language')}
        </AppText>
        <View style={cardStyle}>
          <Segmented
            className="my-3"
            value={language}
            options={LANGUAGES.map((item) => ({ value: item.value, label: item.label }))}
            onChange={(next: Language) => setLanguage(next)}
          />
        </View>
      </Appear>

      {/* Reader Font Sizing */}
      <Appear delay={80}>
        <AppText style={{ fontSize: 12, fontWeight: '700', color: colors.muted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>
          Reader Font Sizing
        </AppText>
        <View style={cardStyle}>
          <Segmented
            className="my-3"
            value={readerFontSize}
            options={[
              { value: 'normal', label: 'Standard (16px)' },
              { value: 'large', label: 'Comfort (18px)' },
              { value: 'xlarge', label: 'Large (20px)' },
            ]}
            onChange={(val: string) => setReaderFontSize(val as ReaderFontSize)}
          />
        </View>
      </Appear>

      {/* Preferences */}
      <Appear delay={100}>
        <AppText style={{ fontSize: 12, fontWeight: '700', color: colors.muted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>
          {t('settings.preferences')}
        </AppText>
        <View style={cardStyle}>
          <SettingRow
            title={t('settings.haptics')}
            description={t('settings.hapticsDesc')}
            right={<Toggle value={hapticsOn} label={t('settings.haptics')} onValueChange={setHaptics} />}
          />
          <View style={{ height: 1, backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }} />
          <SettingRow
            title={t('settings.mature')}
            description={t('settings.matureDesc')}
            right={<Toggle value={mature} label={t('settings.mature')} onValueChange={setMature} />}
          />
          <View style={{ height: 1, backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }} />
          <PressableScale
            accessibilityRole="button"
            scaleTo={0.98}
            onPress={() => router.push('/privacy')}
            style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 14 }}>
            <ShieldCheck size={18} color={isDark ? '#A5B4FC' : '#4F46E5'} />
            <AppText style={{ flex: 1, fontSize: 15, fontWeight: '700', marginLeft: 10 }}>
              {t('settings.privacy')}
            </AppText>
            <ChevronRight size={18} color={colors.muted} />
          </PressableScale>
        </View>
      </Appear>

      {/* Version Note */}
      <Appear delay={120}>
        <AppText style={{ fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: 12 }}>
          Story App 2 v{version} · 55 Stories Bundled Offline
        </AppText>
      </Appear>
    </ScrollView>
  );
}
