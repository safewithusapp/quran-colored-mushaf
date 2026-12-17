import React from 'react';
import { View, Text, Pressable, StyleSheet, Platform, StatusBar } from 'react-native';
import { useTheme } from '@/theme';
import ThemeToggle from '@/parts/ThemeToggle';

interface Props {
  surahName: string;
  juzNumber: number;
  juzName?: string;
  onBack: () => void;
  /** هل الصفحة الحالية عليها علامة الختمة؟ */
  bookmarked?: boolean;
  /** زر 🔖: يضع علامة الختمة على الصفحة الحالية أو يشيلها */
  onBookmark?: () => void;
  /** هل وضع «النص 🔠» شغّال؟ */
  textMode?: boolean;
  /** زر يبدّل بين صفحة المصحف ووضع «النص 🔠» */
  onToggleText?: () => void;
  /** زر 🎀 يفتح «الفواصل» */
  onRibbons?: () => void;
  /** ألوان الفواصل اللي على هذي الصفحة (تبان نقاط صغيرة جنب 🎀) */
  ribbonColorsHere?: string[];
}

/**
 * 📌 ReaderHeader — الشريط العلوي لشاشة القارئ
 * يشبه رأس صفحة المصحف المطبوع:
 *   يمين → "الجزء الثالث"   |   يسار → "آل عمران"
 * مع زر رجوع واضح في أقصى اليسار
 */
export default function ReaderHeader({ surahName, juzNumber, juzName, onBack, bookmarked, onBookmark, textMode, onToggleText, onRibbons, ribbonColorsHere }: Props) {
  const theme = useTheme();
  const { colors, spacing, fontSize } = theme;

  const juzLabel = juzName ?? `الجزء ${toArabicOrdinal(juzNumber)}`;

  return (
    <View style={[styles.container, { backgroundColor: colors.backgroundCard, borderBottomColor: colors.cardBorder }]}>
      {/* زر رجوع */}
      <Pressable
        onPress={onBack}
        style={({ pressed }: { pressed: boolean }) => [styles.backBtn, pressed && { opacity: 0.6 }]}
        hitSlop={12}
      >
        <Text style={[styles.backArrow, { color: colors.gold }]}>{'‹'}</Text>
      </Pressable>

      {/* اسم السورة — يمين */}
      <Text
        style={[
          styles.surahName,
          { color: colors.textDark, fontSize: fontSize.sm, fontFamily: Platform.select({ ios: 'GeezaPro', android: 'NotoNaskhArabic', default: 'System' }) },
        ]}
        numberOfLines={1}
      >
        {surahName}
      </Text>

      {/* فاصل */}
      <View style={[styles.divider, { backgroundColor: colors.separator }]} />

      {/* رقم الجزء — يسار */}
      <Text
        style={[
          styles.juzLabel,
          { color: colors.textMuted, fontSize: fontSize.sm, fontFamily: Platform.select({ ios: 'GeezaPro', android: 'NotoNaskhArabic', default: 'System' }) },
        ]}
        numberOfLines={1}
      >
        {juzLabel}
      </Text>

      {/* الوضع الليلي 🌙 / ☀️ */}
      <ThemeToggle style={styles.themeBtn} />

      {/* صفحة المصحف 📖 أو النص بالحجم اللي تختاره 🔠 */}
      {onToggleText && (
        <Pressable
          onPress={onToggleText}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={textMode ? 'ارجع لصفحة المصحف' : 'اعرض الآيات نص بحجم خط تختاره'}
          style={({ pressed }: { pressed: boolean }) => [styles.modeBtn, { borderColor: colors.gold }, pressed && { opacity: 0.6 }]}
        >
          <Text style={[styles.modeText, { color: colors.textDark }]}>{textMode ? '📖 الصفحة' : '🔠 النص'}</Text>
        </Pressable>
      )}

      {/* 🎀 الفواصل */}
      {onRibbons && (
        <Pressable
          onPress={onRibbons}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={ribbonColorsHere?.length ? 'الفواصل، فيه فاصل على هذي الصفحة' : 'الفواصل'}
          style={({ pressed }: { pressed: boolean }) => [styles.ribbonBtn, pressed && { opacity: 0.6 }]}
        >
          <Text style={styles.bookmarkIcon}>🎀</Text>
          {!!ribbonColorsHere?.length && (
            <View style={styles.ribbonDots}>
              {ribbonColorsHere.map((c) => (
                <View key={c} style={[styles.ribbonDot, { backgroundColor: c }]} />
              ))}
            </View>
          )}
        </Pressable>
      )}

      {/* علامة الختمة */}
      {onBookmark && (
        <Pressable
          onPress={onBookmark}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={bookmarked ? 'إزالة علامة الختمة' : 'وضع علامة الختمة هنا'}
          style={({ pressed }: { pressed: boolean }) => [styles.bookmarkBtn, pressed && { opacity: 0.6 }]}
        >
          <Text style={[styles.bookmarkIcon, { opacity: bookmarked ? 1 : 0.35 }]}>🔖</Text>
        </Pressable>
      )}
    </View>
  );
}

/** يحوّل رقم إلى اسم ترتيبي عربي (1→الأول .. 30→الثلاثون) */
function toArabicOrdinal(n: number): string {
  const ordinals: Record<number, string> = {
    1: 'الأول', 2: 'الثاني', 3: 'الثالث', 4: 'الرابع', 5: 'الخامس',
    6: 'السادس', 7: 'السابع', 8: 'الثامن', 9: 'التاسع', 10: 'العاشر',
    11: 'الحادي عشر', 12: 'الثاني عشر', 13: 'الثالث عشر', 14: 'الرابع عشر',
    15: 'الخامس عشر', 16: 'السادس عشر', 17: 'السابع عشر', 18: 'الثامن عشر',
    19: 'التاسع عشر', 20: 'العشرون', 21: 'الحادي والعشرون', 22: 'الثاني والعشرون',
    23: 'الثالث والعشرون', 24: 'الرابع والعشرون', 25: 'الخامس والعشرون',
    26: 'السادس والعشرون', 27: 'السابع والعشرون', 28: 'الثامن والعشرون',
    29: 'التاسع والعشرون', 30: 'الثلاثون',
  };
  return ordinals[n] ?? String(n);
}

const STATUSBAR_HEIGHT = Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: STATUSBAR_HEIGHT + 10,
    paddingBottom: 10,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  ribbonBtn: { alignItems: 'center' },
  ribbonDots: { flexDirection: 'row', gap: 2, marginTop: 1 },
  ribbonDot: { width: 5, height: 5, borderRadius: 2.5 },
  backBtn: {
    paddingHorizontal: 4,
    marginRight: 4,
  },
  backArrow: {
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '300',
  },
  surahName: {
    fontWeight: '600',
    flexShrink: 1,
  },
  divider: {
    width: StyleSheet.hairlineWidth,
    height: 16,
    marginHorizontal: 2,
  },
  juzLabel: {
    flexShrink: 1,
  },
  themeBtn: {
    marginLeft: 'auto',
  },
  modeBtn: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  modeText: {
    fontSize: 13,
  },
  bookmarkBtn: {
    paddingHorizontal: 4,
  },
  bookmarkIcon: {
    fontSize: 22,
  },
});
