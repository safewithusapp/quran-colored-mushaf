/**
 * ⚙️ settingsService — إعدادات التطبيق المحفوظة على الجوال فقط (AsyncStorage)
 *
 * settings:themeMode -> الوضع: 'system' (حسب الجوال) أو 'light' (فاتح) أو 'dark' (ليلي)
 * settings:pureBlack -> '1' = خلفية سوداء للوضع الليلي، أي شي ثاني = لا
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const THEME_MODE_KEY = 'settings:themeMode';
const PURE_BLACK_KEY = 'settings:pureBlack';

export type ThemeMode = 'system' | 'light' | 'dark';

/** يقرأ القيمة المحفوظة؛ أي قيمة غريبة أو فاضية = 'system' */
export function parseThemeMode(raw: string | null): ThemeMode {
  return raw === 'light' || raw === 'dark' || raw === 'system' ? raw : 'system';
}

export async function getThemeMode(): Promise<ThemeMode> {
  return parseThemeMode(await AsyncStorage.getItem(THEME_MODE_KEY));
}

export async function setThemeMode(mode: ThemeMode): Promise<void> {
  await AsyncStorage.setItem(THEME_MODE_KEY, mode);
}

export async function getPureBlack(): Promise<boolean> {
  return (await AsyncStorage.getItem(PURE_BLACK_KEY)) === '1';
}

export async function setPureBlack(on: boolean): Promise<void> {
  await AsyncStorage.setItem(PURE_BLACK_KEY, on ? '1' : '0');
}
