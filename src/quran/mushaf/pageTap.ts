/**
 * 📖 pageTap — «وضع القراءة الكاملة»: ضغطة على مكان فاضي في صفحة المصحف تخفي الأزرار، وضغطة ثانية ترجعها
 *
 *   👆 على آية           → نافذة الآية (تلوين، ملاحظة...) مثل قبل، والأزرار ما تتغير
 *   👆 والنافذة مفتوحة   → تنقفل النافذة بس
 *   👆 على مكان فاضي     → تختفي الأزرار (أو ترجع)
 *
 * PAGE_TAP_JS ينحط كما هو داخل صفحة القارئ (hostPage)، والفحص يشغّل نفس النص:
 * scripts/quran/verify-mushaf.mjs (بدون import عشان الفحص يشغّله لوحده)
 */

/** الأشياء اللي الضغط عليها مو «ضغطة على الصفحة»: الآيات، نافذة الآية، رأس السورة، والأزرار */
export const NOT_PAGE_SELECTOR =
  '.quran-madina-html-part, quran-madina-html-aya-popup, quran-madina-html-header, a, button, input, textarea';

/** نفس الدالة بصيغة JS عادية، تنحط في صفحة القارئ */
export const PAGE_TAP_JS = `function isPageTap(target, popupWasOpen) {
  if (popupWasOpen) return false;
  if (!target || typeof target.closest !== 'function') return false;
  return !target.closest(${JSON.stringify(NOT_PAGE_SELECTOR)});
}`;

/** الأزرار تبان لو ما أخفاها القارئ، أو لو فيه نافذة مفتوحة أو وضع «النص» شغّال */
export function chromeShown(hidden: boolean, open: { sheet: boolean; textMode: boolean }): boolean {
  return !hidden || open.sheet || open.textMode;
}
