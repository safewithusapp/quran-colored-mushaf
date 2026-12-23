// 🛡️ فحص صفحات المصحف: الملفات المضمّنة في التطبيق يجب أن تطابق المصدر المثبّت بايتًا ببايت.
// الاستخدام: npm run quran:verify (يشتغل بعد فحص النص)
import { readFileSync } from 'node:fs';
import { buildMushafFiles } from './mushaf-source.mjs';
import ts from 'typescript';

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

// ٤) وضع «النص 🔠»: كل صفحة من ٦٠٤ تعرض بالضبط الآيات اللي تبدأ فيها في صفحة المصحف نفسها
//    (نحسبها من بيانات الصفحات المضمّنة engine.json مباشرة، مو من pages.json)
const tSource = ts.transpileModule(read('src/quran/pageText.ts'), {
  compilerOptions: { module: ts.ModuleKind.ES2020, target: ts.ScriptTarget.ES2020 },
}).outputText;
const { buildPageIndex, pageSections, needsBasmalaHeader } = await import(
  'data:text/javascript;base64,' + Buffer.from(tSource).toString('base64')
);
const engine = JSON.parse(read('src/quran/mushaf/engine.json'));
const appearsOn = new Map(); // "سورة:آية" → كل الصفحات اللي تظهر فيها
for (const raw of engine.shards) {
  for (const [suraIdx, entryIdx, page] of JSON.parse(raw).d) {
    if (entryIdx < 2) continue;
    const key = `${suraIdx + 1}:${entryIdx - 1}`;
    if (!appearsOn.has(key)) appearsOn.set(key, new Set());
    appearsOn.get(key).add(page);
  }
}
const pageIndex = buildPageIndex(verses, pages.versePage, pages.totalPages);
if (pageIndex.length !== 604) fail(`وضع النص فيه ${pageIndex.length} صفحة بدل ٦٠٤`);
const shown = new Map();
let order = 0;
pageIndex.forEach((list, i) => {
  const page = i + 1;
  if (list.length === 0) fail(`وضع النص: صفحة ${page} فاضية`);
  for (const x of list) {
    const key = `${x.s}:${x.v}`;
    if (shown.has(key)) fail(`وضع النص: الآية ${key} مكررة في صفحة ${shown.get(key)} و ${page}`);
    shown.set(key, page);
    if (verses[order] !== x) fail(`وضع النص: صفحة ${page} الترتيب غلط عند ${key}`);
    order++;
    const on = appearsOn.get(key);
    if (!on || !on.has(page)) fail(`وضع النص: الآية ${key} في صفحة ${page} لكنها مو موجودة في صفحة المصحف ${page}`);
    else if (Math.min(...on) !== page) fail(`وضع النص: الآية ${key} تبدأ في صفحة ${Math.min(...on)} مو ${page}`);
  }
  // اسم السورة والبسملة: قبل أول آية من السورة بس
  for (const sec of pageSections(list)) {
    if (sec.startsSurah !== (sec.verses[0].v === 1)) fail(`وضع النص: صفحة ${page} بداية سورة ${sec.surahId} غلط`);
    if (sec.verses.some((x) => x.s !== sec.surahId)) fail(`وضع النص: صفحة ${page} آية من سورة ثانية تحت ${sec.surahId}`);
  }
});
if (shown.size !== verses.length) fail(`وضع النص يعرض ${shown.size} آية بدل ${verses.length}`);
for (const key of appearsOn.keys()) if (!shown.has(key)) fail(`وضع النص: الآية ${key} في صفحات المصحف وما تطلع في النص`);
if (needsBasmalaHeader(1) || needsBasmalaHeader(9) || !needsBasmalaHeader(2) || !needsBasmalaHeader(114))
  fail('وضع النص: البسملة فوق السورة غلط (الفاتحة بسملتها آية ١، والتوبة بدون بسملة)');

// ٥) 📖 وضع القراءة الكاملة: الضغط على آية أو نافذتها ما يخفي الأزرار، والضغط على مكان فاضي يخفيها
//    (نشغّل نفس النص اللي ينحط في صفحة القارئ، على عناصر تجريبية)
{
  const tapSrc = ts.transpileModule(read('src/quran/mushaf/pageTap.ts'), {
    compilerOptions: { module: ts.ModuleKind.ES2020, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const { PAGE_TAP_JS, NOT_PAGE_SELECTOR, chromeShown } = await import('data:text/javascript;base64,' + Buffer.from(tapSrc).toString('base64'));
  const isPageTap = new Function(`${PAGE_TAP_JS}; return isPageTap;`)();
  const matches = (el, sel) => sel.split(',').map((x) => x.trim()).some((one) =>
    one.startsWith('.') ? el.classes.includes(one.slice(1)) : el.tag === one);
  const el = (tag, classes = [], parent = null) => ({
    tag, classes, parent,
    closest(sel) { for (let n = this; n; n = n.parent) if (matches(n, sel)) return n; return null; },
  });
  const body = el('body');
  const slot = el('div', ['slot'], body);
  const sheet = el('div', ['sheet'], slot);
  const tag = el('quran-madina-html', [], sheet);
  const line = el('div', ['quran-madina-html-line'], tag);
  const verse = el('div', ['quran-madina-html-part', 'quran-madina-html-002-255'], line);
  const word = el('span', [], verse);
  const header = el('quran-madina-html-header', [], tag);
  const popup = el('quran-madina-html-aya-popup', ['quran-madina-html-open'], body);
  const popupBtn = el('button', [], popup);
  const pageNum = el('div', ['num'], slot);
  const cases = [
    [word, false, false, 'كلمة داخل آية'], [verse, false, false, 'آية'], [header, false, false, 'رأس السورة'],
    [popupBtn, false, false, 'زر في نافذة الآية'], [popup, false, false, 'نافذة الآية'],
    [sheet, true, true, 'مكان فاضي في الصفحة'], [slot, true, true, 'حافة الصفحة'], [pageNum, true, true, 'رقم الصفحة'],
    [line, true, true, 'فراغ في السطر'], [body, true, true, 'خلفية القارئ'],
    [sheet, true, false, 'مكان فاضي والنافذة مفتوحة', true], [null, false, false, 'بدون عنصر'], [{}, false, false, 'نص بدون closest'],
  ];
  for (const [target, want, , label, popupOpen = false] of cases)
    if (isPageTap(target, popupOpen) !== (want && !popupOpen)) fail(`وضع القراءة الكاملة: الضغط على «${label}» نتيجته غلط`);
  // أسماء عناصر المكتبة اللي نعتمد عليها موجودة فعلًا في المحرك المضمّن
  const engineJs = JSON.parse(read('src/quran/mushaf/engine.json')).js;
  for (const piece of ['var name = "quran-madina-html"', '`${name}-aya-popup`', '`${name}-open`', '`${name}-part`', '"quran-madina-html-header"'])
    if (!engineJs.includes(piece)) fail(`وضع القراءة الكاملة: المحرك ما فيه ${piece}`);
  for (const sel of ['.quran-madina-html-part', 'quran-madina-html-aya-popup', 'quran-madina-html-header'])
    if (!NOT_PAGE_SELECTOR.includes(sel)) fail(`وضع القراءة الكاملة: ${sel} ناقص من العناصر المستثناة`);
  const host = read('src/quran/mushaf/hostPage.ts');
  if (!host.includes('${PAGE_TAP_JS}') || !host.includes("quran-madina-html-aya-popup.quran-madina-html-open") || !/post\('pageTap', null\);\n  \}, true\);/.test(host))
    fail('وضع القراءة الكاملة: صفحة القارئ ما تستخدم نفس فحص الضغطة قبل قفل النافذة');
  // الأزرار ترجع دائمًا لو فيه نافذة مفتوحة أو وضع «النص»
  for (const hidden of [false, true]) for (const sheetOpen of [false, true]) for (const textMode of [false, true])
    if (chromeShown(hidden, { sheet: sheetOpen, textMode }) !== (!hidden || sheetOpen || textMode))
      fail(`وضع القراءة الكاملة: إظهار الأزرار غلط (${hidden}, ${sheetOpen}, ${textMode})`);
}

if (errors.length) {
  console.error(`❌ ${errors.length} مشكلة في صفحات المصحف:`);
  for (const e of errors.slice(0, 50)) console.error(` - ${e}`);
  process.exit(1);
}
console.log('✅ صفحات المصحف سليمة: ٦٠٤ صفحة مضمّنة في التطبيق، تطابق المصدر بايتًا ببايت، ووضع «النص» يعرض آيات كل صفحة بالضبط، والضغط على الآية ما يخفي الأزرار');
