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

export interface HighlightItem {
  surahId: number;
  verse: number;
  color: string;
}

/**
 * يحوّل الألوان المحفوظة ("سورة:آية" → لون) لقائمة مرتبة بترتيب المصحف.
 * يتجاهل أي مفتاح أو لون غريب، و isValidVerse يتأكد إن الآية موجودة فعلًا.
 */
export function buildHighlightList(
  map: HighlightMap,
  isValidVerse: (surahId: number, verse: number) => boolean,
): HighlightItem[] {
  const items: HighlightItem[] = [];
  for (const [key, color] of Object.entries(map)) {
    const m = /^(\d+):(\d+)$/.exec(key);
    if (!m || !/^#[0-9a-fA-F]{3,8}$/.test(color)) continue;
    const surahId = Number(m[1]);
    const verse = Number(m[2]);
    if (isValidVerse(surahId, verse)) items.push({ surahId, verse, color });
  }
  return items.sort((a, b) => a.surahId - b.surahId || a.verse - b.verse);
}
