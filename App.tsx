/**
 * 🚀 نقطة دخول التطبيق — أبسط ما يكون
 * كل الشاشات والممرات منقولة لـ AppNavigator
 * هنا فقط: إعداد الإشعارات + تشغيل الملاحة
 */
import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import {
  NavigationContainer,
  createNavigationContainerRef,
} from '@react-navigation/native';

import AppNavigator, { RootStackParamList } from '@/navigation/AppNavigator';
import { FONT_MAP } from '@/theme/fonts';
import { ThemeProvider } from '@/theme';
import {
  ensureDailyVerseNotificationScheduled,
  addNotificationTapListener,
} from '@/quran/notifications';

const navigationRef = createNavigationContainerRef<RootStackParamList>();

export default function App() {
  // 🖌️ نحمّل خط المصحف العثماني قبل عرض أي شاشة
  const [fontsLoaded] = useFonts(FONT_MAP);

  useEffect(() => {
    // 🔔 نحجز إشعار «آية اليوم» القادم
    ensureDailyVerseNotificationScheduled();

    // 👆🏻 لو ضغط المستخدم على الإشعار، نفتح له الآية بالمصحف
    const subscription = addNotificationTapListener((surahId, verseNum) => {
      if (navigationRef.isReady()) {
        navigationRef.navigate('SurahReader', {
          surahId,
          scrollToVerse: verseNum,
        });
      }
    }, () => {
      // 📖 تذكير الورد: نفتح له خطة الختمة وفيها زر «اقرأ ورد اليوم»
      if (navigationRef.isReady()) {
        navigationRef.navigate('KhatmahPlan');
      }
    });

    return () => subscription.remove();
  }, []);

  // ⏳ شاشة انتظار بسيطة لين يجهز الخط
  if (!fontsLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#D6A54A" />
      </View>
    );
  }

  return (
    <ThemeProvider>
      <NavigationContainer ref={navigationRef}>
        <StatusBar style="light" />
        <AppNavigator />
      </NavigationContainer>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0F3D24',
  },
});
