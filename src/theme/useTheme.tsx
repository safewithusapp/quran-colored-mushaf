// 🎨 useTheme — هوك مركزي للثيم
// الوضع الليلي: يتبع إعداد الجوال تلقائيًا، أو يختاره القارئ بنفسه (🌙 / ☀️)، ويُحفظ على الجوال.
// وخيار «خلفية سوداء»: لو مفعّل والوضع ليلي، الخلفيات تصير سوداء.

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { LIGHT_COLORS, DARK_COLORS, PURE_BLACK_COLORS, AppColorsType } from './colors';
import { FONT_SIZE, FONT_WEIGHT, LINE_HEIGHT, FONT_FAMILY, TEXT_STYLE } from './typography';
import { SPACING, RADIUS } from './spacing';
import { getThemeMode, setThemeMode, getPureBlack, setPureBlack as savePureBlack, getVerseScale, setVerseScale as saveVerseScale, ThemeMode } from '@/store/settingsService';
import { DEFAULT_VERSE_SCALE } from './verseScale';

export interface Theme {
  colors:     AppColorsType;
  fontSize:   typeof FONT_SIZE;
  fontWeight: typeof FONT_WEIGHT;
  lineHeight: typeof LINE_HEIGHT;
  fontFamily: typeof FONT_FAMILY;
  textStyle:  typeof TEXT_STYLE;
  spacing:    typeof SPACING;
  radius:     typeof RADIUS;
  isDark:     boolean;
  mode:       ThemeMode;
  setMode:    (mode: ThemeMode) => void;
  /** خلفية سوداء للوضع الليلي */
  pureBlack:  boolean;
  setPureBlack: (on: boolean) => void;
  /** حجم خط الآيات في البحث و«آياتي» وآية اليوم (١ = عادي) */
  verseScale: number;
  setVerseScale: (scale: number) => void;
  /** زر 🌙/☀️: يقلب بين الفاتح والليلي ويحفظ الاختيار */
  toggleDark: () => void;
}

/** هل الوضع ليلي؟ 'system' يتبع إعداد الجوال */
export function resolveIsDark(mode: ThemeMode, systemScheme: string | null | undefined): boolean {
  return mode === 'dark' || (mode === 'system' && systemScheme === 'dark');
}

interface ModeState {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  pureBlack: boolean;
  setPureBlack: (on: boolean) => void;
  verseScale: number;
  setVerseScale: (scale: number) => void;
}
const ThemeModeContext = createContext<ModeState>({
  mode: 'system', setMode: () => {}, pureBlack: false, setPureBlack: () => {},
  verseScale: DEFAULT_VERSE_SCALE, setVerseScale: () => {},
});

/** ألوان الوضع الحالي */
export function resolveColors(isDark: boolean, pureBlack: boolean): AppColorsType {
  if (!isDark) return LIGHT_COLORS;
  return pureBlack ? PURE_BLACK_COLORS : DARK_COLORS;
}

/** يلف التطبيق كله: يقرأ الوضع المحفوظ مرة وحدة ويوزعه على كل الشاشات */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>('system');

  const [pureBlack, setPureBlackState] = useState(false);
  const [verseScale, setVerseScaleState] = useState(DEFAULT_VERSE_SCALE);

  useEffect(() => {
    getThemeMode().then(setModeState);
    getPureBlack().then(setPureBlackState);
    getVerseScale().then(setVerseScaleState);
  }, []);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    setThemeMode(next);
  }, []);

  const setPureBlack = useCallback((on: boolean) => {
    setPureBlackState(on);
    savePureBlack(on);
  }, []);

  const setVerseScale = useCallback((scale: number) => {
    setVerseScaleState(scale);
    saveVerseScale(scale);
  }, []);

  const value = useMemo(
    () => ({ mode, setMode, pureBlack, setPureBlack, verseScale, setVerseScale }),
    [mode, setMode, pureBlack, setPureBlack, verseScale, setVerseScale],
  );
  return <ThemeModeContext.Provider value={value}>{children}</ThemeModeContext.Provider>;
}

export function useTheme(): Theme {
  const systemScheme = useColorScheme();
  const { mode, setMode, pureBlack, setPureBlack, verseScale, setVerseScale } = useContext(ThemeModeContext);
  const isDark = resolveIsDark(mode, systemScheme);

  return {
    colors:     resolveColors(isDark, pureBlack),
    fontSize:   FONT_SIZE,
    fontWeight: FONT_WEIGHT,
    lineHeight: LINE_HEIGHT,
    fontFamily: FONT_FAMILY,
    textStyle:  TEXT_STYLE,
    spacing:    SPACING,
    radius:     RADIUS,
    isDark,
    mode,
    setMode,
    pureBlack,
    setPureBlack,
    verseScale,
    setVerseScale,
    toggleDark: () => setMode(isDark ? 'light' : 'dark'),
  };
}

/**
 * أنماط الشاشة حسب الوضع: تُبنى مرة لكل وضع (فاتح/ليلي) وتتبدل تلقائيًا.
 * الاستخدام: const styles = useThemedStyles(makeStyles);
 */
export function useThemedStyles<T>(factory: (colors: AppColorsType) => T): T {
  const { colors } = useTheme();
  return useMemo(() => factory(colors), [colors, factory]);
}
