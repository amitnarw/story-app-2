import { View } from 'react-native';
import { router } from 'expo-router';
import { Sparkles } from 'lucide-react-native';
import { Check } from 'lucide-react-native';

import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Screen } from '@/components/ui/screen';
import { useI18n, type Language } from '@/i18n';
import { LANGUAGES } from '@/i18n/types';
import { useSettings } from '@/store/settings';
import { useTheme } from '@/theme/ThemeProvider';
import { APP_NAME } from '@/config/branding';
import { haptics } from '@/lib/haptics';

export default function GetInScreen() {
  const enter = useSettings((state) => state.enter);
  const language = useSettings((state) => state.language);
  const setLanguage = useSettings((state) => state.setLanguage);
  const { t } = useI18n();
  const { colors } = useTheme();

  const start = () => {
    enter();
    router.replace('/home');
  };

  return (
    <Screen edges={['top', 'bottom', 'left', 'right']} padded>
      <View style={{ flex: 1, backgroundColor: colors.ink, borderRadius: 28, padding: 24, justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Sparkles size={24} color="#FFFFFF" strokeWidth={1.5} />
          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.accent }} />
        </View>

        <View>
          <AppText style={{ fontSize: 13, fontWeight: '500', color: 'rgba(255,255,255,0.6)', letterSpacing: 1 }}>
            {t('onboarding.eyebrow')}
          </AppText>
          <AppText style={{ fontSize: 34, fontWeight: '500', color: '#FFFFFF', marginTop: 16, lineHeight: 42 }}>
            {APP_NAME}
          </AppText>
          <AppText style={{ fontSize: 15, color: 'rgba(255,255,255,0.75)', marginTop: 12, lineHeight: 22 }}>
            {t('onboarding.tagline')}
          </AppText>
        </View>

        <View>
          <AppText style={{ fontSize: 12, fontWeight: '500', color: 'rgba(255,255,255,0.55)', marginBottom: 10 }}>
            {t('settings.language')}
          </AppText>
          <View
            style={{
              borderRadius: 18,
              backgroundColor: 'rgba(255,255,255,0.08)',
              padding: 6,
              marginBottom: 20,
            }}>
            {LANGUAGES.map((item) => {
              const active = language === item.value;
              return (
                <PressableScale
                  key={item.value}
                  scaleTo={0.99}
                  onPress={() => {
                    haptics.tap();
                    setLanguage(item.value as Language);
                  }}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingVertical: 12,
                    paddingHorizontal: 12,
                    borderRadius: 12,
                    backgroundColor: active ? 'rgba(255,255,255,0.14)' : 'transparent',
                  }}>
                  <AppText style={{ flex: 1, fontSize: 14, color: active ? '#FFFFFF' : 'rgba(255,255,255,0.7)' }}>
                    {item.label}
                  </AppText>
                  {active ? <Check size={17} color={colors.accent} /> : null}
                </PressableScale>
              );
            })}
          </View>

          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={t('onboarding.getStarted')}
            scaleTo={0.98}
            onPress={start}
            style={{
              height: 52,
              borderRadius: 14,
              backgroundColor: colors.accent,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <AppText style={{ fontSize: 15, fontWeight: '600', color: colors.accentOn }}>
              {t('onboarding.getStarted')}
            </AppText>
          </PressableScale>

          <AppText style={{ fontSize: 11, color: 'rgba(255,255,255,0.45)', textAlign: 'center', marginTop: 12 }}>
            {t('onboarding.caption')}
          </AppText>
        </View>
      </View>
    </Screen>
  );
}