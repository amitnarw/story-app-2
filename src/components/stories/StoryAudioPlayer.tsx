import { useCallback, useEffect, useRef, useState } from 'react';
import { PanResponder, View } from 'react-native';
import type { AudioSource } from 'expo-audio';
import {
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from 'expo-audio';
import { Pause, Play, Headphones } from 'lucide-react-native';

import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { useSettings } from '@/store/settings';
import { useTheme } from '@/theme/ThemeProvider';
import { haptics } from '@/lib/haptics';

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const minutes = Math.floor(total / 60);
  return `${minutes}:${String(total % 60).padStart(2, '0')}`;
}

type StoryAudioPlayerProps = {
  source: AudioSource;
  locked: boolean;
  onRequestUnlock: () => void;
};

export function StoryAudioPlayer({
  source,
  locked,
  onRequestUnlock,
}: StoryAudioPlayerProps) {
  const { colors } = useTheme();
  const language = useSettings((state) => state.language);

  const player = useAudioPlayer(source, { updateInterval: 250 });
  const status = useAudioPlayerStatus(player);

  const [trackWidth, setTrackWidth] = useState(0);
  const [scrub, setScrub] = useState<number | null>(null);
  const scrubRef = useRef<number | null>(null);
  const wasPlayingRef = useRef(false);
  const trackWidthRef = useRef(0);
  const durationRef = useRef(0);
  const statusPlayingRef = useRef(false);
  const seekToRef = useRef<(seconds: number, resume?: boolean) => void>(() => {});
  const pendingPlayRef = useRef(false);

  const duration = Number.isFinite(status.duration) ? status.duration : 0;
  const position = scrub ?? status.currentTime;
  const ratio = duration > 0 ? Math.min(1, Math.max(0, position / duration)) : 0;

  const audioTitle =
    language === 'en'
      ? 'Voice Story Narration'
      : language === 'hinglish'
      ? 'Aawaz mein Suniye'
      : 'आवाज़ में कहानी सुनें';

  const playBtnText = status.playing
    ? language === 'en'
      ? 'Pause Audio'
      : 'ऑडियो रोकें'
    : language === 'en'
    ? 'Play Audio'
    : 'ऑडियो चलाएँ';

  useEffect(() => {
    void setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: false,
      interruptionMode: 'doNotMix',
    }).catch(() => {});
  }, []);

  const seekTo = useCallback(
    (seconds: number, resume = false) => {
      void player
        .seekTo(seconds)
        .then(() => {
          if (resume) player.play();
        })
        .catch(() => {});
    },
    [player],
  );

  useEffect(() => {
    trackWidthRef.current = trackWidth;
  }, [trackWidth]);
  useEffect(() => {
    durationRef.current = duration;
  }, [duration]);
  useEffect(() => {
    statusPlayingRef.current = status.playing;
  }, [status.playing]);
  useEffect(() => {
    seekToRef.current = seekTo;
  }, [seekTo]);

  const toggle = useCallback(() => {
    haptics.tap();
    if (status.playing) {
      player.pause();
      return;
    }
    if (locked) {
      pendingPlayRef.current = true;
      onRequestUnlock();
      return;
    }
    if (status.didJustFinish || (duration > 0 && status.currentTime >= duration - 0.2)) {
      void seekTo(0, true);
      return;
    }
    player.play();
  }, [player, seekTo, locked, onRequestUnlock, status.playing, status.didJustFinish, status.currentTime, duration]);

  useEffect(() => {
    if (locked || !pendingPlayRef.current) return;
    pendingPlayRef.current = false;
    player.play();
  }, [locked, player]);

  const commitSeek = useCallback(() => {
    const value = scrubRef.current;
    const shouldResume = wasPlayingRef.current;
    scrubRef.current = null;
    wasPlayingRef.current = false;
    setScrub(null);
    if (value === null) return;
    void seekToRef.current(value, shouldResume);
  }, []);

  const [responder, setResponder] = useState<any>(null);

  useEffect(() => {
    const r = PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (event) => {
        const tw = trackWidthRef.current;
        const dur = durationRef.current;
        if (tw <= 0 || dur <= 0) return;
        wasPlayingRef.current = statusPlayingRef.current;
        player.pause();
        const target = (Math.max(0, Math.min(tw, event.nativeEvent.locationX)) / tw) * dur;
        scrubRef.current = target;
        setScrub(target);
      },
      onPanResponderMove: (event) => {
        const tw = trackWidthRef.current;
        const dur = durationRef.current;
        if (tw <= 0 || dur <= 0) return;
        const target = (Math.max(0, Math.min(tw, event.nativeEvent.locationX)) / tw) * dur;
        scrubRef.current = target;
        setScrub(target);
      },
      onPanResponderRelease: () => commitSeek(),
      onPanResponderTerminate: () => commitSeek(),
    });
    setResponder(r);
  }, [player, commitSeek]);

  return (
    <View
      style={{
        borderRadius: 18,
        backgroundColor: colors.surface2,
        padding: 16,
        marginBottom: 20,
      }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Headphones size={18} color={colors.accent} strokeWidth={2.2} />
          <AppText style={{ fontSize: 14, fontWeight: '800', color: colors.ink }}>
            {audioTitle}
          </AppText>
        </View>
        <AppText style={{ fontSize: 12, fontWeight: '600', color: colors.accent }}>
          {formatTime(position)} / {formatTime(duration)}
        </AppText>
      </View>

      {/* Progress Track */}
      <View
        {...(responder?.panHandlers ?? {})}
        onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
        style={{ height: 26, justifyContent: 'center', marginBottom: 8 }}>
        <View
          pointerEvents="none"
          style={{
            height: 6,
            width: '100%',
            borderRadius: 3,
            backgroundColor: colors.surface3,
            overflow: 'hidden',
          }}>
          <View
            style={{
              width: `${ratio * 100}%`,
              height: '100%',
              backgroundColor: colors.accent,
              borderRadius: 3,
            }}
          />
        </View>
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: `${ratio * 100}%`,
            marginLeft: -8,
            width: 16,
            height: 16,
            borderRadius: 8,
            backgroundColor: colors.accent,
          }}
        />
      </View>

      {/* Big Play / Pause Button with Text */}
      <PressableScale
        scaleTo={0.96}
        onPress={toggle}
        style={{
          backgroundColor: colors.accent,
          borderRadius: 14,
          paddingVertical: 12,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
        }}>
        {status.playing ? (
          <Pause size={20} color="#FFFFFF" fill="#FFFFFF" />
        ) : (
          <Play size={20} color="#FFFFFF" fill="#FFFFFF" style={{ marginLeft: 2 }} />
        )}
        <AppText style={{ fontSize: 15, fontWeight: '800', color: '#FFFFFF' }}>
          {playBtnText}
        </AppText>
      </PressableScale>
    </View>
  );
}
