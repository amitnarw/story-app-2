import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, useWindowDimensions, View, type ScrollViewInstance } from 'react-native';
import { useIsFocused } from 'expo-router';

import { hasInterstitialTrigger, useInterstitial } from '@/ads/adManager';
import { adConfig } from '@/ads/config';
import { TabBar } from '@/components/nav/tab-bar';
import { HomeScreen } from '@/components/screens/HomeScreen';
import { ShelfScreen } from '@/components/screens/ShelfScreen';
import { SettingsScreen } from '@/components/screens/SettingsScreen';
import { Screen } from '@/components/ui/screen';
import { useUIStore, type TabIndex } from '@/store/ui';

export default function TabsPagerScreen() {
  const { width } = useWindowDimensions();
  const pagerRef = useRef<ScrollViewInstance | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const setActiveTab = useUIStore((state) => state.setActiveTab);
  const interstitialRequestId = useUIStore((state) => state.interstitialRequestId);
  const interstitialHandledId = useUIStore((state) => state.interstitialHandledId);
  const markInterstitialHandled = useUIStore((state) => state.markInterstitialHandled);
  const { show } = useInterstitial({ firstOpen: false });
  const isFocused = useIsFocused();

  // Natural break interstitial
  useEffect(() => {
    if (interstitialRequestId === 0) return;
    if (interstitialRequestId === interstitialHandledId) return;
    if (activeIndex !== 0) return;
    if (!isFocused) return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;

    const tryShow = () => {
      if (cancelled) return;
      if (!hasInterstitialTrigger()) {
        attempts += 1;
        if (attempts <= 5) {
          timer = setTimeout(tryShow, 1000);
        }
        return;
      }
      markInterstitialHandled(interstitialRequestId);
      const zone = adConfig.zones.interstitial;
      if (zone) void show(zone);
    };

    timer = setTimeout(tryShow, 400);
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [
    interstitialRequestId,
    interstitialHandledId,
    activeIndex,
    isFocused,
    markInterstitialHandled,
    show,
  ]);

  const onChangeTab = useCallback(
    (index: number) => {
      if (index < 0 || index > 2) return;
      setActiveTab(index as TabIndex);
      pagerRef.current?.scrollTo({ x: index * width, animated: true });
    },
    [width, setActiveTab],
  );

  const onPagerScroll = useCallback(
    (event: { nativeEvent: { contentOffset: { x: number } } }) => {
      const idx = Math.round(event.nativeEvent.contentOffset.x / width);
      if (idx >= 0 && idx <= 2) {
        setActiveTab(idx as TabIndex);
      }
      setActiveIndex((prev) => (prev === idx ? prev : idx));
    },
    [width, setActiveTab],
  );

  const homeRequestId = useUIStore((state) => state.homeRequestId);

  useEffect(() => {
    if (homeRequestId === 0) return;
    pagerRef.current?.scrollTo({ x: 0, animated: true });
  }, [homeRequestId]);

  return (
    <Screen edges={['top', 'left', 'right']} gradient={false} className="flex-1">
      <ScrollView
        ref={pagerRef}
        horizontal
        pagingEnabled
        nestedScrollEnabled
        className="flex-1"
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={onPagerScroll as never}
        onMomentumScrollEnd={onPagerScroll as never}>
        <View style={{ width }}>
          <HomeScreen />
        </View>
        <View style={{ width }}>
          <ShelfScreen />
        </View>
        <View style={{ width }}>
          <SettingsScreen />
        </View>
      </ScrollView>

      <TabBar activeIndex={activeIndex} onChangeTab={onChangeTab} />
    </Screen>
  );
}
