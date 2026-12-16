/**
 * ⚙️ settingsService — إعدادات التطبيق المحفوظة على الجوال فقط (AsyncStorage)
 *
 * settings:themeMode -> الوضع: 'system' (حسب الجوال) أو 'light' (فاتح) أو 'dark' (ليلي)
 * settings:pureBlack -> '1' = خلفية سوداء للوضع الليلي، أي شي ثاني = لا
 * settings:verseScale -> حجم خط الآيات، مثل '1.15' (القيم في theme/verseScale.ts)
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { parseVerseScale } from '@/theme/verseScale';

const THEME_MODE_KEY = 'settings:themeMode';
const PURE_BLACK_KEY = 'settings:pureBlack';
const VERSE_SCALE_KEY = 'settings:verseScale';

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

export async function getVerseScale(): Promise<number> {
  return parseVerseScale(await AsyncStorage.getItem(VERSE_SCALE_KEY));
}

export async function setVerseScale(scale: number): Promise<void> {
  await AsyncStorage.setItem(VERSE_SCALE_KEY, String(scale));
}
