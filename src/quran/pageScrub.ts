/**
 * 🎚️ pageScrub — شريط التنقّل بين الصفحات أسفل المصحف (بدون أي import عشان الفحص يشغّله لوحده)
 *
 * الشريط من اليمين لليسار مثل المصحف: أقصى اليمين = صفحة ١، أقصى اليسار = آخر صفحة.
 * الفحص: scripts/quran/verify-search.mjs
 */

/** مكان الإصبع على الشريط (x من اليسار) → رقم الصفحة */
export function pageFromPosition(x: number, width: number, totalPages: number): number {
  if (!(width > 0) || !Number.isFinite(x)) return 1;
  const ratio = Math.min(1, Math.max(0, x / width));
  return Math.round((1 - ratio) * (totalPages - 1)) + 1;
}

/** رقم الصفحة → مكانها على الشريط (x من اليسار) */
export function positionFromPage(page: number, width: number, totalPages: number): number {
  if (totalPages <= 1) return width;
  const p = Math.min(totalPages, Math.max(1, Math.round(page)));
  return (1 - (p - 1) / (totalPages - 1)) * width;
}
