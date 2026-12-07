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
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 4,
  },
  outerBorder: {
    borderWidth: 2,
    borderRadius: 3,
    padding: 3,
  },
  innerBand: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 2,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  center: {
    flex: 1,
    alignItems: 'center',
  },
  surahName: {
    fontFamily: QURAN_FONT,
    fontSize: 24,
    lineHeight: 46,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  meta: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 2,
  },
  // ━━ الميدالية الزخرفية ━━
  medallionOuter: {
    width: 30,
    height: 30,
    borderWidth: 1,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '45deg' }],
  },
  medallionInner: {
    width: 18,
    height: 18,
    borderWidth: 1,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  medallionDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});
