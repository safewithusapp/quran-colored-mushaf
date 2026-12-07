// 🎨 useTheme — هوك مركزي للثيم
// الحين: فاتح دايمًا
// المستقبل: يقرأ إعداد المستخدم ويرجع الوضع الصح

import { useColorScheme } from 'react-native';
import { LIGHT_COLORS, DARK_COLORS } from './colors';
import { FONT_SIZE, FONT_WEIGHT, LINE_HEIGHT, FONT_FAMILY, TEXT_STYLE } from './typography';
import { SPACING, RADIUS } from './spacing';

export interface Theme {
  colors:     typeof LIGHT_COLORS;
  fontSize:   typeof FONT_SIZE;
  fontWeight: typeof FONT_WEIGHT;
  lineHeight: typeof LINE_HEIGHT;
  fontFamily: typeof FONT_FAMILY;
  textStyle:  typeof TEXT_STYLE;
  spacing:    typeof SPACING;
  radius:     typeof RADIUS;
  isDark:     boolean;
}

// ⚠️ مؤقت: الوضع الداكن معطّل حتى نضيف الإعداد في الشاشات
// لتفعيله: غيّر false إلى true أو اقرأ من AsyncStorage
const DARK_MODE_ENABLED = false;

export function useTheme(): Theme {
  const systemScheme = useColorScheme();
  const isDark = DARK_MODE_ENABLED && systemScheme === 'dark';

  return {
    colors:     (isDark ? DARK_COLORS : LIGHT_COLORS) as typeof LIGHT_COLORS,
    fontSize:   FONT_SIZE,
    fontWeight: FONT_WEIGHT,
    lineHeight: LINE_HEIGHT,
    fontFamily: FONT_FAMILY,
    textStyle:  TEXT_STYLE,
    spacing:    SPACING,
    radius:     RADIUS,
    isDark,
  };
}
