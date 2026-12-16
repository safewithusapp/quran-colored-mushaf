// 🛡️ فحص البحث: الكلمات بالإملاء العادي لازم تلقى آياتها في نص المصحف العثماني.
// الاستخدام: npm run quran:verify (يشتغل بعد فحص النص والصفحات)
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const ROOT = new URL('../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, ROOT), 'utf8');
const source = ts.transpileModule(read('src/quran/arabicSearch.ts'), {
  compilerOptions: { module: ts.ModuleKind.ES2020, target: ts.ScriptTarget.ES2020 },
}).outputText;
const { verseSearchForms, normalizeQuery, formsMatch } = await import(
  'data:text/javascript;base64,' + Buffer.from(source).toString('base64')
);

const verses = JSON.parse(read('src/quran/data/quran-text.json'));
const forms = verses.map((x) => verseSearchForms(x.t));
const find = (q) => verses.filter((_, i) => formsMatch(forms[i], normalizeQuery(q))).map((x) => `${x.s}:${x.v}`);

const errors = [];
// كلمة → آيات لازم تكون من النتائج
const MUST_FIND = {
  'بسم الله الرحمن الرحيم': ['1:1', '27:30'],
  'الحمد لله رب العالمين': ['1:2'],
  'الصلاة': ['2:3'],
  'إياك نعبد': ['1:5'],
  'موسى': ['2:51'],
  'قل هو الله أحد': ['112:1'],
  'الله لا إله إلا هو الحي القيوم': ['2:255', '3:2'],
  'الزكاة': ['2:43'],
  'يا أيها الذين آمنوا': ['2:104'],
  'إبراهيم': ['2:124', '14:35'],
  'النبيين': ['2:61'],
};
for (const [q, keys] of Object.entries(MUST_FIND)) {
  const found = find(q);
  for (const k of keys) if (!found.includes(k)) errors.push(`البحث عن «${q}» ما لقى ${k} (لقى ${found.length})`);
}
// كل آية تلقى نفسها لو بحثت بنصها كامل
verses.forEach((x, i) => {
  if (!formsMatch(forms[i], normalizeQuery(x.t))) errors.push(`الآية ${x.s}:${x.v} ما تلقى نفسها`);
});
// كلمة غير موجودة ما تطلع نتائج
if (find('كمبيوتر').length) errors.push('كلمة غير موجودة طلعت لها نتائج');
if (find('').length) errors.push('البحث الفاضي طلعت له نتائج');

// «انتقل لآية»: كل آية من ٦٢٣٦ توصل لنفسها (بالأرقام العادية والعربية)، والأرقام الخطأ ترفض
const jSource = ts.transpileModule(read('src/quran/verseJump.ts'), {
  compilerOptions: { module: ts.ModuleKind.ES2020, target: ts.ScriptTarget.ES2020 },
}).outputText;
const { resolveVerseJump } = await import('data:text/javascript;base64,' + Buffer.from(jSource).toString('base64'));
const chapters = JSON.parse(read('src/quran/data/chapters.json'));
const counts = chapters.map((c) => c.total_verses);
const versePage = JSON.parse(read('src/quran/data/pages.json')).versePage;
const toAr = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
for (const x of verses) {
  for (const [a, b] of [[String(x.s), String(x.v)], [toAr(x.s), toAr(x.v)]]) {
    const r = resolveVerseJump(a, b, counts);
    if (!r || r.surahId !== x.s || r.verse !== x.v) errors.push(`انتقل لآية ${a}:${b} ما وصل للآية ${x.s}:${x.v}`);
  }
  if (!versePage[`${x.s}:${x.v}`]) errors.push(`الآية ${x.s}:${x.v} ما لها صفحة`);
}
for (const [a, b] of [['0', '1'], ['115', '1'], ['1', '8'], ['2', '287'], ['114', '0'], ['', '1'], ['1', ''], ['x', '1'], ['1', '1.5'], ['-1', '1'], ['1', '١x']])
  if (resolveVerseJump(a, b, counts) !== null) errors.push(`انتقل لآية قبل رقم خطأ: ${a}:${b}`);

// 🎚️ شريط الصفحات: كل صفحة لها مكان وترجع لنفسها، وأطراف الشريط = صفحة ١ يمين وآخر صفحة يسار
const sSource = ts.transpileModule(read('src/quran/pageScrub.ts'), {
  compilerOptions: { module: ts.ModuleKind.ES2020, target: ts.ScriptTarget.ES2020 },
}).outputText;
const { pageFromPosition, positionFromPage } = await import('data:text/javascript;base64,' + Buffer.from(sSource).toString('base64'));
const PAGES = JSON.parse(read('src/quran/data/pages.json')).totalPages;
for (const w of [300, 360, 1080]) {
  if (pageFromPosition(w, w, PAGES) !== 1) errors.push(`الشريط ${w}: أقصى اليمين مو صفحة ١`);
  if (pageFromPosition(0, w, PAGES) !== PAGES) errors.push(`الشريط ${w}: أقصى اليسار مو آخر صفحة`);
  if (pageFromPosition(-50, w, PAGES) !== PAGES || pageFromPosition(w + 50, w, PAGES) !== 1) errors.push(`الشريط ${w}: خارج الشريط ما ينحصر`);
  let prev = PAGES + 1;
  for (let x = 0; x <= w; x++) {
    const p = pageFromPosition(x, w, PAGES);
    if (p > prev) errors.push(`الشريط ${w}: الصفحات مو مرتبة عند ${x}`);
    prev = p;
  }
  for (let p = 1; p <= PAGES; p++)
    if (pageFromPosition(positionFromPage(p, w, PAGES), w, PAGES) !== p) errors.push(`الشريط ${w}: الصفحة ${p} ما ترجع لنفسها`);
}
if (pageFromPosition(10, 0, PAGES) !== 1 || pageFromPosition(NaN, 300, PAGES) !== 1) errors.push('الشريط بعرض صفر أو مكان غلط ما يرجع صفحة ١');

// ٥) «آياتي» مقسّمة حسب السورة: كل آية تطلع مرة وحدة، تحت سورتها، بالترتيب
const gSource = ts.transpileModule(read('src/quran/verseGroups.ts'), {
  compilerOptions: { module: ts.ModuleKind.ES2020, target: ts.ScriptTarget.ES2020 },
}).outputText;
const { groupBySurah } = await import('data:text/javascript;base64,' + Buffer.from(gSource).toString('base64'));
const allRefs = JSON.parse(read('src/quran/data/quran-text.json')).map((r) => ({ surahId: r.s, verse: r.v }));
// نخلطها بترتيب ثابت (مو عشوائي) عشان الفحص يطلع نفس النتيجة كل مرة
const mixed = allRefs.map((x, i) => ({ x, k: (i * 7919) % allRefs.length })).sort((a, b) => a.k - b.k).map((o) => o.x);
const groups = groupBySurah(mixed);
if (groups.length !== 114) errors.push(`التجميع: ${groups.length} سورة بدل ١١٤`);
let seen = 0;
groups.forEach((g, i) => {
  if (g.surahId !== i + 1) errors.push(`التجميع: السورة رقم ${i + 1} جت ${g.surahId}`);
  g.data.forEach((x, j) => {
    seen++;
    if (x.surahId !== g.surahId) errors.push(`التجميع: آية ${x.surahId}:${x.verse} تحت سورة ${g.surahId}`);
    if (x.verse !== j + 1) errors.push(`التجميع: سورة ${g.surahId} الآية رقم ${j + 1} جت ${x.verse}`);
  });
});
if (seen !== allRefs.length) errors.push(`التجميع: ${seen} آية بدل ${allRefs.length}`);
if (groupBySurah([]).length !== 0) errors.push('التجميع: قائمة فاضية طلع فيها سور');
const before = JSON.stringify(mixed.slice(0, 50));
groupBySurah(mixed);
if (JSON.stringify(mixed.slice(0, 50)) !== before) errors.push('التجميع غيّر ترتيب القائمة الأصلية');

if (errors.length) {
  console.error(`❌ ${errors.length} مشكلة في البحث:`);
  for (const e of errors.slice(0, 30)) console.error(` - ${e}`);
  process.exit(1);
}
console.log(`✅ البحث سليم: ${Object.keys(MUST_FIND).length} عبارة معروفة تلقى آياتها، وكل آية من ٦٢٣٦ تلقى نفسها، و«انتقل لآية» يوصل لكل آية، وشريط الصفحات يوصل لكل صفحة، و«آياتي» تتجمع تحت سورها صح`);
