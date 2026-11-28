import { useWindowDimensions, View } from 'react-native';
import { Image } from 'expo-image';

import { AppText } from '@/components/ui/app-text';
import { layout } from '@/theme/scale';
import { cn } from '@/lib/cn';
import { useImageSize } from '@/lib/use-image-size';
import { useTheme } from '@/theme/ThemeProvider';
import { useSettings } from '@/store/settings';

type ParagraphProps = {
  text: string;
  dropCap?: boolean;
  className?: string;
};

const COMBINING = /[\p{Mn}\p{Mc}\p{Me}]/u;
const VIRAMA = 0x094d;

/**
 * The first grapheme-ish cluster of a string: base character plus any
 * combining marks (matras, nukta), and — when it ends on a virama — the
 * rest of the consonant cluster. This is what a drop cap must swallow so
 * the remainder still renders as valid script: "ट्रेन" → "ट्रे" + "न...".
 */
function firstCluster(text: string): string {
  if (text.length === 0) return '';
  let i = 1;
  while (i < text.length && COMBINING.test(text[i])) i += 1;
  while (text.charCodeAt(i - 1) === VIRAMA && i < text.length) {
    i += 1;
    while (i < text.length && COMBINING.test(text[i])) i += 1;
  }
  return text.slice(0, i);
}

export function ParagraphBlock({ text, dropCap, className }: ParagraphProps) {
  const { colors } = useTheme();
  const readerFontSize = useSettings((state) => state.readerFontSize);

  const fontStyle =
    readerFontSize === 'xlarge'
      ? { fontSize: 22, lineHeight: 36 }
      : readerFontSize === 'large'
        ? { fontSize: 19, lineHeight: 32 }
        : { fontSize: 17, lineHeight: 28 };

  if (dropCap) {
    const first = firstCluster(text);
    const rest = text.slice(first.length);
    return (
      <View className={cn('flex-row gap-2.5 mb-6 items-start', className)}>
        <View
          style={{
            backgroundColor: colors.surface2,
            borderColor: colors.clay,
            borderWidth: 1,
            borderRadius: 12,
            paddingHorizontal: 12,
            paddingVertical: 4,
            marginTop: 2,
            shadowColor: '#000',
            shadowOpacity: 0.08,
            shadowOffset: { width: 0, height: 2 },
            shadowRadius: 4,
            elevation: 2,
          }}>
          <AppText
            variant="display"
            font="display-bold"
            className="text-[44px] leading-none"
            style={{ color: colors.clay }}
          >
            {first}
          </AppText>
        </View>
        <AppText
          variant="body"
          tone="soft"
          className="flex-1"
          style={fontStyle}>
          {rest}
        </AppText>
      </View>
    );
  }

  return (
    <AppText
      variant="body"
      tone="soft"
      className={cn('mb-6', className)}
      style={fontStyle}>
      {text}
    </AppText>
  );
}

type HeadingProps = {
  text: string;
  className?: string;
};

export function HeadingBlock({ text, className }: HeadingProps) {
  const { colors } = useTheme();
  return (
    <View className={cn('mb-6 mt-8 items-center', className)}>
      <View className="flex-row items-center gap-3 w-full">
        <View className="flex-1 h-px" style={{ backgroundColor: colors.line }} />
        <AppText
          variant="headline"
          tone="ink"
          className="text-[20px] font-display-semibold px-2 text-center"
        >
          {text}
        </AppText>
        <View className="flex-1 h-px" style={{ backgroundColor: colors.line }} />
      </View>
    </View>
  );
}

type ImageBlockProps = {
  source: any;
  alt: string;
  className?: string;
};

export function ImageBlock({ source, alt, className }: ImageBlockProps) {
  const { colors } = useTheme();
  const { size } = useImageSize(source);
  const { width: screenW } = useWindowDimensions();
  const ratio = size.ratio > 0 && isFinite(size.ratio) ? size.ratio : 16 / 9;
  const contentW = Math.min(screenW, layout.maxWidth) - 40;
  const width = Math.max(0, contentW);
  const height = width > 0 ? width / ratio : 0;

  return (
    <View className={cn('w-full mb-8 items-center', className)}>
      {width > 0 ? (
        <View
          style={{
            width,
            padding: 4,
            borderRadius: 22,
            backgroundColor: colors.surface2,
            borderWidth: 1,
            borderColor: colors.line,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.12,
            shadowRadius: 10,
            elevation: 4,
          }}>
          <Image
            source={source as any}
            style={{ width: width - 8, height: (width - 8) / ratio, borderRadius: 18 }}
            contentFit="cover"
            accessibilityLabel={alt}
          />
        </View>
      ) : null}
    </View>
  );
}

type QuoteBlockProps = {
  text: string;
  cite?: string;
  className?: string;
};

export function QuoteBlock({ text, cite, className }: QuoteBlockProps) {
  const { colors } = useTheme();
  return (
    <View
      className={cn('my-8 pl-5 pr-4 py-4 rounded-r-2xl border-l-4', className)}
      style={{
        backgroundColor: colors.surface2,
        borderLeftColor: colors.clay,
      }}>
      <AppText
        variant="quote"
        tone="ink"
        className="max-w-[560px] text-[17px] leading-relaxed italic">
        “{text}”
      </AppText>
      {cite && (
        <AppText variant="small" tone="muted" className="mt-2 text-right">
          — {cite}
        </AppText>
      )}
    </View>
  );
}

export function DividerBlock({ className }: { className?: string }) {
  const { colors } = useTheme();
  return (
    <View className={cn('my-8 items-center justify-center flex-row gap-3', className)}>
      <View className="w-12 h-px" style={{ backgroundColor: colors.line }} />
      <AppText variant="caption" tone="muted" className="text-[13px] tracking-widest opacity-80">
        ✦  ❦  ✦
      </AppText>
      <View className="w-12 h-px" style={{ backgroundColor: colors.line }} />
    </View>
  );
}

export function StoryBlock({ block }: { block: any }) {
  if (block.kind === 'paragraph') {
    return <ParagraphBlock text={block.text} dropCap={block.dropCap} />;
  }
  if (block.kind === 'heading') {
    return <HeadingBlock text={block.text} />;
  }
  if (block.kind === 'image') {
    return <ImageBlock source={block.source} alt={block.alt} />;
  }
  if (block.kind === 'quote') {
    return <QuoteBlock text={block.text} cite={block.cite} />;
  }
  if (block.kind === 'divider') {
    return <DividerBlock />;
  }
  return null;
}
