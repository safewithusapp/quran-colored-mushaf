/**
 * 🚀 نقطة دخول التطبيق — أبسط ما يكون
 * كل الشاشات والممرات منقولة لـ AppNavigator
 * هنا فقط: إعداد الإشعارات + تشغيل الملاحة
 */
import React, { useEffect, useRef } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  NavigationContainer,
  createNavigationContainerRef,
} from '@react-navigation/native';

import AppNavigator, { RootStackParamList } from '@/navigation/AppNavigator';
import {
  ensureDailyVerseNotificationScheduled,
  addNotificationTapListener,
} from '@/utils/notifications';

const navigationRef = createNavigationContainerRef<RootStackParamList>();

export default function App() {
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
    });

    return () => subscription.remove();
  }, []);

  return (
    <NavigationContainer ref={navigationRef}>
      <StatusBar style="light" />
      <AppNavigator />
    </NavigationContainer>
  );
}
