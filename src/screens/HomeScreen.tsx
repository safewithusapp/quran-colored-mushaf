import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import DailyVerseModal from '@/components/modals/DailyVerseModal';
import { APP_COLORS } from '@/theme/colors';
import { TEXT_STYLE, FONT_SIZE, SPACING, RADIUS } from '@/theme';

// 🏠 الشاشة الرئيسية — تفتح آية اليوم تلقائيًا، وفيها زر الدخول للمصحف
export default function HomeScreen() {
  const [showDaily, setShowDaily] = useState(true);
  const navigation = useNavigation<any>();

  const openInMushaf = (surahId: number, verse: number) => {
    navigation.navigate('SurahReader', { surahId, scrollToVerse: verse });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>القرآن الكريم</Text>
      <Text style={styles.subtitle}>المصحف الملوّن</Text>

      <Pressable
        style={styles.mainButton}
        onPress={() => navigation.navigate('SurahList')}
      >
        <Text style={styles.mainButtonText}>📖 فتح المصحف</Text>
      </Pressable>

      <Pressable
        style={styles.secondaryButton}
        onPress={() => setShowDaily(true)}
      >
        <Text style={styles.secondaryButtonText}>🌙 آية اليوم</Text>
      </Pressable>

      <DailyVerseModal
        visible={showDaily}
        onClose={() => setShowDaily(false)}
        onOpenInMushaf={openInMushaf}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: APP_COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  title: {
    ...TEXT_STYLE.displayTitle,
    color: APP_COLORS.textLight,
  },
  subtitle: {
    fontSize: FONT_SIZE.lg,
    lineHeight: 28,
    color: APP_COLORS.gold,
    marginTop: SPACING.xs,
    marginBottom: SPACING.xxxl,
    textAlign: 'center',
  },
  mainButton: {
    backgroundColor: APP_COLORS.gold,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.xxxl,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.lg,
    // ظل خفيف يضيف عمق للزر
    shadowColor: APP_COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 4,
  },
  mainButtonText: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: APP_COLORS.background,
    textAlign: 'center',
  },
  secondaryButton: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xxl,
  },
  secondaryButtonText: {
    fontSize: FONT_SIZE.md,
    color: APP_COLORS.textLight,
    textAlign: 'center',
    opacity: 0.85,
  },
});
