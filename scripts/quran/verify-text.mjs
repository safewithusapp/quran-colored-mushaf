// 🛡️ فحص دقة نص القرآن — يعمل في كل تحديث (GitHub Actions) ويوقف الدمج عند أي اختلاف.
// الاستخدام: npm run quran:verify
import { readFileSync } from 'node:fs';
import { readSourceVerses, sha256, surahFingerprints } from './source.mjs';

const ROOT = new URL('../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, ROOT));
const errors = [];
const fail = (msg) => errors.push(msg);

const raw = read('src/quran/data/quran-text.json').toString('utf8');
const verses = JSON.parse(raw);
const chapters = JSON.parse(read('src/quran/data/chapters.json'));

// ١) بصمة الملف كاملًا: أي تعديل ولو حرف واحد يغيّرها
const expectedFileHash = read('scripts/quran/quran-text.sha256').toString().trim();
if (sha256(raw) !== expectedFileHash) fail('بصمة quran-text.json تغيّرت: الملف عُدّل خارج سكربت البناء');

// ٢) العدد: ١١٤ سورة و٦٢٣٦ آية، وعدد آيات كل سورة يطابق الفهرس
if (chapters.length !== 114) fail(`عدد السور ${chapters.length} وليس ١١٤`);
if (verses.length !== 6236) fail(`عدد الآيات ${verses.length} وليس ٦٢٣٦`);
for (const ch of chapters) {
  const n = verses.filter((x) => x.s === ch.id).length;
  if (n !== ch.total_verses) fail(`سورة ${ch.id}: ${n} آية والفهرس يقول ${ch.total_verses}`);
}

// ٣) الترتيب: سورة ثم آية، بلا تكرار ولا فراغ (آية اليوم تعتمد على الترتيب)
verses.forEach((x, i) => {
  const prev = verses[i - 1];
  const ok = !prev ? x.s === 1 && x.v === 1 : (x.s === prev.s && x.v === prev.v + 1) || (x.s === prev.s + 1 && x.v === 1);
  if (!ok) fail(`ترتيب خاطئ عند ${x.s}:${x.v}`);
});

// ٤) كل آية تطابق المصدر المثبّت حرفًا بحرف
const source = readSourceVerses();
if (source.size !== 6236) fail(`المصدر فيه ${source.size} آية`);
for (const x of verses) {
  if (source.get(`${x.s}:${x.v}`) !== x.t) fail(`الآية ${x.s}:${x.v} لا تطابق المصدر`);
}

// ٥) البسملة ليست جزءًا من الآية الأولى (إلا في الفاتحة) — خطأ كان في النص القديم
for (const x of verses) {
  if (x.v === 1 && x.s !== 1 && /^ب\p{Mn}*س\p{Mn}*م\p{Mn}* ٱ/u.test(x.t)) {
    fail(`الآية ${x.s}:1 تبدأ بالبسملة`);
  }
}
if (verses.some((x) => /۝/.test(x.t))) fail('علامة نهاية آية (۝) داخل النص');

// ٦) مقارنة مستقلة مع Tanzil: نفس الحروف والحركات في كل سورة
const ref = JSON.parse(read('scripts/quran/tanzil-reference.json'));
const bySurah = {};
for (const x of verses) (bySurah[x.s] ??= []).push(x.t);
const prints = surahFingerprints(bySurah);
for (const s of Object.keys(ref.surahs)) {
  if (prints[s] !== ref.surahs[s]) fail(`سورة ${s} تختلف حروفها أو حركاتها عن Tanzil`);
}

// ٧) خط المصحف لم يتغيّر
const fontHash = sha256(read('assets/fonts/madina-qmh.ttf'));
const expectedFont = read('scripts/quran/font.sha256').toString().trim();
if (fontHash !== expectedFont) fail('ملف خط المصحف تغيّر');

if (errors.length) {
  console.error(`❌ ${errors.length} مشكلة في نص القرآن:`);
  for (const e of errors.slice(0, 50)) console.error(` - ${e}`);
  process.exit(1);
}
console.log('✅ نص القرآن سليم: ١١٤ سورة، ٦٢٣٦ آية، يطابق المصدر حرفًا بحرف ويطابق Tanzil في كل سورة');
