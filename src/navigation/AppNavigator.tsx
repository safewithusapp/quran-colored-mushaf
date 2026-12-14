/**
 * 🧭 AppNavigator — ممرات التطبيق كلها في مكان واحد
 * كل الشاشات وأسماؤها وأنواع البيانات اللي تنتقل بينها محددة هنا.
 */
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '@/screens/HomeScreen';
import SurahListScreen from '@/screens/SurahListScreen';
import MushafScreen from '@/screens/MushafScreen';
import SearchScreen from '@/screens/SearchScreen';
import SettingsScreen from '@/screens/SettingsScreen';
import HighlightsScreen from '@/screens/HighlightsScreen';
import KhatmahPlanScreen from '@/screens/KhatmahPlanScreen';
import { useTheme } from '@/theme';

export type RootStackParamList = {
  Home: undefined;
  SurahList: undefined;
  Search: undefined;
  Settings: undefined;
  /** آياتي: تبويب الملوّنة أو الملاحظات */
  Highlights: { tab?: 'colors' | 'notes' | 'bookmarks' } | undefined;
  KhatmahPlan: undefined;
  /** قارئ المصحف: يفتح على صفحة، أو على صفحة سورة/آية */
  SurahReader: { surahId?: number; scrollToVerse?: number; page?: number };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const { colors } = useTheme();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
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
        options={{ title: 'الفهرس' }}
      />
      <Stack.Screen
        name="Search"
        component={SearchScreen}
        options={{ title: 'البحث في القرآن' }}
      />
      <Stack.Screen
        name="Highlights"
        component={HighlightsScreen}
        options={{ title: 'آياتي' }}
      />
      <Stack.Screen
        name="KhatmahPlan"
        component={KhatmahPlanScreen}
        options={{ title: 'خطة الختمة' }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: 'الإعدادات' }}
      />
      <Stack.Screen
        name="SurahReader"
        component={MushafScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}
