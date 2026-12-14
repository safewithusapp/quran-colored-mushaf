/**
 * 📅 khatmahPlan — حساب ورد الختمة اليومي (بدون أي import عشان الفحص يشغّله لوحده)
 *
 * الخطة: ختمة كاملة (١ إلى ٦٠٤) في عدد أيام يختاره القارئ، تبدأ من تاريخ معيّن.
 * ورد كل يوم = قطعة متتالية من الصفحات، والقطع ما تتداخل وتغطي المصحف كامل.
 * الفحص: scripts/quran/verify-plan.mjs
 */

export interface KhatmahPlan {
  /** عدد أيام الختمة */
  days: number;
  /** يوم البداية بصيغة YYYY-MM-DD (تاريخ الجوال) */
  startDate: string;
}

export interface TodayWird {
  /** رقم اليوم (١ = أول يوم) */
  day: number;
  totalDays: number;
  fromPage: number;
  toPage: number;
  /** اليوم بعد نهاية الخطة */
  ended: boolean;
}

export const PLAN_DAY_OPTIONS = [7, 10, 15, 30, 60, 90];
export const MAX_PLAN_DAYS = 365;

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** تاريخ اليوم بصيغة YYYY-MM-DD حسب ساعة الجوال */
export function localDateString(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** عدد الأيام بين تاريخين (بدون تأثير التوقيت الصيفي) */
export function daysBetween(from: string, to: string): number | null {
  const a = DATE_RE.exec(from), b = DATE_RE.exec(to);
  if (!a || !b) return null;
  const ua = Date.UTC(+a[1], +a[2] - 1, +a[3]);
  const ub = Date.UTC(+b[1], +b[2] - 1, +b[3]);
  return Math.round((ub - ua) / 86_400_000);
}

/** صفحات ورد يوم معيّن (اليوم ١ إلى days) */
export function wirdPages(dayIndex: number, days: number, totalPages: number): { fromPage: number; toPage: number } {
  return {
    fromPage: Math.floor(((dayIndex - 1) * totalPages) / days) + 1,
    toPage: Math.floor((dayIndex * totalPages) / days),
  };
}

/** ورد اليوم حسب الخطة، أو null لو الخطة غير صحيحة */
export function todayWird(plan: KhatmahPlan, today: string, totalPages: number): TodayWird | null {
  if (!Number.isInteger(plan.days) || plan.days < 1 || plan.days > MAX_PLAN_DAYS) return null;
  const diff = daysBetween(plan.startDate, today);
  if (diff === null) return null;
  const day = Math.min(Math.max(diff + 1, 1), plan.days);
  return { day, totalDays: plan.days, ...wirdPages(day, plan.days, totalPages), ended: diff + 1 > plan.days };
}

/** يقرأ الخطة المحفوظة ويتأكد من شكلها */
export function parsePlan(raw: string | null): KhatmahPlan | null {
  if (raw === null) return null;
  try {
    const v = JSON.parse(raw);
    if (!Number.isInteger(v?.days) || v.days < 1 || v.days > MAX_PLAN_DAYS) return null;
    if (typeof v.startDate !== 'string' || !DATE_RE.test(v.startDate)) return null;
    return { days: v.days, startDate: v.startDate };
  } catch {
    return null;
  }
}
