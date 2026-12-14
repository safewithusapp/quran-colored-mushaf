/**
 * 🕌 Basmala — البسملة فوق كل سورة
 * تُعرض منفصلة ومتوسطة مثل المصحف المطبوع تماماً
 * 🚫 لا تظهر في: الفاتحة (البسملة آية فيها) و التوبة (بلا بسملة)
 */
import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme';
import { QURAN_FONT } from '@/theme/fonts';
import { BASMALA_TEXT } from '@/services/verseService';

interface Props {
  surahId: number;
}

export default function Basmala({ surahId }: Props) {
  const { colors } = useTheme();

  // الفاتحة (1): البسملة آية رقم ١ — تُعرض داخل النص
  // التوبة (9): ليس فيها بسملة
  if (surahId === 1 || surahId === 9) return null;

  return (
    <Text style={[styles.basmala, { color: colors.textDark }]}>
      {BASMALA_TEXT}
    </Text>
  );
}

const styles = StyleSheet.create({
  basmala: {
    fontFamily: QURAN_FONT,
    fontSize: 28,       // أكبر وأكثر مهابة ✨
    lineHeight: 62,
    textAlign: 'center',
    writingDirection: 'rtl',
    marginTop: 6,
    marginBottom: 8,
    paddingHorizontal: 20,
  },
});
