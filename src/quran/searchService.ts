/**
 * 🔍 searchService — البحث في نص القرآن (كل الآيات داخل التطبيق، بدون إنترنت)
 */
import { ALL_VERSES, VerseRecord } from '@/quran/verseService';
import { verseSearchForms, normalizeQuery, formsMatch } from '@/quran/arabicSearch';

/** أقل عدد حروف للبحث، عشان ما تطلع آلاف النتائج من حرف واحد */
export const MIN_QUERY_LENGTH = 2;
/** أقصى عدد نتائج نعرضه مرة وحدة */
export const MAX_RESULTS = 200;

let index: { verse: VerseRecord; forms: [string, string, string] }[] | null = null;

/** نجهّز صيغ البحث مرة وحدة أول ما يُستخدم البحث */
function getIndex() {
  if (!index) index = ALL_VERSES.map((verse) => ({ verse, forms: verseSearchForms(verse.t) }));
  return index;
}

export interface SearchResult {
  verses: VerseRecord[];
  /** العدد الكامل للنتائج (حتى لو عرضنا أول ٢٠٠ فقط) */
  total: number;
}

export function searchVerses(query: string): SearchResult {
  const q = normalizeQuery(query);
  if (q.replace(/\s/g, '').length < MIN_QUERY_LENGTH) return { verses: [], total: 0 };
  const verses: VerseRecord[] = [];
  let total = 0;
  for (const item of getIndex()) {
    if (formsMatch(item.forms, q)) {
      total += 1;
      if (verses.length < MAX_RESULTS) verses.push(item.verse);
    }
  }
  return { verses, total };
}
