/**
 * 📝 notesService — ملاحظات القارئ على الآيات
 * محفوظة على الجوال فقط (AsyncStorage)، ما تطلع لأي خادم.
 *
 * note:<سورة>:<آية> -> { text, updatedAt }
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const NOTE_PREFIX = 'note:';
/** أقصى طول للملاحظة الواحدة */
export const NOTE_MAX_LENGTH = 2000;

export interface VerseNote {
  surahId: number;
  verse: number;
  text: string;
  /** وقت آخر تعديل (ISO) */
  updatedAt: string;
}

const keyFor = (surahId: number, verse: number) => `${NOTE_PREFIX}${surahId}:${verse}`;

/** يقرأ ملاحظة محفوظة ويتأكد من شكلها، وإلا يرجع null */
export function parseNote(key: string, raw: string | null): VerseNote | null {
  const m = /^note:(\d+):(\d+)$/.exec(key);
  if (!m || raw === null) return null;
  try {
    const value = JSON.parse(raw);
    if (typeof value?.text !== 'string' || typeof value.updatedAt !== 'string') return null;
    const text = value.text.trim();
    if (!text) return null;
    return { surahId: Number(m[1]), verse: Number(m[2]), text, updatedAt: value.updatedAt };
  } catch {
    return null;
  }
}

export async function getNote(surahId: number, verse: number): Promise<VerseNote | null> {
  const key = keyFor(surahId, verse);
  return parseNote(key, await AsyncStorage.getItem(key));
}

/** يحفظ الملاحظة؛ النص الفاضي يمسحها */
export async function saveNote(surahId: number, verse: number, text: string): Promise<VerseNote | null> {
  const clean = text.trim().slice(0, NOTE_MAX_LENGTH);
  if (!clean) {
    await deleteNote(surahId, verse);
    return null;
  }
  const note: VerseNote = { surahId, verse, text: clean, updatedAt: new Date().toISOString() };
  await AsyncStorage.setItem(keyFor(surahId, verse), JSON.stringify({ text: note.text, updatedAt: note.updatedAt }));
  return note;
}

export async function deleteNote(surahId: number, verse: number): Promise<void> {
  await AsyncStorage.removeItem(keyFor(surahId, verse));
}

/** كل الملاحظات بترتيب المصحف */
export async function getAllNotes(): Promise<VerseNote[]> {
  const keys = (await AsyncStorage.getAllKeys()).filter((k) => /^note:\d+:\d+$/.test(k));
  if (keys.length === 0) return [];
  const pairs = await AsyncStorage.multiGet(keys);
  return pairs
    .map(([k, v]) => parseNote(k, v))
    .filter((n): n is VerseNote => n !== null)
    .sort((a, b) => a.surahId - b.surahId || a.verse - b.verse);
}
