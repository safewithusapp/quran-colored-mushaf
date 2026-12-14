/**
 * 🔖 readingService — آخر قراءة وعلامة الختمة
 * محفوظة على الجوال فقط (AsyncStorage)، ما تطلع لأي خادم.
 *
 * reading:lastPage  -> آخر صفحة فُتحت في القارئ (تتحدث تلقائيًا)
 * reading:khatmah   -> علامة الختمة: صفحة يحددها القارئ بنفسه بزر 🔖 + تاريخ وضعها
 * reading:plan      -> خطة الختمة: عدد الأيام وتاريخ البداية (حساب الورد في khatmahPlan.ts)
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TOTAL_PAGES, clampPage } from '@/quran/pageService';
import { KhatmahPlan, parsePlan, localDateString } from './khatmahPlan';

const LAST_PAGE_KEY = 'reading:lastPage';
const KHATMAH_KEY = 'reading:khatmah';

export interface KhatmahMark {
  page: number;
  /** وقت وضع العلامة (ISO) */
  savedAt: string;
}

/** يقرأ رقم صفحة محفوظ ويتأكد إنه صحيح (١ إلى ٦٠٤)، وإلا يرجع null */
export function parseSavedPage(raw: string | null): number | null {
  if (raw === null) return null;
  const n = Number(raw);
  return Number.isInteger(n) && n >= 1 && n <= TOTAL_PAGES ? n : null;
}

export async function getLastPage(): Promise<number | null> {
  return parseSavedPage(await AsyncStorage.getItem(LAST_PAGE_KEY));
}

export async function setLastPage(page: number): Promise<void> {
  await AsyncStorage.setItem(LAST_PAGE_KEY, String(clampPage(page)));
}

export function parseKhatmah(raw: string | null): KhatmahMark | null {
  if (raw === null) return null;
  try {
    const value = JSON.parse(raw);
    const page = parseSavedPage(String(value?.page));
    if (page === null || typeof value.savedAt !== 'string') return null;
    return { page, savedAt: value.savedAt };
  } catch {
    return null;
  }
}

export async function getKhatmah(): Promise<KhatmahMark | null> {
  return parseKhatmah(await AsyncStorage.getItem(KHATMAH_KEY));
}

export async function setKhatmah(page: number): Promise<KhatmahMark> {
  const mark = { page: clampPage(page), savedAt: new Date().toISOString() };
  await AsyncStorage.setItem(KHATMAH_KEY, JSON.stringify(mark));
  return mark;
}

export async function clearKhatmah(): Promise<void> {
  await AsyncStorage.removeItem(KHATMAH_KEY);
}

/** نسبة التقدم في الختمة (٠ إلى ١٠٠) حسب الصفحة */
export function khatmahPercent(page: number): number {
  return Math.round((clampPage(page) / TOTAL_PAGES) * 100);
}

// ━━━ 📅 خطة الختمة (ورد يومي) ━━━
const PLAN_KEY = 'reading:plan';

export async function getPlan(): Promise<KhatmahPlan | null> {
  return parsePlan(await AsyncStorage.getItem(PLAN_KEY));
}

/** يبدأ خطة جديدة من اليوم */
export async function startPlan(days: number): Promise<KhatmahPlan> {
  const plan = { days, startDate: localDateString(new Date()) };
  await AsyncStorage.setItem(PLAN_KEY, JSON.stringify(plan));
  return plan;
}

export async function clearPlan(): Promise<void> {
  await AsyncStorage.removeItem(PLAN_KEY);
}
