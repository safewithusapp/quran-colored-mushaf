/**
 * 📚 verseGroups — يجمع آياتك (الملوّنة، الملاحظات، العلامات) تحت اسم كل سورة
 *
 *  📖 البقرة (٣)        ← عنوان: السورة وعدد آياتك فيها
 *     آية ٥ · آية ٢٥٥ · آية ٢٨٦
 *  📖 آل عمران (١)
 *
 * السور بترتيب المصحف، والآيات داخل كل سورة من الأصغر للأكبر.
 * ما يغيّر أي شي محفوظ، بس طريقة العرض.
 */

export interface VerseRef {
  surahId: number;
  verse: number;
}

export interface SurahGroup<T extends VerseRef> {
  surahId: number;
  data: T[];
}

export function groupBySurah<T extends VerseRef>(items: readonly T[]): SurahGroup<T>[] {
  const bySurah = new Map<number, T[]>();
  for (const item of items) {
    const list = bySurah.get(item.surahId);
    if (list) list.push(item);
    else bySurah.set(item.surahId, [item]);
  }
  return [...bySurah.keys()]
    .sort((a, b) => a - b)
    .map((surahId) => ({
      surahId,
      data: [...(bySurah.get(surahId) as T[])].sort((a, b) => a.verse - b.verse),
    }));
}
