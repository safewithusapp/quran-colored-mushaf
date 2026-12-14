/**
 * 📄 pageService — أرقام صفحات مصحف المدينة (١٤٤١هـ، ٦٠٤ صفحة)
 * البيانات في src/quran/data/pages.json، مبنية آليًا من نفس مصدر صفحات المصحف
 * (npm run quran:build) ومفحوصة في npm run quran:verify.
 */
import pages from '@/quran/data/pages.json';

export const TOTAL_PAGES: number = pages.totalPages;

const versePage = pages.versePage as Record<string, number>;

/** يحصر رقم الصفحة بين ١ و ٦٠٤ */
export function clampPage(page: number): number {
  if (!Number.isFinite(page)) return 1;
  return Math.min(TOTAL_PAGES, Math.max(1, Math.round(page)));
}

/** في أي صفحة تبدأ هذه الآية؟ (لو الآية غير موجودة: صفحة أول السورة، وإلا الصفحة ١) */
export function getPageForVerse(surahId: number, verse = 1): number {
  return versePage[`${surahId}:${verse}`] ?? versePage[`${surahId}:1`] ?? 1;
}

/** أول سورة تظهر في هذه الصفحة */
export function getSurahForPage(page: number): number {
  return pages.pageSura[clampPage(page) - 1];
}

/** الجزء اللي تنتمي له هذه الصفحة */
export function getJuzForPage(page: number): number {
  return pages.pageJuz[clampPage(page) - 1];
}

/** أول صفحة في الجزء (١ إلى ٣٠) */
export function getJuzStartPage(juz: number): number {
  const index = pages.pageJuz.indexOf(juz);
  return index >= 0 ? index + 1 : 1;
}
