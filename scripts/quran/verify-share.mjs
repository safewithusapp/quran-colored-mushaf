// 🛡️ فحص صورة «شارك الآية»: نص كل آية في الصورة لازم يطابق النص المفحوص حرفًا بحرف.
// الاستخدام: npm run quran:verify (يشتغل بعد فحص النص والصفحات والبحث)
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const ROOT = new URL('../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, ROOT), 'utf8');
const source = ts.transpileModule(read('src/quran/shareCard.ts'), {
  compilerOptions: { module: ts.ModuleKind.ES2020, target: ts.ScriptTarget.ES2020 },
}).outputText;
const { buildShareCard, buildCopyText, isPngDataUrl } = await import(
  'data:text/javascript;base64,' + Buffer.from(source).toString('base64')
);

const verses = JSON.parse(read('src/quran/data/quran-text.json'));
const AR = '٠١٢٣٤٥٦٧٨٩';
const arabic = (n) => String(n).replace(/\d/g, (d) => AR[d]);
const errors = [];

for (const x of verses) {
  const card = buildShareCard(x);
  if (card.verse !== x.t) errors.push(`${x.s}:${x.v} نص الصورة مختلف عن المصدر`);
  if (card.mark !== '۝' + arabic(x.v)) errors.push(`${x.s}:${x.v} رقم الآية غلط: ${card.mark}`);
  if (card.fileName !== `aya-${x.s}-${x.v}.png`) errors.push(`${x.s}:${x.v} اسم الملف غلط`);
  if (!card.caption.includes(x.n) || !card.caption.endsWith(arabic(x.v))) errors.push(`${x.s}:${x.v} سطر السورة غلط`);
  // 📋 «انسخ الآية»: النص المنسوخ = ﴿ + نص المصدر حرفًا بحرف + ﴾ [السورة: الرقم]
  const copy = buildCopyText(x);
  if (copy !== '\uFD3F' + x.t + '\uFD3E [' + x.n + ': ' + arabic(x.v) + ']') errors.push(`${x.s}:${x.v} النص المنسوخ مختلف عن المصدر`);
}

// الصورة الراجعة من صفحة القارئ: PNG فقط
const GOOD = 'data:image/png;base64,iVBORw0KGgo=';
const BAD = ['data:text/html;base64,PHNjcmlwdD4=', 'javascript:alert(1)', 'data:image/png;base64,<x>', 'data:image/svg+xml;base64,PHN2Zz4=', 42, null];
if (!isPngDataUrl(GOOD)) errors.push('صورة PNG سليمة انرفضت');
for (const b of BAD) if (isPngDataUrl(b)) errors.push(`قيمة غير سليمة انقبلت: ${String(b).slice(0, 30)}`);

if (errors.length) {
  console.error(`❌ صورة المشاركة فيها ${errors.length} مشكلة:`);
  errors.slice(0, 20).forEach((e) => console.error('  - ' + e));
  process.exit(1);
}
console.log(`✅ صورة المشاركة والنسخ سليمة: نص كل آية من ${verses.length} مطابق للمصدر حرفًا بحرف`);
