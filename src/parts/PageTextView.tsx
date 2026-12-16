/**
 * 🔠 PageTextView — وضع «النص» داخل المصحف: آيات نفس الصفحة بالحجم اللي يختاره القارئ
 *
 *   [ أ− ]  ١٣٠٪  [ أ+ ]
 *   ── سورة آل عمران ──
 *   (البسملة من النص المفحوص)
 *   نص الآية ﴿١﴾ نص الآية ﴿٢﴾ …
 *   [الصفحة السابقة]  صفحة ٥٠  [الصفحة التالية]
 *
 * النص من quran-text.json المفحوص فقط. اضغط على آية عشان تلوّنها.
 * صفحة المصحف المطبوعة ما تتغيّر: هذا عرض ثاني لنفس الآيات.
 */
import React from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useTheme, useThemedStyles } from '@/theme';
import type { AppColorsType } from '@/theme/colors';
import { FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS, LINE_HEIGHT } from '@/theme';
import { QURAN_FONT, toArabicNumerals } from '@/theme/fonts';
import { scaled } from '@/theme/verseScale';
import { BASMALA_TEXT, getChapter } from '@/quran/verseService';
import { getPageSections } from '@/quran/pageVerses';
import { needsBasmalaHeader } from '@/quran/pageText';
import { HIGHLIGHT_INK } from '@/quran/mushaf/hostPage';
import FontSizeStepper from '@/parts/FontSizeStepper';

interface Props {
  page: number;
  totalPages: number;
  /** ألوان الآيات: "سورة:آية" → لون */
  highlights: Record<string, string>;
  /** الآيات اللي عليها ملاحظة: "سورة:آية" */
  notes: string[];
  onVersePress: (sura: number, aya: number) => void;
  onPageChange: (page: number) => void;
}

export default function PageTextView({ page, totalPages, highlights, notes, onVersePress, onPageChange }: Props) {
  const styles = useThemedStyles(makeStyles);
  const { verseScale, colors } = useTheme();
  const sections = getPageSections(page);
  const noteSet = new Set(notes);
  const size = { fontSize: scaled(FONT_SIZE.verse, verseScale), lineHeight: scaled(LINE_HEIGHT.verse, verseScale) };

  return (
    <View style={styles.root}>
      <View style={styles.toolbar}>
        <FontSizeStepper compact />
      </View>

      <ScrollView key={page} contentContainerStyle={styles.content}>
        {sections.map((section) => (
          <View key={`${section.surahId}:${section.verses[0].v}`}>
            {section.startsSurah && (
              <>
                <Text style={styles.surahTitle}>سورة {getChapter(section.surahId)?.name ?? ''}</Text>
                {needsBasmalaHeader(section.surahId) && (
                  <Text style={[styles.basmala, size]}>{BASMALA_TEXT}</Text>
                )}
              </>
            )}
            <Text style={[styles.verses, size]}>
              {section.verses.map((r) => {
                const key = `${r.s}:${r.v}`;
                const color = highlights[key];
                return (
                  <Text
                    key={key}
                    onPress={() => onVersePress(r.s, r.v)}
                    accessibilityRole="button"
                    style={[
                      color ? { backgroundColor: color, color: HIGHLIGHT_INK } : null,
                      noteSet.has(key) ? styles.noted : null,
                    ]}
                  >
                    {r.t}
                    <Text style={[styles.marker, color ? { color: HIGHLIGHT_INK } : null]}> ﴿{toArabicNumerals(r.v)}﴾ </Text>
                  </Text>
                );
              })}
            </Text>
          </View>
        ))}

        <View style={styles.nav}>
          <Pressable
            accessibilityRole="button"
            disabled={page <= 1}
            onPress={() => onPageChange(page - 1)}
            style={({ pressed }: { pressed: boolean }) => [styles.navBtn, page <= 1 && styles.disabled, pressed && styles.pressed]}
          >
            <Text style={styles.navText}>الصفحة السابقة</Text>
          </Pressable>
          <Text style={[styles.pageNum, { color: colors.textMuted }]}>صفحة {toArabicNumerals(page)}</Text>
          <Pressable
            accessibilityRole="button"
            disabled={page >= totalPages}
            onPress={() => onPageChange(page + 1)}
            style={({ pressed }: { pressed: boolean }) => [styles.navBtn, page >= totalPages && styles.disabled, pressed && styles.pressed]}
          >
            <Text style={styles.navText}>الصفحة التالية</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const makeStyles = (c: AppColorsType) => StyleSheet.create({
  root: { flex: 1, backgroundColor: c.backgroundLight },
  toolbar: {
    paddingVertical: SPACING.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: c.separator,
    backgroundColor: c.backgroundCard,
  },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  surahTitle: {
    textAlign: 'center',
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: c.goldDark,
    borderWidth: 1,
    borderColor: c.gold,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.sm,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
  },
  basmala: {
    fontFamily: QURAN_FONT,
    textAlign: 'center',
    color: c.textVerse,
    writingDirection: 'rtl',
    marginBottom: SPACING.sm,
  },
  verses: {
    fontFamily: QURAN_FONT,
    textAlign: 'justify',
    writingDirection: 'rtl',
    color: c.textVerse,
  },
  marker: { color: c.goldDark },
  noted: { textDecorationLine: 'underline', textDecorationStyle: 'dotted', textDecorationColor: c.gold },
  nav: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.xl,
    gap: SPACING.sm,
  },
  navBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: c.gold,
  },
  navText: { fontSize: FONT_SIZE.sm, color: c.textDark },
  pageNum: { fontSize: FONT_SIZE.sm },
  disabled: { opacity: 0.35 },
  pressed: { opacity: 0.6 },
});
