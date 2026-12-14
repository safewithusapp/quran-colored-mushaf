/**
 * 📑 bookmarkService — علامات الآيات (مثل الشريطة بين الصفحات، وتقدر تحط أكثر من وحدة)
 * محفوظة على الجوال فقط (AsyncStorage)، ما تطلع لأي خادم.
 *
 * bookmark:<سورة>:<آية> -> وقت إضافة العلامة (ISO)
 * (غير «علامة الختمة» 🔖 اللي هي صفحة وحدة فقط)
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFIX = 'bookmark:';
const KEY_RE = /^bookmark:(\d+):(\d+)$/;

export interface VerseBookmark {
  surahId: number;
  verse: number;
  /** وقت إضافة العلامة (ISO) */
  savedAt: string;
}

const keyFor = (surahId: number, verse: number) => `${PREFIX}${surahId}:${verse}`;

/** يقرأ علامة محفوظة ويتأكد من شكلها، وإلا يرجع null */
export function parseBookmark(key: string, raw: string | null): VerseBookmark | null {
  const m = KEY_RE.exec(key);
  if (!m || raw === null || Number.isNaN(Date.parse(raw))) return null;
  return { surahId: Number(m[1]), verse: Number(m[2]), savedAt: raw };
}

/** يضيف العلامة لو ما كانت موجودة، ويشيلها لو موجودة. يرجع true لو صارت موجودة */
export async function toggleBookmark(surahId: number, verse: number): Promise<boolean> {
  const key = keyFor(surahId, verse);
  if (await AsyncStorage.getItem(key)) {
    await AsyncStorage.removeItem(key);
    return false;
  }
  await AsyncStorage.setItem(key, new Date().toISOString());
  return true;
}

export async function removeBookmark(surahId: number, verse: number): Promise<void> {
  await AsyncStorage.removeItem(keyFor(surahId, verse));
}

/** كل العلامات، الأحدث أولًا */
export async function getAllBookmarks(): Promise<VerseBookmark[]> {
  const keys = (await AsyncStorage.getAllKeys()).filter((k) => KEY_RE.test(k));
  if (keys.length === 0) return [];
  const pairs = await AsyncStorage.multiGet(keys);
  return pairs
    .map(([k, v]) => parseBookmark(k, v))
    .filter((b): b is VerseBookmark => b !== null)
    .sort((a, b) => b.savedAt.localeCompare(a.savedAt) || a.surahId - b.surahId || a.verse - b.verse);
}
