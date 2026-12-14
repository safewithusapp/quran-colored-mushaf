/**
 * 🖌️ fonts — خط المصحف
 *
 * الخط: QMH New Madina — من مكتبة quran-madina-html (طارق الديب، رخصة «وقف» العامة 2.0)
 * لماذا هذا الخط؟ لأنه مصمم لنفس النص الذي نعرضه (src/quran/data/quran-text.json)،
 * فكل علامة ضبط ووقف تظهر صحيحة. الخط السابق كان مصممًا لنص آخر فظهرت بعض العلامات خطأ.
 * الملف madina-qmh.ttf هو نفس ملف woff2 الأصلي محوّلًا لصيغة ttf فقط، وبصمته يفحصها
 * scripts/quran/verify-text.mjs في كل تحديث.
 *
 * ✨ لما تكتب رمز ۝ (U+06DD) وبعده رقم بالعربي، الخط يرسمه داخل دائرة مزخرفة
 * مثال:  ۝١  →  ۝ بداخلها ١
 */

/** اسم الخط كما يُستخدم في fontFamily */
export const QURAN_FONT = 'QMHNewMadina';

/** خريطة الخطوط لتحميلها في App.tsx عبر expo-font */
export const FONT_MAP = {
  [QURAN_FONT]: require('../../assets/fonts/madina-qmh.ttf'),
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
  fontSize: 22,
  lineHeight: 68,   // تباعد سطور واسع مثل المصحف
  ayahMarkSize: 22,
} as const;
