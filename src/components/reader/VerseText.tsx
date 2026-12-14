/**
 * 📖 VerseText — نص المصحف بالخط العثماني الرسمي
 *
 * الشكل المطلوب (مثل المصحف المطبوع بالضبط):
 * ═══════════════════════════════════════════════════
 *   الٓمٓ ۝١ ذَٰلِكَ ٱلۡكِتَٰبُ لَا رَيۡبَۛ فِيهِۛ هُدٗى لِّلۡمُتَّقِينَ ۝٢
 *   ٱلَّذِينَ يُؤۡمِنُونَ بِٱلۡغَيۡبِ وَيُقِيمُونَ ٱلصَّلَوٰةَ ۝٣
 * ═══════════════════════════════════════════════════
 *
 * 🖌️ الخط: QMH New Madina (من مكتبة quran-madina-html، نفس مصدر النص)
 * 🔮 رقم الآية: رمز ۝ + الرقم → الخط يرسمه داخل دائرة مزخرفة
 * 🎨 التظليل: الضغط على أي آية يفتح لوحة الألوان
 */
import React, { useCallback } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme';
import { QURAN_FONT, MUSHAF_TEXT, ayahMark } from '@/theme/fonts';
import type { VerseRecord } from '@/services/verseService';

// ═══════════════════════════════
// الأنواع
// ═══════════════════════════════

export interface HighlightColors {
  [verseKey: string]: string | undefined; // 'سورة:آية' → لون HEX
}

interface Props {
  verses: VerseRecord[];
  surahId: number;
  highlightColors: HighlightColors;
  selectedVerseNum: number | null;
  onVersePress: (verseNum: number) => void;
}

/** مفتاح التظليل لآية معينة */
function verseKey(surahId: number, verseNum: number): string {
  return `${surahId}:${verseNum}`;
}

/**
 * 🧹 ينظّف نص الآية
 * بعض الآيات في البيانات تبدأ بالبسملة مدموجة — نحذفها
 * لأن البسملة تُعرض منفصلة فوق السورة
 */
const BASMALA = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ';
const BASMALA_ALT = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';

function cleanVerseText(text: string, surahId: number, verseNum: number): string {
  // الفاتحة: البسملة آية كاملة — نتركها
  if (surahId === 1) return text;
  // باقي السور: نحذف البسملة من أول آية
  if (verseNum === 1) {
    for (const b of [BASMALA, BASMALA_ALT]) {
      if (text.startsWith(b)) return text.slice(b.length).trim();
    }
  }
  return text;
}

// ═══════════════════════════════
// المكوّن
// ═══════════════════════════════

export default function VerseText({
  verses,
  surahId,
  highlightColors,
  selectedVerseNum,
  onVersePress,
}: Props) {
  const { colors } = useTheme();

  const handlePress = useCallback(
    (verseNum: number) => onVersePress(verseNum),
    [onVersePress],
  );

  return (
    <View style={styles.container}>
      {/* فقرة واحدة متواصلة — النص يسري من اليمين لليسار بلا انقطاع */}
      <Text style={[styles.page, { color: colors.textDark }]}>
        {verses.map((verse) =>
          renderVerse({
            key: verseKey(surahId, verse.v),
            verse,
            text: cleanVerseText(verse.t, surahId, verse.v),
            bgColor: highlightColors[verseKey(surahId, verse.v)],
            isSelected: selectedVerseNum === verse.v,
            colors,
            onPress: handlePress,
          }),
        )}
      </Text>
    </View>
  );
}

// ═══════════════════════════════
// رسم آية واحدة داخل النص المتواصل
// (دالة عادية — لتجنّب مشكلة key prop في TypeScript)
// ═══════════════════════════════

interface RenderVerseOptions {
  key: string;
  verse: VerseRecord;
  text: string;
  bgColor: string | undefined;
  isSelected: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  colors: any;
  onPress: (verseNum: number) => void;
}

function renderVerse({
  key,
  verse,
  text,
  bgColor,
  isSelected,
  colors,
  onPress,
}: RenderVerseOptions) {
  // لون التظليل: المحفوظ أولاً، ثم لون الاختيار المؤقت
  const background = bgColor
    ? `${bgColor}44`
    : isSelected
      ? `${colors.gold}30`
      : undefined;

  return (
    <Text
      key={key}
      onPress={() => onPress(verse.v)}
      style={background ? { backgroundColor: background } : undefined}
    >
      {/* نص الآية بالخط العثماني */}
      <Text style={styles.verse}>{text}</Text>
      {/* 🔮 رقم الآية — الخط يرسمه داخل دائرة مزخرفة */}
      <Text style={[styles.ayahMark, { color: colors.gold }]}>
        {` ${ayahMark(verse.v)} `}
      </Text>
    </Text>
  );
}

// ═══════════════════════════════
// الأنماط
// ═══════════════════════════════

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,  // هامش جانبي أوسع مثل المصحف
    paddingVertical: 12,
  },
  page: {
    fontFamily: QURAN_FONT,
    fontSize: MUSHAF_TEXT.fontSize,
    lineHeight: MUSHAF_TEXT.lineHeight,
    textAlign: 'justify',       // محاذاة كاملة مثل الصفحة المطبوعة ✨
    writingDirection: 'rtl',
  },
  verse: {
    fontFamily: QURAN_FONT,
    fontSize: MUSHAF_TEXT.fontSize,
    lineHeight: MUSHAF_TEXT.lineHeight,
  },
  ayahMark: {
    fontFamily: QURAN_FONT,
    fontSize: MUSHAF_TEXT.ayahMarkSize,
    lineHeight: MUSHAF_TEXT.lineHeight,
  },
});
