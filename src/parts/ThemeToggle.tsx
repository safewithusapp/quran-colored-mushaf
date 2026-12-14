import React from 'react';
import { Pressable, Text, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '@/theme';

/**
 * 🌙 ThemeToggle — زر الوضع الليلي
 * في الوضع الفاتح يظهر 🌙 (اضغط للّيلي)، وفي الليلي يظهر ☀️ (اضغط للفاتح).
 * الاختيار ينحفظ على الجوال، ويتبدل في كل الشاشات وصفحات المصحف فورًا.
 */
export default function ThemeToggle({ style }: { style?: StyleProp<ViewStyle> }) {
  const { isDark, toggleDark } = useTheme();
  return (
    <Pressable
      onPress={toggleDark}
      hitSlop={12}
      accessibilityRole="button"
      accessibilityLabel={isDark ? 'الوضع الفاتح' : 'الوضع الليلي'}
      style={({ pressed }: { pressed: boolean }) => [styles.btn, style, pressed && { opacity: 0.6 }]}
    >
      <Text style={styles.icon}>{isDark ? '☀️' : '🌙'}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { paddingHorizontal: 4 },
  icon: { fontSize: 22 },
});
