import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { useTheme } from '@/theme';

interface Props {
  surahName: string;
  surahNumber: number;
  verseCount: number;
  surahType: string; // 'Meccan' | 'Medinan'
}

/**
 * 🖼️ SurahTitleFrame — إطار زخرفي لعنوان السورة
 * يحاكي الإطار الذهبي الزخرفي الموجود في مصحف المدينة المطبوع
 * يحتوي: "سُورَةُ آلِ عِمْرَان" + معلومات السورة
 * الإطار: خطوط ذهبية مع زوايا مزخرفة
 */
export default function SurahTitleFrame({ surahName, surahNumber, verseCount, surahType }: Props) {
  const { colors } = useTheme();

  const typeLabel = surahType === 'Medinan' ? 'مدنية' : 'مكية';

  return (
    <View style={[styles.outerContainer, { backgroundColor: colors.backgroundCard }]}>
      {/* الإطار الخارجي */}
      <View style={[styles.outerBorder, { borderColor: colors.gold }]}>
        {/* الإطار الداخلي */}
        <View style={[styles.innerBorder, { borderColor: colors.goldLight }]}>
          {/* زوايا زخرفية */}
          <View style={[styles.cornerTL, { borderColor: colors.gold }]} />
          <View style={[styles.cornerTR, { borderColor: colors.gold }]} />
          <View style={[styles.cornerBL, { borderColor: colors.gold }]} />
          <View style={[styles.cornerBR, { borderColor: colors.gold }]} />

          {/* المحتوى */}
          <View style={styles.content}>
            {/* اسم السورة */}
            <Text
              style={[
                styles.surahName,
                {
                  color: colors.textDark,
                  fontFamily: Platform.select({ ios: 'GeezaPro', android: 'NotoNaskhArabic', default: 'System' }),
                },
              ]}
            >
              {`سُورَةُ ${surahName}`}
            </Text>

            {/* خط فاصل ذهبي */}
            <View style={[styles.separator, { backgroundColor: colors.gold }]} />

            {/* معلومات السورة */}
            <Text
              style={[
                styles.meta,
                {
                  color: colors.textMuted,
                  fontFamily: Platform.select({ ios: 'GeezaPro', android: 'NotoNaskhArabic', default: 'System' }),
                },
              ]}
            >
              {`${typeLabel} • ${verseCount} آية • رقم ${surahNumber}`}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const CORNER_SIZE = 10;

const styles = StyleSheet.create({
  outerContainer: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    alignItems: 'center',
  },
  outerBorder: {
    width: '100%',
    borderWidth: 1.5,
    borderRadius: 4,
    padding: 4,
  },
  innerBorder: {
    borderWidth: 0.5,
    borderRadius: 2,
    padding: 16,
    position: 'relative',
  },
  content: {
    alignItems: 'center',
  },
  surahName: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 36,
    writingDirection: 'rtl',
  },
  separator: {
    width: 60,
    height: 1,
    marginVertical: 8,
    opacity: 0.6,
  },
  meta: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 20,
  },
  // زوايا زخرفية صغيرة في أركان الإطار الداخلي
  cornerTL: {
    position: 'absolute',
    top: -1,
    left: -1,
    width: CORNER_SIZE,
    height: CORNER_SIZE,
    borderTopWidth: 2,
    borderLeftWidth: 2,
  },
  cornerTR: {
    position: 'absolute',
    top: -1,
    right: -1,
    width: CORNER_SIZE,
    height: CORNER_SIZE,
    borderTopWidth: 2,
    borderRightWidth: 2,
  },
  cornerBL: {
    position: 'absolute',
    bottom: -1,
    left: -1,
    width: CORNER_SIZE,
    height: CORNER_SIZE,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
  },
  cornerBR: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    width: CORNER_SIZE,
    height: CORNER_SIZE,
    borderBottomWidth: 2,
    borderRightWidth: 2,
  },
});
