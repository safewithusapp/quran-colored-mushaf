import AsyncStorage from '@react-native-async-storage/async-storage';

// 💾 كل التخزين محلي في جوال المستخدم فقط — ما يرسل أي بيانات لأي خادم
// مفاتيح التخزين:
// highlight:<surahId>:<verseNum>  -> لون الآية
// dailyVerse:shownIndexes          -> مصفوفة أرقام الآيات اللي ظهرت
// dailyVerse:lastShownDate         -> آخر تاريخ ظهرت فيه آية

const HIGHLIGHT_PREFIX = 'highlight:';

export async function getVerseHighlight(
  surahId: number,
  verse: number
): Promise<string | null> {
  return AsyncStorage.getItem(`${HIGHLIGHT_PREFIX}${surahId}:${verse}`);
}

export async function setVerseHighlight(
  surahId: number,
  verse: number,
  color: string | null
): Promise<void> {
  const key = `${HIGHLIGHT_PREFIX}${surahId}:${verse}`;
  if (color === null) {
    await AsyncStorage.removeItem(key);
  } else {
    await AsyncStorage.setItem(key, color);
  }
}

export async function getAllHighlightsForSurah(
  surahId: number,
  verseCount: number
): Promise<Record<number, string>> {
  const keys = Array.from(
    { length: verseCount },
    (_, i) => `${HIGHLIGHT_PREFIX}${surahId}:${i + 1}`
  );
  const pairs = await AsyncStorage.multiGet(keys);
  const result: Record<number, string> = {};
  pairs.forEach(([key, value]) => {
    if (value) {
      const verseNum = Number(key.split(':')[2]);
      result[verseNum] = value;
    }
  });
  return result;
}

/**
 * نفس بيانات التلوين، لكن بصيغة "سورة:آية" -> لون — المطلوبة لحقن CSS
 * داخل صفحة المصحف الحقيقية (فئات quran-madina-html-SSS-VVV).
 * تمسح كل مفاتيح AsyncStorage دفعة وحدة بدل الاعتماد على عدد آيات معروف مسبقًا.
 */
export async function getAllHighlightsForSurahAsMap(
  surahId: number
): Promise<Record<string, string>> {
  const allKeys = await AsyncStorage.getAllKeys();
  const prefix = `${HIGHLIGHT_PREFIX}${surahId}:`;
  const matching = allKeys.filter((k) => k.startsWith(prefix));
  if (matching.length === 0) return {};
  const pairs = await AsyncStorage.multiGet(matching);
  const result: Record<string, string> = {};
  pairs.forEach(([key, value]) => {
    if (value) {
      const verseNum = key.slice(prefix.length);
      result[`${surahId}:${verseNum}`] = value;
    }
  });
  return result;
}

const SHOWN_KEY = 'dailyVerse:shownIndexes';

export async function getShownVerseIndexes(): Promise<number[]> {
  const raw = await AsyncStorage.getItem(SHOWN_KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function addShownVerseIndex(index: number): Promise<void> {
  const current = await getShownVerseIndexes();
  current.push(index);
  await AsyncStorage.setItem(SHOWN_KEY, JSON.stringify(current));
}

export async function resetShownVerseIndexes(): Promise<void> {
  await AsyncStorage.setItem(SHOWN_KEY, JSON.stringify([]));
}

/**
 * كل ألوان الآيات في المصحف كله، بصيغة "سورة:آية" -> لون.
 * قارئ صفحات المدينة يعرض أكثر من سورة في الصفحة، فيحتاج الألوان كلها مرة وحدة.
 */
export async function getAllHighlights(): Promise<Record<string, string>> {
  const allKeys = await AsyncStorage.getAllKeys();
  const matching = allKeys.filter((k) => /^highlight:\d+:\d+$/.test(k));
  if (matching.length === 0) return {};
  const pairs = await AsyncStorage.multiGet(matching);
  const result: Record<string, string> = {};
  pairs.forEach(([key, value]) => {
    if (value) result[key.slice(HIGHLIGHT_PREFIX.length)] = value;
  });
  return result;
}
