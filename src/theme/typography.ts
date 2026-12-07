// 🔤 نظام الخطوط — مُصمَّم أصلاً للعربية مع دعم اللاتينية
import { Platform } from 'react-native';

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 📏 أحجام الخطوط
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export const FONT_SIZE = {
  xs:      12,  // تلميحات صغيرة
  sm:      13,  // نص ثانوي
  md:      15,  // نص عادي
  lg:      18,  // عناوين صغيرة / اسم السورة
  xl:      20,  // عناوين متوسطة
  xxl:     22,  // عناوين كبيرة
  display: 32,  // العنوان الرئيسي في الشاشة الرئيسية
  verse:   24,  // نص الآيات القرآنية (أكبر من العادي لقراءة مريحة)
} as const;

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ⚖️ أوزان الخطوط
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export const FONT_WEIGHT = {
  regular: '400' as const,
  medium:  '600' as const,
  bold:    '700' as const,
} as const;

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 📐 ارتفاعات الأسطر — مهمة جداً للعربية!
// العربية تحتاج lineHeight أكبر من الإنجليزية
// بسبب الحركات (فتحة، ضمة، كسرة) فوق وتحت الحروف
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export const LINE_HEIGHT = {
  verse:    46,  // آيات مصحف — مساحة كافية للحركات والتشكيل
  heading:  36,  // عناوين السور
  body:     28,  // نص عادي (قائمة، وصف)
  tight:    22,  // نص مضغوط (badges, chips)
} as const;

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🗛 أسماء الخطوط حسب المنصة
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// iOS  → يستخدم "Geeza Pro" (أفضل خط عربي على iOS)
// Android → يستخدم "Noto Naskh Arabic" (واضح ومريح)
// Web  → يفضّل Cairo (Google Fonts) ثم النظام
export const FONT_FAMILY = {
  arabic: Platform.select({
    ios:     'GeezaPro',           // مدمج في iOS — جميل وواضح
    android: 'NotoNaskhArabic',   // مدمج في Android 7+ — نسخي مريح
    default: 'System',
  }) as string,

  // للأرقام والنصوص اللاتينية
  latin: Platform.select({
    ios:     'System',
    android: 'Roboto',
    default: 'System',
  }) as string,
} as const;

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🎨 أنماط جاهزة (Text Styles) للاستخدام السريع
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export const TEXT_STYLE = {
  // عنوان الصفحة الرئيسية «القرآن الكريم»
  displayTitle: {
    fontSize:   FONT_SIZE.display,
    fontWeight: FONT_WEIGHT.bold,
    lineHeight: 44,
    textAlign:  'center' as const,
    writingDirection: 'rtl' as const,
  },

  // اسم السورة في الفهرس
  surahName: {
    fontSize:   FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    lineHeight: LINE_HEIGHT.heading,
    textAlign:  'right' as const,
    writingDirection: 'rtl' as const,
  },

  // معلومات السورة (مكية / مدنية / عدد الآيات)
  surahMeta: {
    fontSize:   FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.regular,
    lineHeight: LINE_HEIGHT.body,
    textAlign:  'right' as const,
  },

  // نص الآية في الموديل
  verseText: {
    fontSize:         FONT_SIZE.verse,
    fontWeight:       FONT_WEIGHT.regular,
    lineHeight:       LINE_HEIGHT.verse,
    textAlign:        'right' as const,
    writingDirection: 'rtl' as const,
    // تحسين رسم الحروف العربية
    includeFontPadding: false,       // Android: يزيل padding إضافي
    textAlignVertical:  'center' as const,
  },

  // رقم الآية (badge)
  verseNumber: {
    fontSize:   FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.bold,
    lineHeight: LINE_HEIGHT.tight,
    textAlign:  'center' as const,
  },

  // العنوان الصغير (header الشاشات)
  screenTitle: {
    fontSize:   FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.bold,
    lineHeight: LINE_HEIGHT.heading,
    textAlign:  'center' as const,
  },

  // نص عادي (أزرار، وصف)
  body: {
    fontSize:   FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.regular,
    lineHeight: LINE_HEIGHT.body,
    textAlign:  'right' as const,
    writingDirection: 'rtl' as const,
  },
} as const;
