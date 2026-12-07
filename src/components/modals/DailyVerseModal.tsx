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
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: APP_COLORS.backgroundLight,
    borderRadius: 20,
    padding: 24,
    width: '100%',
    borderWidth: 2,
    borderColor: APP_COLORS.gold,
  },
  verseText: {
    fontSize: 22,
    lineHeight: 38,
    textAlign: 'center',
    color: APP_COLORS.textDark,
    writingDirection: 'rtl',
  },
  reference: {
    marginTop: 14,
    textAlign: 'center',
    color: APP_COLORS.gold,
    fontSize: 15,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row-reverse',
    marginTop: 20,
    justifyContent: 'space-between',
  },
  actionBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: APP_COLORS.background,
  },
  actionText: {
    color: APP_COLORS.textLight,
    fontSize: 14,
  },
  closeBtn: {
    backgroundColor: 'transparent',
  },
  closeText: {
    color: APP_COLORS.textDark,
    fontSize: 14,
  },
});
