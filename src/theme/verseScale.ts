/**
 * 🔠 verseScale — حجم خط الآيات (يكبّر ويصغّر النص في البحث و«آياتي» وآية اليوم)
 *
 *  [صغير] [عادي] [كبير] [أكبر] [الأكبر]
 *   ٨٥٪    ١٠٠٪    ١١٥٪    ١٣٠٪     ١٥٠٪
 *
 * صفحة المصحف نفسها ما تتأثر: سطورها ثابتة مثل المصحف المطبوع.
 * محفوظ في الجوال: settings:verseScale -> '1.15' مثلًا
 */

export const VERSE_SCALES = [
  { value: 0.85, label: 'صغير' },
  { value: 1, label: 'عادي' },
  { value: 1.15, label: 'كبير' },
  { value: 1.3, label: 'أكبر' },
  { value: 1.5, label: 'الأكبر' },
] as const;

export const DEFAULT_VERSE_SCALE = 1;

/** يقرأ القيمة المحفوظة؛ أي قيمة مو من القائمة = عادي */
export function parseVerseScale(raw: string | null): number {
  if (raw === null) return DEFAULT_VERSE_SCALE;
  const n = Number(raw);
  return VERSE_SCALES.some((s) => s.value === n) ? n : DEFAULT_VERSE_SCALE;
}

/** الحجم بعد التكبير، رقم صحيح عشان النص يطلع واضح */
export function scaled(size: number, scale: number): number {
  return Math.round(size * scale);
}
