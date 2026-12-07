/**
 * 🖼️ SurahTitleFrame — إطار عنوان السورة المزخرف
 *
 * يحاكي الإطار الذهبي في المصحف المطبوع:
 * ╔═══════════════════════════════════════╗
 * ║ ❊  ▒▒▒  سُورَةُ آلِ عِمۡرَان  ▒▒▒  ❊ ║
 * ╚═══════════════════════════════════════╝
 *
 * مبني بـ Views عادية فقط (بدون SVG) ليبقى المشروع خفيف
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme';
import { QURAN_FONT } from '@/theme/fonts';

interface Props {
  surahName: string;
  surahNumber: number;
  verseCount: number;
  surahType: string; // 'meccan' | 'medinan'
}

export default function SurahTitleFrame({
  surahName,
  surahNumber,
  verseCount,
  surahType,
}: Props) {
  const { colors } = useTheme();

  const typeLabel =
    surahType === 'medinan' || surahType === 'Medinan' ? 'مدنية' : 'مكية';

  return (
    <View style={styles.wrapper}>
      {/* الإطار الخارجي الذهبي */}
      <View style={[styles.outerBorder, { borderColor: colors.gold }]}>
        {/* الشريط الداخلي بخلفية فاتحة */}
        <View
          style={[
            styles.innerBand,
            { borderColor: colors.goldLight, backgroundColor: colors.pressed },
          ]}
        >
          {/* 🌸 ميدالية زخرفية يمين */}
          <Medallion color={colors.gold} />

          {/* اسم السورة بالخط العثماني */}
          <View style={styles.center}>
            <Text style={[styles.surahName, { color: colors.textDark }]}>
              {`سُورَةُ ${surahName}`}
            </Text>
            <Text style={[styles.meta, { color: colors.textMuted }]}>
              {`${typeLabel} • ${verseCount} آية • رقم ${surahNumber}`}
            </Text>
          </View>

          {/* 🌸 ميدالية زخرفية يسار */}
          <Medallion color={colors.gold} />
        </View>
      </View>
    </View>
  );
}

/** 🌸 ميدالية زخرفية على جانبي العنوان */
function Medallion({ color }: { color: string }) {
  return (
    <View style={[styles.medallionOuter, { borderColor: color }]}>
      <View style={[styles.medallionInner, { borderColor: color }]}>
        <View style={[styles.medallionDot, { backgroundColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 6,
  },
  outerBorder: {
    borderWidth: 2,
    borderRadius: 4,
    padding: 4,
  },
  innerBand: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 3,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  center: {
    flex: 1,
    alignItems: 'center',
  },
  surahName: {
    fontFamily: QURAN_FONT,
    fontSize: 26,     // أكبر قليلاً لفخامة أكثر
    lineHeight: 50,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  meta: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 3,
    letterSpacing: 0.3,
  },
  // ━━ الميدالية الزخرفية ━━
  medallionOuter: {
    width: 34,
    height: 34,
    borderWidth: 1.5,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '45deg' }],
  },
  medallionInner: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  medallionDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
});
