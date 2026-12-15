/**
 * 🖼️ shareCard — بيانات صورة «شارك الآية»
 *
 * النص يُؤخذ كما هو من النص المفحوص (quran-text.json) بدون أي تعديل،
 * ويُضاف بعده فقط رمز نهاية الآية ۝ مع رقمها (الخط يرسمه دائرة مزخرفة).
 * الفحص (npm run quran:verify → verify-share.mjs) يتأكد إن نص كل الـ ٦٢٣٦ آية في الصورة مطابق للمصدر.
 *
 * ملاحظة: هذا الملف بدون أي import عشان الفحص يقدر يشغّله لوحده.
 */

export interface ShareVerse {
  s: number; // رقم السورة
  v: number; // رقم الآية
  t: string; // نص الآية من المصدر المفحوص
  n: string; // اسم السورة
}

export interface ShareCard {
  /** نص الآية كما هو في المصدر */
  verse: string;
  /** رمز نهاية الآية مع رقمها: ۝ + الرقم بالعربي */
  mark: string;
  /** سطر تحت الآية: سورة البقرة · الآية ٢٥٥ */
  caption: string;
  /** اسم التطبيق أسفل الصورة */
  brand: string;
  /** اسم ملف الصورة */
  fileName: string;
}

export const SHARE_BRAND = 'المصحف الملوّن · القرآن الكريم';

const AR = '٠١٢٣٤٥٦٧٨٩';
function arabicNum(n: number): string {
  return String(n).replace(/\d/g, (d) => AR[Number(d)]);
}

export function buildShareCard(verse: ShareVerse): ShareCard {
  return {
    verse: verse.t,
    mark: '۝' + arabicNum(verse.v),
    caption: `سورة ${verse.n} · الآية ${arabicNum(verse.v)}`,
    brand: SHARE_BRAND,
    fileName: `aya-${verse.s}-${verse.v}.png`,
  };
}

/**
 * 📋 نص «انسخ الآية»: الآية كما هي من النص المفحوص بين قوسين مزخرفين،
 * وبعدها اسم السورة ورقم الآية. مثال: ﴿…﴾ [الفاتحة: ١]
 */
export function buildCopyText(verse: ShareVerse): string {
  return `\uFD3F${verse.t}\uFD3E [${verse.n}: ${arabicNum(verse.v)}]`;
}

/** الصورة اللي ترجع من صفحة القارئ لازم تكون PNG بصيغة data URL فقط (وحد أقصى ١٠ ميجا) */
export const MAX_SHARE_DATA_URL = 10 * 1024 * 1024;
export function isPngDataUrl(value: unknown): value is string {
  return typeof value === 'string'
    && value.length <= MAX_SHARE_DATA_URL
    && /^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
}
