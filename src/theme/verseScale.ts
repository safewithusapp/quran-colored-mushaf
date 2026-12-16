/**
 * 🔠 verseScale — حجم خط الآيات: المستخدم يختار الحجم اللي يبغاه
 *
 *   [أ−]   ١١٥٪   [أ+]     ← كل ضغطة تكبّر أو تصغّر ٥٪، من ٧٠٪ إلى ٢٥٠٪
 *
 * يكبّر الآيات في وضع «النص 🔠» داخل المصحف، والبحث، و«آياتي»، وآية اليوم.
 * صفحة المصحف المطبوعة نفسها ما تتأثر: سطورها ثابتة مثل المصحف الورقي.
 * محفوظ في الجوال: settings:verseScale -> '1.15' مثلًا
 */

export const MIN_VERSE_SCALE = 0.7;
export const MAX_VERSE_SCALE = 2.5;
export const VERSE_SCALE_STEP = 0.05;
export const DEFAULT_VERSE_SCALE = 1;

/** يقرّب لأقرب ٥٪ ويحصر بين الأصغر والأكبر */
export function clampVerseScale(scale: number): number {
  if (!Number.isFinite(scale)) return DEFAULT_VERSE_SCALE;
  const snapped = Math.round(scale / VERSE_SCALE_STEP) * VERSE_SCALE_STEP;
  const clamped = Math.min(MAX_VERSE_SCALE, Math.max(MIN_VERSE_SCALE, snapped));
  return Math.round(clamped * 100) / 100;
}

/** يقرأ القيمة المحفوظة؛ أي قيمة غريبة أو فاضية = عادي */
export function parseVerseScale(raw: string | null): number {
  if (raw === null || raw.trim() === '') return DEFAULT_VERSE_SCALE;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < MIN_VERSE_SCALE || n > MAX_VERSE_SCALE) return DEFAULT_VERSE_SCALE;
  return clampVerseScale(n);
}

/** ضغطة «أ+» (dir = 1) أو «أ−» (dir = -1) */
export function stepVerseScale(scale: number, dir: 1 | -1): number {
  return clampVerseScale(clampVerseScale(scale) + dir * VERSE_SCALE_STEP);
}

/** النسبة المئوية للعرض: 1.15 → 115 */
export function scalePercent(scale: number): number {
  return Math.round(clampVerseScale(scale) * 100);
}

/** الحجم بعد التكبير، رقم صحيح عشان النص يطلع واضح */
export function scaled(size: number, scale: number): number {
  return Math.round(size * scale);
}
