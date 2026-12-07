import React from 'react';
import { View, Pressable, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme';

interface Props {
  canGoPrev: boolean;
  canGoNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  currentPage: number;
  totalPages: number;
}

/**
 * ◀️▶️ PageNavigator — أزرار التنقل بين صفحات السورة
 * زر يمين للصفحة السابقة، زر يسار للتالية
 * يظهر فقط لما يكون في السورة أكثر من صفحة
 * (الانتقال بالسحب Swipe يعمل عبر FlatList في الشاشة الرئيسية)
 */
export default function PageNavigator({ canGoPrev, canGoNext, onPrev, onNext, currentPage, totalPages }: Props) {
  const { colors, spacing } = useTheme();

  if (totalPages <= 1) return null; // سورة قصيرة في صفحة واحدة

  return (
    <View style={[styles.container, { borderTopColor: colors.cardBorder }]}>
      {/* السابقة ← */}
      <Pressable
        onPress={onPrev}
        disabled={!canGoPrev}
        style={({ pressed }: { pressed: boolean }) => [
          styles.btn,
          { backgroundColor: canGoPrev ? colors.backgroundCard : 'transparent', borderColor: colors.cardBorder },
          pressed && canGoPrev && { opacity: 0.7 },
        ]}
      >
        <Text style={[styles.arrow, { color: canGoPrev ? colors.gold : colors.textMuted }]}>{'›'}</Text>
        <Text style={[styles.label, { color: canGoPrev ? colors.textDark : colors.textMuted }]}>السابقة</Text>
      </Pressable>

      {/* عداد الصفحات */}
      <View style={styles.counter}>
        <Text style={[styles.counterText, { color: colors.textMuted }]}>
          {currentPage} / {totalPages}
        </Text>
      </View>

      {/* التالية → */}
      <Pressable
        onPress={onNext}
        disabled={!canGoNext}
        style={({ pressed }: { pressed: boolean }) => [
          styles.btn,
          { backgroundColor: canGoNext ? colors.backgroundCard : 'transparent', borderColor: colors.cardBorder },
          pressed && canGoNext && { opacity: 0.7 },
        ]}
      >
        <Text style={[styles.label, { color: canGoNext ? colors.textDark : colors.textMuted }]}>التالية</Text>
        <Text style={[styles.arrow, { color: canGoNext ? colors.gold : colors.textMuted }]}>{'‹'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 7,
    gap: 4,
    minWidth: 100,
    justifyContent: 'center',
  },
  arrow: {
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '300',
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
  },
  counter: {
    alignItems: 'center',
  },
  counterText: {
    fontSize: 12,
  },
});
