import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import DailyVerseModal from '@/components/modals/DailyVerseModal';
import { APP_COLORS } from '@/theme/colors';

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
    padding: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: APP_COLORS.textLight,
  },
  subtitle: {
    fontSize: 18,
    color: APP_COLORS.gold,
    marginTop: 4,
    marginBottom: 48,
  },
  mainButton: {
    backgroundColor: APP_COLORS.gold,
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 16,
    marginBottom: 16,
  },
  mainButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: APP_COLORS.background,
  },
  secondaryButton: {
    paddingVertical: 12,
    paddingHorizontal: 32,
  },
  secondaryButtonText: {
    fontSize: 16,
    color: APP_COLORS.textLight,
  },
});
