/**
 * 📄 pageVerses — آيات صفحة معيّنة من النص المفحوص (لوضع «النص 🔠» في المصحف)
 */
import pages from '@/quran/data/pages.json';
import { ALL_VERSES, VerseRecord } from '@/quran/verseService';
import { buildPageIndex, pageSections, PageSection } from '@/quran/pageText';

const PAGE_INDEX = buildPageIndex(ALL_VERSES, pages.versePage as Record<string, number>, pages.totalPages);

/** آيات الصفحة مقسّمة حسب السورة */
export function getPageSections(page: number): PageSection<VerseRecord>[] {
  return pageSections(PAGE_INDEX[page - 1] ?? []);
}
