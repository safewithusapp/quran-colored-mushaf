/**
 * 🎚️ PageScrubber — شريط أسفل المصحف:
 *   - تسحب على الشريط وتشوف رقم الصفحة واسم السورة، وتفلت فينتقل المصحف لها
 *   - زر ↩ يرجعك للصفحة اللي كنت فيها قبل آخر انتقال بالشريط
 */
import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, GestureResponderEvent, LayoutChangeEvent } from 'react-native';
import type { AppColorsType } from '@/theme/colors';
import { useThemedStyles, FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS } from '@/theme';
import { toArabicNumerals } from '@/theme/fonts';
import { pageFromPosition, positionFromPage } from '@/quran/pageScrub';

interface Props {
  page: number;
  totalPages: number;
  /** اسم السورة في صفحة معيّنة (للفقاعة أثناء السحب) */
  surahNameForPage: (page: number) => string;
  onSeek: (page: number) => void;
  /** الصفحة اللي يرجع لها زر ↩ (لو فيه) */
  returnPage: number | null;
  onReturn: () => void;
}

const THUMB = 44;

export default function PageScrubber({ page, totalPages, surahNameForPage, onSeek, returnPage, onReturn }: Props) {
  const styles = useThemedStyles(makeStyles);
  const [width, setWidth] = useState(0);
  const [dragPage, setDragPage] = useState<number | null>(null);

  const track = Math.max(0, width - THUMB);
  const shown = dragPage ?? page;
  const pageAt = (e: GestureResponderEvent) => pageFromPosition(e.nativeEvent.locationX - THUMB / 2, track, totalPages);

  return (
    <View style={styles.bar}>
      {returnPage !== null && returnPage !== page ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`ارجع للصفحة ${returnPage}`}
          onPress={onReturn}
          hitSlop={8}
          style={({ pressed }: { pressed: boolean }) => [styles.returnBtn, pressed && styles.pressed]}
        >
          <Text style={styles.returnIcon}>↩</Text>
          <Text style={styles.returnText}>{toArabicNumerals(returnPage)}</Text>
        </Pressable>
      ) : (
        <View style={styles.returnBtn}>
          <Text style={styles.pageNow}>{toArabicNumerals(page)}</Text>
        </View>
      )}

      <View
        style={styles.track}
        onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={(e: GestureResponderEvent) => setDragPage(pageAt(e))}
        onResponderMove={(e: GestureResponderEvent) => setDragPage(pageAt(e))}
        onResponderRelease={(e: GestureResponderEvent) => {
          const target = pageAt(e);
          setDragPage(null);
          if (target !== page) onSeek(target);
        }}
        onResponderTerminate={() => setDragPage(null)}
        accessibilityRole="adjustable"
        accessibilityLabel="شريط الصفحات"
        accessibilityValue={{ min: 1, max: totalPages, now: page }}
      >
        <View style={styles.rail} pointerEvents="none" />
        {width > 0 && (
          <View pointerEvents="none" style={[styles.thumb, { left: positionFromPage(shown, track, totalPages) }]} />
        )}
      </View>

      {dragPage !== null && width > 0 && (
        <View pointerEvents="none" style={styles.bubble}>
          <Text style={styles.bubbleText}>
            صفحة {toArabicNumerals(dragPage)} · {surahNameForPage(dragPage)}
          </Text>
        </View>
      )}
    </View>
  );
}

const makeStyles = (c: AppColorsType) => StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: c.backgroundCard,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: c.cardBorder,
  },
  track: { flex: 1, height: 40, justifyContent: 'center' },
  rail: { height: 8, borderRadius: 4, backgroundColor: c.cardBorder },
  thumb: { position: 'absolute', width: THUMB, height: 20, borderRadius: 10, backgroundColor: c.gold },
  returnBtn: { minWidth: 48, alignItems: 'center', justifyContent: 'center' },
  returnIcon: { fontSize: FONT_SIZE.lg, color: c.gold, fontWeight: FONT_WEIGHT.bold },
  returnText: { fontSize: FONT_SIZE.xs, color: c.gold, fontWeight: FONT_WEIGHT.bold },
  pageNow: { fontSize: FONT_SIZE.sm, color: c.textMuted },
  pressed: { opacity: 0.6 },
  bubble: {
    position: 'absolute',
    bottom: '100%',
    alignSelf: 'center',
    left: 0,
    right: 0,
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  bubbleText: {
    backgroundColor: c.background,
    color: c.textLight,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.bold,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
  },
});
