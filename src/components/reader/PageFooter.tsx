import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { useTheme } from '@/theme';

interface Props {
  pageNumber: number;
}

/**
 * 📄 PageFooter — رقم الصفحة في الأسفل
 * يظهر الرقم بالأرقام العربية داخل إطار بيضاوي ذهبي خفيف
 * مثل مصحف المدينة المطبوع تماماً
 */
export default function PageFooter({ pageNumber }: Props) {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <View style={[styles.pill, { borderColor: colors.gold, backgroundColor: colors.backgroundCard }]}>
        <Text
          style={[
            styles.number,
            {
              color: colors.textMuted,
              fontFamily: Platform.select({ ios: 'GeezaPro', android: 'NotoNaskhArabic', default: 'System' }),
            },
          ]}
        >
          {toArabicNumerals(pageNumber)}
        </Text>
      </View>
    </View>
  );
}

/** 1 → ١، 50 → ٥٠ */
function toArabicNumerals(n: number): string {
  return String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[parseInt(d)]);
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  pill: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 4,
  },
  number: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
});
