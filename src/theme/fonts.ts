/**
 * 🖌️ fonts — خط المصحف العثماني الرسمي
 *
 * الخط: KFGQPC Uthmanic Script HAFS
 * المصدر: مجمّع الملك فهد لطباعة المصحف الشريف 🕌
 * موقّع رقمياً ومجاني للاستخدام
 *
 * ✨ ميزة سحرية في هذا الخط:
 * لما تكتب رمز ۝ (U+06DD) وبعده رقم بالعربي
 * الخط يرسمه تلقائياً داخل دائرة مزخرفة مثل المصحف المطبوع بالضبط!
 * مثال:  ۝١  →  ۝ بداخلها ١
 */

/** اسم الخط كما يُستخدم في fontFamily */
export const QURAN_FONT = 'UthmanicHafs';

/** خريطة الخطوط لتحميلها في App.tsx عبر expo-font */
export const FONT_MAP = {
  [QURAN_FONT]: require('../../assets/fonts/UthmanicHafs.otf'),
};

// ═══════════════════════════════
// أدوات الأرقام العربية
// ═══════════════════════════════

const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

/** 1 → ١ ، 255 → ٢٥٥ */
export function toArabicNumerals(n: number): string {
  return String(n).replace(/\d/g, (d) => ARABIC_DIGITS[parseInt(d, 10)]);
}

/**
 * 🔮 علامة نهاية الآية المزخرفة
 * يرجّع: ۝ + الرقم بالعربي
 * الخط العثماني يحوّلها لدائرة مزخرفة فيها الرقم تلقائياً
 */
export function ayahMark(verseNumber: number): string {
  return `۝${toArabicNumerals(verseNumber)}`;
}

// ═══════════════════════════════
// مقاسات نص المصحف
// ═══════════════════════════════

/** مقاسات مضبوطة لتشبه المصحف المطبوع */
export const MUSHAF_TEXT = {
  fontSize: 25,
  lineHeight: 58,   // تباعد سطور واسع مثل المصحف
  ayahMarkSize: 25,
} as const;
