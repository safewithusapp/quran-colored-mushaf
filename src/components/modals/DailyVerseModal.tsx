import React, { useEffect, useState, useCallback } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
  Share,
} from 'react-native';
import { getNextDailyVerse, VerseRecord } from '@/utils/dailyVerse';
import { APP_COLORS } from '@/theme/colors';
import { FONT_SIZE, FONT_WEIGHT, SPACING, RADIUS, LINE_HEIGHT } from '@/theme';

interface Props {
  visible: boolean;
  onClose: () => void;
  onOpenInMushaf: (surahId: number, verse: number) => void;
}

// 🌙 نافذة آية اليوم — تظهر آية جديدة كل مرة تُفتح أو تُغلق وتُعاد
export default function DailyVerseModal({
  visible,
  onClose,
  onOpenInMushaf,
}: Props) {
  const [verse, setVerse] = useState<VerseRecord | null>(null);

  const loadNext = useCallback(() => {
    getNextDailyVerse().then(setVerse);
  }, []);

  useEffect(() => {
    if (visible) loadNext();
  }, [visible, loadNext]);

  const handleDismiss = () => {
    // كل إغلاق = آية جديدة جاهزة للمرة الجاية (حسب طلب عامر)
    onClose();
  };

  const handleShare = () => {
    if (!verse) return;
    Share.share({
      message: `${verse.t}\n\n﴿سورة ${verse.n} - آية ${verse.v}﴾\n\nمن تطبيق القرآن الكريم - المصحف الملوّن`,
    });
  };

  const handleOpenPlace = () => {
    if (!verse) return;
    onOpenInMushaf(verse.s, verse.v);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.card}>
          {verse && (
            <>
              <Text style={styles.verseText}>{verse.t}</Text>
              <Pressable onPress={handleOpenPlace}>
                <Text style={styles.reference}>
                  ﴿سورة {verse.n} - آية {verse.v}﴾
                </Text>
              </Pressable>

              <View style={styles.actions}>
                <Pressable style={styles.actionBtn} onPress={handleShare}>
                  <Text style={styles.actionText}>📤 شارك الآية</Text>
                </Pressable>
                <Pressable
                  style={[styles.actionBtn, styles.closeBtn]}
                  onPress={handleDismiss}
                >
                  <Text style={styles.closeText}>إغلاق</Text>
                </Pressable>
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: APP_COLORS.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  card: {
    backgroundColor: APP_COLORS.backgroundCard,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    width: '100%',
    borderWidth: 2,
    borderColor: APP_COLORS.gold,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  verseText: {
    fontSize: FONT_SIZE.verse,
    lineHeight: LINE_HEIGHT.verse,
    textAlign: 'center',
    color: APP_COLORS.textDark,
    writingDirection: 'rtl',
    includeFontPadding: false,
  },
  reference: {
    marginTop: SPACING.lg,
    textAlign: 'center',
    color: APP_COLORS.gold,
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.medium,
    lineHeight: LINE_HEIGHT.body,
  },
  actions: {
    flexDirection: 'row-reverse',
    marginTop: SPACING.xl,
    gap: SPACING.sm,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: APP_COLORS.background,
    alignItems: 'center',
  },
  actionText: {
    color: APP_COLORS.textLight,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
  },
  closeBtn: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: APP_COLORS.cardBorder,
  },
  closeText: {
    color: APP_COLORS.textMedium,
    fontSize: FONT_SIZE.sm,
  },
});
