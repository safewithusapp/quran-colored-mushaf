/**
 * 🎨 highlightService — كل ما يخص حفظ وقراءة ألوان التظليل
 * يمسك المنطق بعيد عن الواجهة — الشاشة تطلب، الخدمة تنفذ
 */
import {
  getVerseHighlight,
  setVerseHighlight,
  getAllHighlightsForSurahAsMap,
  getAllHighlights,
} from '@/store/storage';

export type HighlightMap = Record<string, string>;

/** اقرأ كل ألوان سورة معينة */
export async function loadSurahHighlights(surahId: number): Promise<HighlightMap> {
  return getAllHighlightsForSurahAsMap(surahId);
}

/** اقرأ ألوان المصحف كله (للقارئ بصفحات المدينة) */
export async function loadAllHighlights(): Promise<HighlightMap> {
  return getAllHighlights();
}

/** احفظ لون آية */
export async function saveHighlight(
  surahId: number,
  verse: number,
  color: string
): Promise<HighlightMap> {
  await setVerseHighlight(surahId, verse, color);
  // نرجع map محدّث للاستخدام المباشر في الشاشة
  return loadSurahHighlights(surahId);
}

/** امسح لون آية */
export async function clearHighlight(
  surahId: number,
  verse: number
): Promise<HighlightMap> {
  await setVerseHighlight(surahId, verse, null);
  return loadSurahHighlights(surahId);
}

/** هل هذه الآية ملوّنة؟ */
export async function isVerseHighlighted(
  surahId: number,
  verse: number
): Promise<boolean> {
  const color = await getVerseHighlight(surahId, verse);
  return color !== null;
}
