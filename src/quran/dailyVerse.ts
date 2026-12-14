import allVerses from '@/quran/data/quran-text.json';
import {
  addShownVerseIndex,
  getShownVerseIndexes,
  resetShownVerseIndexes,
} from '@/store/storage';

export interface VerseRecord {
  s: number; // رقم السورة
  v: number; // رقم الآية
  t: string; // نص الآية
  n: string; // اسم السورة
}

const VERSES = allVerses as VerseRecord[];
const TOTAL = VERSES.length; // 6236

/**
 * 🌙 يرجع آية عشوائية جديدة لم تظهر من قبل.
 * لما تنتهي كل الآيات الـ 6236، يبدأ الدورة من جديد تلقائيًا.
 */
export async function getNextDailyVerse(): Promise<VerseRecord> {
  let shown = await getShownVerseIndexes();

  if (shown.length >= TOTAL) {
    await resetShownVerseIndexes();
    shown = [];
  }

  const shownSet = new Set(shown);
  let index: number;
  do {
    index = Math.floor(Math.random() * TOTAL);
  } while (shownSet.has(index));

  await addShownVerseIndex(index);
  return VERSES[index];
}

export function getSurahId(verse: VerseRecord): number {
  return verse.s;
}
