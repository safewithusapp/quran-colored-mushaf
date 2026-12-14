/**
 * 📖 verseService — كل ما يخص بيانات الآيات والسور
 * الشاشات تستدعي هذه الخدمة، ما تتعامل مباشرة مع الملفات
 */
import allVerses from '@/quran/data/quran-text.json';
import chapters from '@/quran/data/chapters.json';

export interface VerseRecord {
  s: number; // رقم السورة
  v: number; // رقم الآية
  t: string; // نص الآية (عثماني)
  n: string; // اسم السورة
}

export interface Chapter {
  id: number;
  name: string;
  transliteration: string;
  translation: string;
  type: 'meccan' | 'medinan';
  total_verses: number;
}

export const ALL_VERSES = allVerses as VerseRecord[];
export const ALL_CHAPTERS = chapters as Chapter[];
export const TOTAL_VERSES = ALL_VERSES.length; // 6236

/** البسملة كما هي في المصدر (الآية الأولى من الفاتحة) — لا تُكتب يدويًا */
export const BASMALA_TEXT = ALL_VERSES[0].t;

const VERSE_INDEX = new Map(ALL_VERSES.map((x) => [`${x.s}:${x.v}`, x]));

/** اجلب آية واحدة بالرقم (من النص المفحوص)، أو undefined لو ما لها وجود */
export function getVerse(surahId: number, verse: number): VerseRecord | undefined {
  return VERSE_INDEX.get(`${surahId}:${verse}`);
}

/** اجلب بيانات سورة بالرقم */
export function getChapter(surahId: number): Chapter | undefined {
  return ALL_CHAPTERS.find((c) => c.id === surahId);
}

/** اجلب آيات سورة معينة */
export function getChapterVerses(surahId: number): VerseRecord[] {
  return ALL_VERSES.filter((v) => v.s === surahId);
}

/** ترجمة نوع السورة للعربية */
export function getSurahTypeAr(type: string): string {
  return type === 'meccan' ? 'مكية' : 'مدنية';
}
