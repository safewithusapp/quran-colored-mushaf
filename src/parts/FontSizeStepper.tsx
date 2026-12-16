/**
 * 🔠 FontSizeStepper — أزرار تكبير وتصغير خط الآيات
 *
 *   [ أ− ]   ١١٥٪   [ أ+ ]   [عادي]
 *
 * الحجم يتحفظ في الجوال ويتغيّر في كل مكان فيه آيات (غير صفحة المصحف المطبوعة).
 */
import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme, useThemedStyles } from '@/theme';
import type { AppColorsType } from '@/theme/colors';
import { FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS } from '@/theme';
import { toArabicNumerals } from '@/theme/fonts';
import {
  stepVerseScale, scalePercent, MIN_VERSE_SCALE, MAX_VERSE_SCALE, DEFAULT_VERSE_SCALE,
} from '@/theme/verseScale';

export default function FontSizeStepper({ compact = false }: { compact?: boolean }) {
  const styles = useThemedStyles(makeStyles);
  const { verseScale, setVerseScale } = useTheme();
  const atMin = verseScale <= MIN_VERSE_SCALE;
  const atMax = verseScale >= MAX_VERSE_SCALE;

  return (
    <View style={[styles.row, compact && styles.rowCompact]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="كبّر الخط"
        disabled={atMax}
        onPress={() => setVerseScale(stepVerseScale(verseScale, 1))}
        hitSlop={8}
        style={({ pressed }: { pressed: boolean }) => [styles.btn, atMax && styles.disabled, pressed && styles.pressed]}
      >
        <Text style={[styles.btnText, styles.big]}>أ+</Text>
      </Pressable>

      <Text style={styles.percent} accessibilityLabel="حجم الخط">
        {toArabicNumerals(scalePercent(verseScale))}٪
      </Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="صغّر الخط"
        disabled={atMin}
        onPress={() => setVerseScale(stepVerseScale(verseScale, -1))}
        hitSlop={8}
        style={({ pressed }: { pressed: boolean }) => [styles.btn, atMin && styles.disabled, pressed && styles.pressed]}
      >
        <Text style={[styles.btnText, styles.small]}>أ−</Text>
      </Pressable>

      {verseScale !== DEFAULT_VERSE_SCALE && (
        <Pressable
          accessibilityRole="button"
          onPress={() => setVerseScale(DEFAULT_VERSE_SCALE)}
          hitSlop={8}
          style={({ pressed }: { pressed: boolean }) => [styles.reset, pressed && styles.pressed]}
        >
          <Text style={styles.resetText}>عادي</Text>
        </Pressable>
      )}
    </View>
  );
}

const makeStyles = (c: AppColorsType) => StyleSheet.create({
  row: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: SPACING.md },
  rowCompact: { gap: SPACING.sm },
  btn: {
    minWidth: 52,
    height: 44,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: c.gold,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.sm,
  },
  btnText: { color: c.textDark, fontWeight: FONT_WEIGHT.bold },
  big: { fontSize: FONT_SIZE.xl },
  small: { fontSize: FONT_SIZE.md },
  percent: { minWidth: 56, textAlign: 'center', fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold, color: c.goldDark },
  reset: { paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, borderRadius: RADIUS.md, backgroundColor: c.selected },
  resetText: { fontSize: FONT_SIZE.sm, color: c.textDark },
  disabled: { opacity: 0.35 },
  pressed: { opacity: 0.6 },
});
