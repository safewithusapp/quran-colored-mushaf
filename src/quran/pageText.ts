/**
 * 📄 pageText — آيات كل صفحة من صفحات المصحف، لوضع «النص 🔠»
 *
 * الآية تنحسب على الصفحة اللي تبدأ فيها (نفس رقم الصفحة في الفهرس والبحث).
 * النص نفسه يجي من quran-text.json المفحوص، ما ينكتب ولا يتغيّر هنا.
 *
 *  صفحة ٤٩ → [ { سورة ٢، آيات ٢٨٣…٢٨٦ }, { سورة ٣ تبدأ، آيات ١…٩ } ]
 */

export interface VerseKey {
  s: number;
  v: number;
}

export interface PageSection<T extends VerseKey> {
  surahId: number;
  /** هل السورة تبدأ في هذي الصفحة؟ (أول آية فيها = ١) */
  startsSurah: boolean;
  verses: T[];
}

/** يوزّع الآيات على الصفحات: النتيجة [صفحة ١، صفحة ٢، …] وكل صفحة آياتها بترتيب المصحف */
export function buildPageIndex<T extends VerseKey>(
  verses: readonly T[],
  versePage: Record<string, number>,
  totalPages: number,
): T[][] {
  const pages: T[][] = Array.from({ length: totalPages }, () => []);
  for (const verse of verses) {
    const page = versePage[`${verse.s}:${verse.v}`];
    if (Number.isInteger(page) && page >= 1 && page <= totalPages) pages[page - 1].push(verse);
  }
  return pages;
}

/** يقسم آيات الصفحة حسب السورة، عشان نحط اسم السورة قبل أول آية منها */
export function pageSections<T extends VerseKey>(verses: readonly T[]): PageSection<T>[] {
  const sections: PageSection<T>[] = [];
  for (const verse of verses) {
    const last = sections[sections.length - 1];
    if (last && last.surahId === verse.s) last.verses.push(verse);
    else sections.push({ surahId: verse.s, startsSurah: verse.v === 1, verses: [verse] });
  }
  return sections;
}

/** هل نكتب البسملة فوق السورة؟ الفاتحة بسملتها هي الآية ١، والتوبة بدون بسملة */
export function needsBasmalaHeader(surahId: number): boolean {
  return surahId !== 1 && surahId !== 9;
}
