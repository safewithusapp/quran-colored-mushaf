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

if (errors.length) {
  console.error(`❌ ${errors.length} مشكلة في البحث:`);
  for (const e of errors.slice(0, 30)) console.error(` - ${e}`);
  process.exit(1);
}
console.log(`✅ البحث سليم: ${Object.keys(MUST_FIND).length} عبارة معروفة تلقى آياتها، وكل آية من ٦٢٣٦ تلقى نفسها`);
