// 🛡️ فحص صفحات المصحف: الملفات المضمّنة في التطبيق يجب أن تطابق المصدر المثبّت بايتًا ببايت.
// الاستخدام: npm run quran:verify (يشتغل بعد فحص النص)
import { readFileSync } from 'node:fs';
import { buildMushafFiles } from './mushaf-source.mjs';

const ROOT = new URL('../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, ROOT), 'utf8');
const errors = [];
const fail = (msg) => errors.push(msg);

// ١) محرك الصفحات وخرائطها = إعادة بنائهما من المصدر المثبّت، بدون أي فرق
const { engineJson, pagesJson } = buildMushafFiles();
if (read('src/quran/mushaf/engine.json') !== engineJson) {
  fail('src/quran/mushaf/engine.json لا يطابق المصدر (شغّل npm run quran:build ولا تعدّل الملف يدويًا)');
}
if (read('src/quran/data/pages.json') !== pagesJson) {
  fail('src/quran/data/pages.json لا يطابق المصدر');
}

// ٢) كل آية في نص التطبيق لها صفحة، والصفحات تمشي بالترتيب من ١ إلى ٦٠٤
const verses = JSON.parse(read('src/quran/data/quran-text.json'));
const pages = JSON.parse(pagesJson);
let prev = 1;
for (const x of verses) {
  const p = pages.versePage[`${x.s}:${x.v}`];
  if (!Number.isInteger(p) || p < prev || p > pages.totalPages) fail(`صفحة الآية ${x.s}:${x.v} غير صحيحة (${p})`);
  else prev = p;
}
if (Object.keys(pages.versePage).length !== verses.length) fail('عدد الآيات في خريطة الصفحات لا يطابق النص');
if (pages.totalPages !== 604 || pages.pageSura.length !== 604 || pages.pageJuz.length !== 604) fail('عدد الصفحات ليس ٦٠٤');
if (pages.versePage['1:1'] !== 1 || pages.versePage['2:255'] !== 42 || pages.versePage['114:6'] !== 604) {
  fail('صفحات آيات معروفة لا تطابق مصحف المدينة (الفاتحة ١، آية الكرسي ٤٢، الناس ٦٠٤)');
}

// ٣) جدول أوائل الأجزاء في التطبيق (juzService.ts) يطابق صفحات المصحف: كل جزء يبدأ في صفحته الصحيحة
const juzTable = [...read('src/quran/juzService.ts').matchAll(/juz:\s*(\d+),\s*surahId:\s*(\d+),\s*verseStart:\s*(\d+)/g)]
  .map((m) => m.slice(1).map(Number));
if (juzTable.length !== 30) fail(`جدول الأجزاء فيه ${juzTable.length} جزء بدل ٣٠`);
for (const [juz, s, v] of juzTable) {
  const firstPage = pages.pageJuz.indexOf(juz) + 1;
  const versePage = pages.versePage[`${s}:${v}`];
  if (!firstPage || versePage !== firstPage) fail(`الجزء ${juz} يبدأ عند ${s}:${v} (صفحة ${versePage}) لكن صفحاته تبدأ من ${firstPage}`);
}

if (errors.length) {
  console.error(`❌ ${errors.length} مشكلة في صفحات المصحف:`);
  for (const e of errors.slice(0, 50)) console.error(` - ${e}`);
  process.exit(1);
}
console.log('✅ صفحات المصحف سليمة: ٦٠٤ صفحة مضمّنة في التطبيق، تطابق المصدر بايتًا ببايت');
