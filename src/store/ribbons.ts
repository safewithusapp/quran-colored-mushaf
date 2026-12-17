/**
 * 🎀 ribbons — «الفواصل»: شرائط ملوّنة تحطها بين صفحات المصحف، مثل شرائط المصحف الورقي
 *
 *   🟥 الأحمر  → صفحة ٤٢      🟩 الأخضر → صفحة ٣٠٢
 *   🟦 الأزرق  → (ما حطيته)   🟨 الذهبي → صفحة ٥٨٢
 *
 * كل فاصل على صفحة وحدة، ولما تحطه على صفحة ثانية ينتقل لها.
 * محفوظة في الجوال: ribbon:<لون> -> {"page":42,"savedAt":"…"}
 * (بدون import عشان الفحص يشغّله لوحده: scripts/quran/verify-plan.mjs)
 */

export const RIBBONS = [
  { id: 'red', name: 'الأحمر', color: '#C62828' },
  { id: 'green', name: 'الأخضر', color: '#2E7D32' },
  { id: 'blue', name: 'الأزرق', color: '#1565C0' },
  { id: 'gold', name: 'الذهبي', color: '#D6A54A' },
] as const;

export type RibbonId = (typeof RIBBONS)[number]['id'];

export interface RibbonMark {
  page: number;
  /** وقت وضع الفاصل (ISO) */
  savedAt: string;
}

export const RIBBON_PREFIX = 'ribbon:';

export function ribbonKey(id: RibbonId): string {
  return `${RIBBON_PREFIX}${id}`;
}

export function isRibbonId(x: unknown): x is RibbonId {
  return RIBBONS.some((r) => r.id === x);
}

/** يقرأ فاصل محفوظ ويتأكد إن الصفحة من ١ إلى آخر صفحة والتاريخ صحيح، وإلا null */
export function parseRibbon(raw: string | null, totalPages: number): RibbonMark | null {
  if (raw === null || raw.length > 200) return null;
  try {
    const value = JSON.parse(raw);
    if (!value || typeof value !== 'object') return null;
    const { page, savedAt } = value as { page?: unknown; savedAt?: unknown };
    if (typeof page !== 'number' || !Number.isInteger(page) || page < 1 || page > totalPages) return null;
    if (typeof savedAt !== 'string' || savedAt.length > 40 || Number.isNaN(Date.parse(savedAt))) return null;
    return { page, savedAt };
  } catch {
    return null;
  }
}

/** ألوان الفواصل اللي على هذي الصفحة (للنقطة الملوّنة في رأس المصحف) */
export function ribbonsOnPage(marks: Partial<Record<RibbonId, RibbonMark | null>>, page: number): RibbonId[] {
  return RIBBONS.filter((r) => marks[r.id]?.page === page).map((r) => r.id);
}
