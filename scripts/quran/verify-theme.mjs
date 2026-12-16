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

// 🔠 حجم خط الآيات: القيم المحفوظة الغلط ترجع «عادي»، والأحجام مرتبة من الأصغر للأكبر
const vSource = ts.transpileModule(readFileSync(new URL('src/theme/verseScale.ts', ROOT), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.ES2020, target: ts.ScriptTarget.ES2020 },
}).outputText;
const { VERSE_SCALES, DEFAULT_VERSE_SCALE, parseVerseScale, scaled } = await import(
  'data:text/javascript;base64,' + Buffer.from(vSource).toString('base64')
);
if (!VERSE_SCALES.some((s) => s.value === DEFAULT_VERSE_SCALE)) errors.push('الحجم العادي مو من الأحجام');
VERSE_SCALES.forEach((s, i) => {
  if (parseVerseScale(String(s.value)) !== s.value) errors.push(`الحجم ${s.value} ما يرجع لنفسه بعد الحفظ`);
  if (i > 0 && !(s.value > VERSE_SCALES[i - 1].value)) errors.push('الأحجام مو مرتبة من الأصغر للأكبر');
  if (!(s.value >= 0.8 && s.value <= 1.6)) errors.push(`الحجم ${s.value} صغير أو كبير مرة`);
});
for (const bad of [null, '', 'abc', '2', '0', '-1', '1.2', 'NaN', 'Infinity', ' 1.15 x'])
  if (parseVerseScale(bad) !== DEFAULT_VERSE_SCALE) errors.push(`قيمة محفوظة غلط «${bad}» ما رجعت للعادي`);
if (scaled(18, 1) !== 18 || scaled(18, 1.5) !== 27 || !Number.isInteger(scaled(18, 1.15))) errors.push('حساب الحجم غلط');

if (errors.length) {
  console.error(`❌ الألوان فيها ${errors.length} مشكلة:`);
  errors.forEach((e) => console.error('  - ' + e));
  process.exit(1);
}
console.log('✅ الألوان سليمة: الفاتح والليلي والأسود فيها نفس الأسماء، وحروف الآيات واضحة على كل خلفية، وحجم خط الآيات يتحفظ صح');
