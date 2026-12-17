/**
 * 💾 backupFormat — شكل ملف النسخة الاحتياطية وفحصه (بدون أي import عشان الفحص يشغّله لوحده)
 *
 * الملف فيه ثلاث أشياء بس، كلها من جوال القارئ:
 *   highlights → { "2:255": "#FFF59D" }                    (لون الآية)
 *   notes      → { "2:255": { text, updatedAt } }           (الملاحظة)
 *   bookmarks  → { "2:255": "2026-12-15T09:00:00.000Z" }    (العلامة)
 *   ribbons    → { "red": { page: 42, savedAt } }           (الفواصل 🎀، اختياري: الملفات القديمة بدونه سليمة)
 *
 * عند الاستعادة نقبل بس: سورة ١-١١٤، آية داخل عدد آيات سورتها، لون بصيغة #hex،
 * ملاحظة نص عادي (٢٠٠٠ حرف بالكثير)، وتاريخ صحيح. أي شي ثاني يتجاهل.
 * الفحص: scripts/quran/verify-backup.mjs
 */

export const BACKUP_APP = 'quran-colored-mushaf';
export const BACKUP_VERSION = 1;
/** أكبر حجم لملف النسخة (٥ ميجا) */
export const BACKUP_MAX_BYTES = 5 * 1024 * 1024;
/** نفس NOTE_MAX_LENGTH في notesService */
export const BACKUP_NOTE_MAX = 2000;

const COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const VERSE_KEY_RE = /^(\d{1,3}):(\d{1,3})$/;
const STORAGE_RE = /^(highlight|note|bookmark):(\d{1,3}):(\d{1,3})$/;
/** نفس ألوان RIBBONS في ribbons.ts (الفحص يتأكد إنها متطابقة) */
export const BACKUP_RIBBON_IDS = ['red', 'green', 'blue', 'gold'] as const;
const RIBBON_STORAGE_RE = /^ribbon:(red|green|blue|gold)$/;
/** عدد صفحات المصحف (الفحص يتأكد إنه نفس pages.json) */
export const BACKUP_TOTAL_PAGES = 604;

export interface BackupCounts {
  highlights: number;
  notes: number;
  bookmarks: number;
  ribbons: number;
}

export type ParsedBackup =
  | { ok: true; entries: [string, string][]; counts: BackupCounts; skipped: number }
  | { ok: false; error: 'too_big' | 'not_json' | 'not_backup' | 'new_version' };

/** المفاتيح اللي تدخل النسخة الاحتياطية */
export function isBackupKey(key: string): boolean {
  return STORAGE_RE.test(key) || RIBBON_STORAGE_RE.test(key);
}

/** فاصل سليم: صفحة من ١ إلى ٦٠٤ وتاريخ صحيح */
function cleanRibbon(x: unknown): { page: number; savedAt: string } | null {
  if (!x || typeof x !== 'object') return null;
  const r = x as { page?: unknown; savedAt?: unknown };
  if (typeof r.page !== 'number' || !Number.isInteger(r.page) || r.page < 1 || r.page > BACKUP_TOTAL_PAGES) return null;
  if (!validDate(r.savedAt)) return null;
  return { page: r.page, savedAt: r.savedAt };
}

/** «2:255» (أو «02:255») → «2:255» لو الآية موجودة، وإلا null */
function verseKey(key: string, verseCounts: number[]): string | null {
  const m = VERSE_KEY_RE.exec(key);
  if (!m) return null;
  const s = Number(m[1]), v = Number(m[2]);
  return s >= 1 && s <= verseCounts.length && v >= 1 && v <= verseCounts[s - 1] ? `${s}:${v}` : null;
}

function validDate(x: unknown): x is string {
  return typeof x === 'string' && x.length <= 40 && !Number.isNaN(Date.parse(x));
}

function cleanNote(x: unknown): { text: string; updatedAt: string } | null {
  if (!x || typeof x !== 'object') return null;
  const n = x as { text?: unknown; updatedAt?: unknown };
  if (typeof n.text !== 'string' || !validDate(n.updatedAt)) return null;
  const text = n.text.trim();
  if (!text || text.length > BACKUP_NOTE_MAX) return null;
  return { text, updatedAt: n.updatedAt };
}

/** يبني ملف النسخة من محتوى التخزين (المفاتيح الغريبة والقيم الخربانة تنترك) */
export function buildBackup(stored: [string, string | null][], exportedAt: string, verseCounts: number[]): string {
  const highlights: Record<string, string> = {};
  const notes: Record<string, { text: string; updatedAt: string }> = {};
  const bookmarks: Record<string, string> = {};
  const ribbons: Record<string, { page: number; savedAt: string }> = {};
  for (const [key, value] of stored) {
    const rm = RIBBON_STORAGE_RE.exec(key);
    if (rm && value !== null) {
      try {
        const r = cleanRibbon(JSON.parse(value));
        if (r) ribbons[rm[1]] = r;
      } catch {
        // فاصل خربان: ينترك
      }
      continue;
    }
    const m = STORAGE_RE.exec(key);
    if (!m || value === null) continue;
    const vk = verseKey(`${m[2]}:${m[3]}`, verseCounts);
    if (!vk) continue;
    if (m[1] === 'highlight' && COLOR_RE.test(value)) highlights[vk] = value;
    if (m[1] === 'bookmark' && validDate(value)) bookmarks[vk] = value;
    if (m[1] === 'note') {
      try {
        const n = cleanNote(JSON.parse(value));
        if (n) notes[vk] = n;
      } catch {
        // ملاحظة خربانة: تنترك
      }
    }
  }
  return JSON.stringify({ app: BACKUP_APP, version: BACKUP_VERSION, exportedAt, highlights, notes, bookmarks, ribbons });
}

/** يقرأ ملف النسخة ويرجع القيم الجاهزة للحفظ بنفس شكل التخزين */
export function parseBackup(raw: string, verseCounts: number[]): ParsedBackup {
  if (raw.length > BACKUP_MAX_BYTES) return { ok: false, error: 'too_big' };
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { ok: false, error: 'not_json' };
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return { ok: false, error: 'not_backup' };
  const d = data as Record<string, unknown>;
  if (d.app !== BACKUP_APP || !Number.isInteger(d.version)) return { ok: false, error: 'not_backup' };
  if ((d.version as number) > BACKUP_VERSION || (d.version as number) < 1) return { ok: false, error: 'new_version' };

  const entries: [string, string][] = [];
  const counts: BackupCounts = { highlights: 0, notes: 0, bookmarks: 0, ribbons: 0 };
  let skipped = 0;
  const section = (name: string): [string, unknown][] => {
    const x = d[name];
    if (!x || typeof x !== 'object' || Array.isArray(x)) return [];
    return Object.keys(x).map((k) => [k, (x as Record<string, unknown>)[k]]);
  };

  for (const [k, v] of section('highlights')) {
    const vk = verseKey(k, verseCounts);
    if (vk && typeof v === 'string' && COLOR_RE.test(v)) {
      entries.push([`highlight:${vk}`, v]);
      counts.highlights++;
    } else skipped++;
  }
  for (const [k, v] of section('notes')) {
    const vk = verseKey(k, verseCounts);
    const n = vk ? cleanNote(v) : null;
    if (vk && n) {
      entries.push([`note:${vk}`, JSON.stringify(n)]);
      counts.notes++;
    } else skipped++;
  }
  for (const [k, v] of section('bookmarks')) {
    const vk = verseKey(k, verseCounts);
    if (vk && validDate(v)) {
      entries.push([`bookmark:${vk}`, v]);
      counts.bookmarks++;
    } else skipped++;
  }
  for (const [k, v] of section('ribbons')) {
    const r = (BACKUP_RIBBON_IDS as readonly string[]).includes(k) ? cleanRibbon(v) : null;
    if (r) {
      entries.push([`ribbon:${k}`, JSON.stringify(r)]);
      counts.ribbons++;
    } else skipped++;
  }
  return { ok: true, entries, counts, skipped };
}
