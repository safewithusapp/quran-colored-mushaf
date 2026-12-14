// 🕌 مصدر نص القرآن الوحيد للتطبيق
// النص يُستخرج آليًا من مكتبة quran-madina-html (طارق الديب، رخصة «وقف» العامة 2.0)،
// من بيانات «مصحف المدينة - الإصدار الجديد ١٤٤١هـ» نفسها التي تُرسم بها صفحات المصحف.
// لا يُكتب أي حرف يدويًا: هذا الملف يقرأ البيانات كما هي، ويحذف فقط علامة نهاية الآية (۝ + الرقم)
// لأن التطبيق يرسم رقم الآية بنفسه.
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);

/** النسخة المثبّتة من المصدر. أي تغيير هنا يجب أن يمر بمراجعة يدوية للنص. */
export const SOURCE_PACKAGE = 'quran-madina-html';
export const SOURCE_VERSION = '2.2.2';
export const SOURCE_LAYOUT = '1441H';
export const SOURCE_CONTENT_HASH = 'db05f1b8a480';

export function sourceDir() {
  const pkgJson = require.resolve(`${SOURCE_PACKAGE}/package.json`);
  const dir = path.dirname(pkgJson);
  const { version } = JSON.parse(readFileSync(pkgJson, 'utf8'));
  if (version !== SOURCE_VERSION) {
    throw new Error(`نسخة المصدر ${version} وليست ${SOURCE_VERSION} المثبّتة`);
  }
  return dir;
}

const AYAH_END_MARK = /\s*۝[٠-٩]+\s*$/;

/** يرجّع Map من "سورة:آية" إلى نص الآية، كما هو في المصدر */
export function readSourceVerses() {
  const dir = path.join(sourceDir(), 'assets/db/v2', `Madina-${SOURCE_LAYOUT}`);
  const manifest = JSON.parse(readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
  if (manifest.content_hash !== SOURCE_CONTENT_HASH || manifest.layout !== SOURCE_LAYOUT) {
    throw new Error(`بصمة بيانات المصدر تغيّرت: ${manifest.content_hash}`);
  }
  const verses = new Map();
  const files = readdirSync(dir).filter((f) => /^juz-\d\d\.json$/.test(f)).sort();
  for (const f of files) {
    const { d } = JSON.parse(readFileSync(path.join(dir, f), 'utf8'));
    for (const [suraIdx, entryIdx, , segments] of d) {
      // المدخل ٠ = فاصل السورة، ١ = اسم السورة، ومن ٢ تبدأ الآيات
      if (entryIdx < 2) continue;
      const key = `${suraIdx + 1}:${entryIdx - 1}`;
      // الآية الطويلة تمتد على أكثر من سطر، والسطر ينكسر دائمًا بين كلمتين
      const piece = segments.map((s) => s.t).join(' ');
      verses.set(key, verses.has(key) ? `${verses.get(key)} ${piece}` : piece);
    }
  }
  for (const [k, t] of verses) {
    if (!AYAH_END_MARK.test(t)) throw new Error(`الآية ${k} بلا علامة نهاية في المصدر`);
    verses.set(k, t.replace(AYAH_END_MARK, '').replace(/\s+/g, ' ').trim());
  }
  return verses;
}

export function sha256(data) {
  return createHash('sha256').update(data).digest('hex');
}

// ── المقارنة مع مصدر مستقل (Tanzil) ──
// المصدران يكتبان نفس الحروف والحركات بترميز مختلف قليلًا (همزة مركّبة أو منفصلة،
// تنوين مفتوح، علامات الوقف والأحزاب). هذه الدالة توحّد الترميز فقط، ثم تُقارن الحروف والحركات.
const DROP = new Set([
  'ۖ', 'ۗ', 'ۘ', 'ۚ', 'ۛ', 'ۜ', // علامات الوقف
  '۞', '۩', // ۞ ۩
  '۪', '۫', '۬', '͏', 'ٜ', 'ـ',
]);
const MAP = {
  'ࣰ': 'ً', 'ࣱ': 'ٌ', 'ࣲ': 'ٍ', // التنوين المفتوح
  'ى': 'ي', // الياء آخر الكلمة
  'ࣳ': 'ۥ', // الواو الصغيرة
};
const isMark = (c) => /\p{Mn}/u.test(c) || c === 'ۥ';

export function normalizeForCompare(text) {
  let t = text.normalize('NFC');
  t = [...t].filter((c) => !DROP.has(c)).map((c) => MAP[c] ?? c).join('');
  // الإقلاب: المصحف يكتب حركة واحدة + ميم صغيرة، وTanzil يكتب تنوينًا + ميم صغيرة
  t = t
    .replace(/ً(?=[ّٓٔ]*[ۭۢ])/g, 'َ')
    .replace(/ٌ(?=[ّٓٔ]*[ۭۢ])/g, 'ُ')
    .replace(/ٍ(?=[ّٓٔ]*[ۭۢ])/g, 'ِ');
  // ترتيب العلامات فوق الحرف الواحد لا يغيّر المعنى
  const out = [];
  let run = [];
  for (const c of t) {
    if (isMark(c)) run.push(c);
    else {
      out.push(...run.sort());
      run = [];
      out.push(c);
    }
  }
  out.push(...run.sort());
  return out.join('').replace(/\s+/g, ' ').trim();
}

/** بصمة كل سورة بعد التوحيد: ١١٤ بصمة */
export function surahFingerprints(versesBySurah) {
  const prints = {};
  for (const [s, list] of Object.entries(versesBySurah)) {
    prints[s] = sha256(list.map(normalizeForCompare).join('\n'));
  }
  return prints;
}
