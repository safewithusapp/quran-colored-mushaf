/**
 * 🔔 wirdReminder — وقت تذكير «ورد اليوم» (بدون أي import عشان الفحص يشغّله لوحده)
 *
 * القارئ يختار ساعة من قائمة ثابتة، أو يطفي التذكير.
 * القيمة محفوظة في الجوال فقط: settings:wirdReminder = {"hour":6,"minute":0}
 * الفحص: scripts/quran/verify-plan.mjs
 */

export interface WirdReminder {
  hour: number;
  minute: number;
}

/** الأوقات اللي يقدر يختار منها القارئ (بتوقيت جواله) */
export const REMINDER_OPTIONS: WirdReminder[] = [
  { hour: 5, minute: 0 },
  { hour: 7, minute: 0 },
  { hour: 9, minute: 0 },
  { hour: 13, minute: 0 },
  { hour: 17, minute: 0 },
  { hour: 21, minute: 0 },
];

/** يقرأ القيمة المحفوظة؛ أي قيمة غريبة أو فاضية = null (التذكير مطفي) */
export function parseReminder(raw: string | null): WirdReminder | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw);
    if (
      v && Number.isInteger(v.hour) && Number.isInteger(v.minute) &&
      v.hour >= 0 && v.hour <= 23 && v.minute >= 0 && v.minute <= 59
    ) {
      return { hour: v.hour, minute: v.minute };
    }
  } catch {
    // قيمة خربانة = مطفي
  }
  return null;
}

const DIGITS = '٠١٢٣٤٥٦٧٨٩';
const ar = (n: number) => String(n).replace(/\d/g, (d) => DIGITS[Number(d)]);

/** «٧:٠٠ ص» أو «٩:٠٠ م» */
export function reminderLabel(r: WirdReminder): string {
  const h12 = r.hour % 12 === 0 ? 12 : r.hour % 12;
  return `${ar(h12)}:${ar(Math.floor(r.minute / 10))}${ar(r.minute % 10)} ${r.hour < 12 ? 'ص' : 'م'}`;
}

export const sameReminder = (a: WirdReminder | null, b: WirdReminder | null) =>
  !!a && !!b && a.hour === b.hour && a.minute === b.minute;
