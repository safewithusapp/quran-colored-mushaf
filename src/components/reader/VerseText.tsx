/**
 * 📖 VerseText — عرض الآيات بشكل متواصل مع أرقام دائرية زخرفية
 *
 * الشكل المطلوب:
 * ════════════════════════════════════════════
 *  بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ ﴿١﴾ ٱلۡحَمۡدُ لِلَّهِ
 *  رَبِّ ٱلۡعَٰلَمِينَ ﴿٢﴾ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ ﴿٣﴾
 * ════════════════════════════════════════════
 *
 * الآليّة:
 * - النص يسري من اليمين لليسار (RTL) متواصلاً
 * - رقم كل آية يظهر داخل شكل دائري (﴿رقم﴾) مع إطار ذهبي
 * - الضغط على أي آية يفتح لوحة اختيار اللون (ColorPickerSheet)
 * - التظليل: كل آية تحمل لونها من highlightColors المُمرَّرة
 */
import React, { useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
} from 'react-native';
import { useTheme } from '@/theme';
import type { VerseRecord } from '@/services/verseService';

// ═══════════════════════════════
// الأنواع
// ═══════════════════════════════

export interface HighlightColors {
  [verseKey: string]: string | undefined; // 'surahId:verseNum' → لون HEX
}

interface Props {
  verses: VerseRecord[];
  surahId: number;
  highlightColors: HighlightColors;
  selectedVerseNum: number | null;
  onVersePress: (verseNum: number) => void;
}

// ═══════════════════════════════
// الدوال المساعدة
// ═══════════════════════════════

/** 1 → ١، 15 → ١٥ */
function toArabicNumerals(n: number): string {
  return String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[parseInt(d, 10)]);
}

/** مفتاح التخزين لآية معينة */
function verseKey(surahId: number, verseNum: number): string {
  return `${surahId}:${verseNum}`;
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

  const arabicFont: string = Platform.select({
    ios: 'GeezaPro',
    android: 'NotoNaskhArabic',
    default: 'System',
  }) ?? 'System';

  const handlePress = useCallback(
    (verseNum: number) => {
      onVersePress(verseNum);
    },
    [onVersePress],
  );

  return (
    <View style={styles.container}>
      {/*
       * النص الكامل للصفحة — نجمعه في فقرة واحدة متواصلة
       * كل آية = Pressable مضمّن يحتوي على:
       *   • نص الآية
       *   • رقم الآية داخل دائرة ذهبية
       * استخدمنا flexDirection: 'row-reverse' + flexWrap لدعم RTL
       */}
      <Text
        style={[
          styles.paragraphContainer,
          {
            fontFamily: arabicFont,
            color: colors.textDark,
          },
        ]}
      >
        {verses.map((verse) => {
          const vKey = verseKey(surahId, verse.v);
          const bgColor: string | undefined = highlightColors[vKey];
          const isSelected = selectedVerseNum === verse.v;

          return renderVerse({
            key: vKey,
            verse,
            bgColor,
            isSelected,
            arabicFont,
            colors,
            onPress: handlePress,
          });
        })}
      </Text>
    </View>
  );
}

// ═══════════════════════════════
// دالة رندر آية واحدة (مضمّنة inline)
// نستخدم دالة عادية بدلاً من React component لتجنب مشكلة 'key' prop في TypeScript
// ═══════════════════════════════

interface RenderVerseOptions {
  key: string;
  verse: VerseRecord;
  bgColor: string | undefined;
  isSelected: boolean;
  arabicFont: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  colors: any;
  onPress: (verseNum: number) => void;
}

function renderVerse({
  key,
  verse,
  bgColor,
  isSelected,
  arabicFont,
  colors,
  onPress,
}: RenderVerseOptions) {
  return (
    <Text
      key={key}
      onPress={() => onPress(verse.v)}
      style={[
        styles.verseInline,
        bgColor ? { backgroundColor: bgColor + '55' } : undefined,
        isSelected ? { backgroundColor: colors.gold + '33' } : undefined,
      ]}
    >
      {/* نص الآية */}
      <Text
        style={[
          styles.verseText,
          { fontFamily: arabicFont, color: colors.textDark },
        ]}
      >
        {verse.t}
      </Text>
      {/* مسافة + رقم الآية داخل ﴿﴾ */}
      {'  '}
      <Text
        style={[
          styles.verseNumberBadge,
          {
            fontFamily: arabicFont,
            color: colors.gold,
          },
        ]}
      >
        {'﴿'}
        {toArabicNumerals(verse.v)}
        {'﴾'}
      </Text>
      {'  '}
    </Text>
  );
}

// ═══════════════════════════════
// الأنماط
// ═══════════════════════════════

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  paragraphContainer: {
    fontSize: 20,
    lineHeight: 44,
    textAlign: 'justify',
    writingDirection: 'rtl',
    textAlignVertical: 'top',
  },
  verseInline: {
    borderRadius: 4,
  },
  verseText: {
    fontSize: 20,
    lineHeight: 44,
  },
  verseNumberBadge: {
    fontSize: 16,
    lineHeight: 44,
    fontWeight: '600',
    // ﴿﴾ تشمل الرقم بشكل زخرفي من القرآن الكريم
  },
});
