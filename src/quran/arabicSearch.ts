/**
 * 🔍 arabicSearch — تجهيز النص العربي للبحث (بدون أي استيراد، عشان يُفحص آليًا)
 *
 * نص المصحف بالرسم العثماني فيه تشكيل وعلامات وقف وحروف صغيرة، والمستخدم يكتب
 * بالإملاء العادي. فنحوّل الاثنين لصيغة بسيطة واحدة قبل المقارنة:
 *  - نحذف التشكيل والعلامات القرآنية والتطويل
 *  - نوحّد الألف (أ إ آ ٱ ← ا)، والياء (ى ← ي)، والتاء المربوطة (ة ← ه)، والهمزات على الواو والياء
 *  - الألف الخنجرية الصغيرة (ٰ) نحذفها في صيغة، ونخليها ألفًا في صيغة ثانية،
 *    عشان «الرحمن» و«الصلاة» و«موسى» كلها تنلقى مثل ما يكتبها الناس
 *
 * هذا للبحث فقط: النص المعروض في التطبيق ما يتغير أبدًا.
 */

const DAGGER_ALEF = 'ٰ';
// التشكيل والعلامات القرآنية الصغيرة والتطويل (بدون الألف الخنجرية، نعالجها لحالها)
const MARKS = /[ؐ-ًؚ-ٟۖ-ۭـ]/g;

function unify(text: string): string {
  return text
    .replace(/[آأإٱٲٳ]/g, 'ا') // آ أ إ ٱ
    .replace(/\u0621ا/g, 'ا') // ءامنوا (رسم عثماني) = آمنوا
    .replace(/ى/g, 'ي') // ى
    .replace(/ة/g, 'ه') // ة
    .replace(/ؤ/g, 'و') // ؤ
    .replace(/ئ/g, 'ي') // ئ
    .replace(/ی/g, 'ي') // ی
    .replace(/\s+/g, ' ')
    .trim();
}

/** صيغ البحث لآية واحدة: بدون الألف الصغيرة، ومعها ألفًا، وبدون مسافات (عشان «يا أيها» = «يٰأيها») */
export function verseSearchForms(text: string): [string, string, string] {
  const base = text.replace(MARKS, '');
  const dropped = unify(base.replace(new RegExp(DAGGER_ALEF, 'g'), ''));
  // الياء الصغيرة (ۦ ۧ) تصير ياء: إبرٰهـۧم ← ابراهيم ، النبيـۧن ← النبيين
  const withSmallYa = text.replace(/[\u06E6\u06E7]/g, 'ي').replace(MARKS, '');
  const asAlef = unify(
    withSmallYa
      .replace(new RegExp(`[وى]${DAGGER_ALEF}`, 'g'), 'ا') // الصلوٰة ← الصلاة ، موسىٰ ← موسا
      .replace(new RegExp(DAGGER_ALEF, 'g'), 'ا'),
  );
  return [dropped, asAlef, asAlef.replace(/ /g, '')];
}

/** يجهّز اللي كتبه المستخدم بنفس الطريقة */
export function normalizeQuery(query: string): string {
  return unify(query.replace(MARKS, '').replace(new RegExp(DAGGER_ALEF, 'g'), ''));
}

/** هل الآية فيها الكلمة المطلوبة؟ (الصيغتان الأوليان بمسافاتها، والأخيرة بدون مسافات) */
export function formsMatch(forms: readonly string[], normalizedQuery: string): boolean {
  if (!normalizedQuery) return false;
  const compact = normalizedQuery.replace(/ /g, '');
  return forms.some((f, i) => (i === 2 ? f.includes(compact) : f.includes(normalizedQuery)));
}
