// 🛡️ فحص الألوان: الأوضاع الثلاثة (فاتح، ليلي، ليلي بخلفية سوداء) فيها نفس الأسماء،
// وألوان صفحة المصحف بصيغة يقبلها القارئ، والحروف واضحة على الخلفية.
// الاستخدام: npm run quran:verify
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const ROOT = new URL('../../', import.meta.url);
const source = ts.transpileModule(readFileSync(new URL('src/theme/colors.ts', ROOT), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.ES2020, target: ts.ScriptTarget.ES2020 },
}).outputText;
const { LIGHT_COLORS, DARK_COLORS, PURE_BLACK_COLORS } = await import(
  'data:text/javascript;base64,' + Buffer.from(source).toString('base64')
);

const errors = [];
const HEX = /^#[0-9a-fA-F]{6}$/;
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const keys = Object.keys(LIGHT_COLORS).sort().join();
for (const [name, c] of Object.entries({ LIGHT_COLORS, DARK_COLORS, PURE_BLACK_COLORS })) {
  if (Object.keys(c).sort().join() !== keys) errors.push(`${name}: أسماء الألوان تختلف عن الفاتح`);
  // ألوان صفحة المصحف (paper, ink, background, muted) لازم #hex عشان القارئ يقبلها
  for (const k of ['backgroundLight', 'textVerse', 'backgroundCard', 'textMuted'])
    if (!HEX.test(c[k])) errors.push(`${name}.${k} = ${c[k]} مو بصيغة #RRGGBB`);
  if (HEX.test(c.backgroundLight) && HEX.test(c.textVerse) && contrast(c.textVerse, c.backgroundLight) < 7)
    errors.push(`${name}: حروف الآيات مو واضحة كفاية على خلفية الصفحة`);
}
for (const k of ['background', 'backgroundLight']) if (PURE_BLACK_COLORS[k] !== '#000000') errors.push(`الخلفية السوداء: ${k} مو أسود`);

// 🔠 حجم خط الآيات: المستخدم يختار أي حجم من ٧٠٪ إلى ٢٥٠٪، والقيم الغلط ترجع «عادي»
const vSource = ts.transpileModule(readFileSync(new URL('src/theme/verseScale.ts', ROOT), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.ES2020, target: ts.ScriptTarget.ES2020 },
}).outputText;
const V = await import('data:text/javascript;base64,' + Buffer.from(vSource).toString('base64'));
if (V.parseVerseScale(String(V.DEFAULT_VERSE_SCALE)) !== 1) errors.push('الحجم العادي مو ١٠٠٪');
// نمشي بالأزرار من الأصغر للأكبر: كل ضغطة ٥٪ بالضبط، وكل حجم يتحفظ ويرجع نفسه
let sc = V.MIN_VERSE_SCALE, steps = 0;
while (sc < V.MAX_VERSE_SCALE && steps < 100) {
  const next = V.stepVerseScale(sc, 1);
  if (V.scalePercent(next) - V.scalePercent(sc) !== 5) errors.push(`أ+ من ${V.scalePercent(sc)}٪ راحت ${V.scalePercent(next)}٪`);
  if (V.parseVerseScale(String(next)) !== next) errors.push(`الحجم ${next} ما يرجع لنفسه بعد الحفظ`);
  if (V.stepVerseScale(next, -1) !== sc) errors.push(`أ− من ${V.scalePercent(next)}٪ ما رجعت ${V.scalePercent(sc)}٪`);
  sc = next; steps++;
}
if (steps !== 36) errors.push(`عدد الأحجام ${steps + 1} بدل ٣٧ (٧٠٪ إلى ٢٥٠٪)`);
if (V.stepVerseScale(V.MAX_VERSE_SCALE, 1) !== V.MAX_VERSE_SCALE) errors.push('أ+ عدّت الأكبر');
if (V.stepVerseScale(V.MIN_VERSE_SCALE, -1) !== V.MIN_VERSE_SCALE) errors.push('أ− نزلت تحت الأصغر');
for (const bad of [null, '', '   ', 'abc', '3', '0', '-1', '0.5', 'NaN', 'Infinity', ' 1.15 x'])
  if (V.parseVerseScale(bad) !== V.DEFAULT_VERSE_SCALE) errors.push(`قيمة محفوظة غلط «${bad}» ما رجعت للعادي`);
if (V.parseVerseScale('1.17') !== 1.15) errors.push('القيمة 1.17 ما تقرّبت لـ ١١٥٪');
if (V.scaled(18, 1) !== 18 || V.scaled(18, 1.5) !== 27 || !Number.isInteger(V.scaled(18, 1.15))) errors.push('حساب الحجم غلط');

if (errors.length) {
  console.error(`❌ الألوان فيها ${errors.length} مشكلة:`);
  errors.forEach((e) => console.error('  - ' + e));
  process.exit(1);
}
console.log('✅ الألوان سليمة: الفاتح والليلي والأسود فيها نفس الأسماء، وحروف الآيات واضحة على كل خلفية، وحجم خط الآيات يتحفظ صح');
