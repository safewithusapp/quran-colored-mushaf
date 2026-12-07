import React, { useEffect, useRef } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  NavigationContainer,
  createNavigationContainerRef,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen from '@/screens/HomeScreen';
import SurahListScreen from '@/screens/SurahListScreen';
import SurahReaderScreen from '@/screens/SurahReaderScreen';
import { APP_COLORS } from '@/theme/colors';
import {
  ensureDailyVerseNotificationScheduled,
  addNotificationTapListener,
} from '@/utils/notifications';

export type RootStackParamList = {
  Home: undefined;
  SurahList: undefined;
  SurahReader: { surahId: number; scrollToVerse?: number };
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const navigationRef = createNavigationContainerRef<RootStackParamList>();

export default function App() {
  useEffect(() => {
    // 🔔 نحجز (أو نتأكد من حجز) إشعار «آية اليوم» القادم
    ensureDailyVerseNotificationScheduled();

    // 👆🏻 لو ضغط المستخدم على الإشعار، نفتح له نفس الآية بالمصحف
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
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: APP_COLORS.background },
          headerTintColor: '#FFFFFF',
          headerBackTitle: 'رجوع',
        }}
      >
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="SurahList"
          component={SurahListScreen}
          options={{ title: 'فهرس السور' }}
        />
        <Stack.Screen
          name="SurahReader"
          component={SurahReaderScreen}
          options={{ title: '' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
