/**
 * 🧭 AppNavigator — ممرات التطبيق كلها في مكان واحد
 * كل الشاشات وأسماؤها وأنواع البيانات اللي تنتقل بينها محددة هنا.
 */
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '@/screens/HomeScreen';
import SurahListScreen from '@/screens/SurahListScreen';
import SurahReaderScreen from '@/screens/SurahReaderScreen';
import { APP_COLORS } from '@/theme/colors';

export type RootStackParamList = {
  Home: undefined;
  SurahList: undefined;
  SurahReader: { surahId: number; scrollToVerse?: number };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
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
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}
