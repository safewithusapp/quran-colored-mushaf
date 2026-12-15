/**
 * 🎯 verseJump — «انتقل لآية»: رقم السورة + رقم الآية (بدون أي import عشان الفحص يشغّله لوحده)
 * يقبل الأرقام العربية (٠-٩) والعادية.
 * الفحص: scripts/quran/verify-search.mjs
 */

/** «٢٥٥» أو «255» → 255؛ أي شي ثاني → null */
export function parseArabicInt(text: string): number | null {
  const western = text.trim().replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  if (!/^\d{1,3}$/.test(western)) return null;
  const n = Number(western);
  return n >= 1 ? n : null;
}

/** رقم سورة صحيح (١ إلى عدد السور) أو null */
export function parseSurahNumber(text: string, verseCounts: number[]): number | null {
  const n = parseArabicInt(text);
  return n !== null && n <= verseCounts.length ? n : null;
}

/**
 * يرجع السورة والآية لو الاثنين صحيحين، وإلا null.
 * verseCounts[i] = عدد آيات السورة رقم i + 1
 */
export function resolveVerseJump(
  surahText: string,
  verseText: string,
  verseCounts: number[],
): { surahId: number; verse: number } | null {
  const surahId = parseSurahNumber(surahText, verseCounts);
  const verse = parseArabicInt(verseText);
  if (surahId === null || verse === null || verse > verseCounts[surahId - 1]) return null;
  return { surahId, verse };
}
