/**
 * 🎀 ribbonService — حفظ «الفواصل» وقراءتها من الجوال فقط (AsyncStorage)
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TOTAL_PAGES, clampPage } from '@/quran/pageService';
import { RIBBONS, RibbonId, RibbonMark, parseRibbon, ribbonKey } from './ribbons';

export type RibbonMarks = Record<RibbonId, RibbonMark | null>;

export async function getRibbons(): Promise<RibbonMarks> {
  const pairs = await AsyncStorage.multiGet(RIBBONS.map((r) => ribbonKey(r.id)));
  const marks = {} as RibbonMarks;
  RIBBONS.forEach((r, i) => { marks[r.id] = parseRibbon(pairs[i]?.[1] ?? null, TOTAL_PAGES); });
  return marks;
}

/** يحط الفاصل على الصفحة (لو كان على صفحة ثانية ينتقل) */
export async function setRibbon(id: RibbonId, page: number): Promise<void> {
  const mark: RibbonMark = { page: clampPage(page), savedAt: new Date().toISOString() };
  await AsyncStorage.setItem(ribbonKey(id), JSON.stringify(mark));
}

export async function clearRibbon(id: RibbonId): Promise<void> {
  await AsyncStorage.removeItem(ribbonKey(id));
}
