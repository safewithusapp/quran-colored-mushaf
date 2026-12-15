// 🛡️ فحص النسخة الاحتياطية: اللي يطلع من الجوال يرجع كما هو، والملفات الغريبة أو الخربانة ما يدخل منها شي غلط.
// الاستخدام: npm run quran:verify
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const ROOT = new URL('../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, ROOT), 'utf8');
const source = ts.transpileModule(read('src/store/backupFormat.ts'), {
  compilerOptions: { module: ts.ModuleKind.ES2020, target: ts.ScriptTarget.ES2020 },
}).outputText;
const { buildBackup, parseBackup, isBackupKey, BACKUP_NOTE_MAX, BACKUP_MAX_BYTES } = await import(
  'data:text/javascript;base64,' + Buffer.from(source).toString('base64')
);
const notesSrc = read('src/store/notesService.ts');

const counts = JSON.parse(read('src/quran/data/chapters.json')).map((c) => c.total_verses);
const verses = JSON.parse(read('src/quran/data/quran-text.json'));
const errors = [];
const T = '2026-12-15T09:00:00.000Z';

// ١) نفس حد الملاحظة في notesService
if (!notesSrc.includes(`NOTE_MAX_LENGTH = ${BACKUP_NOTE_MAX}`)) errors.push('حد الملاحظة في النسخة يختلف عن notesService');

// ٢) ذهاب وعودة: كل آية من ٦٢٣٦ بلون وملاحظة وعلامة ترجع كما هي
const stored = [];
for (const x of verses) {
  stored.push([`highlight:${x.s}:${x.v}`, '#FFF59D']);
  stored.push([`note:${x.s}:${x.v}`, JSON.stringify({ text: `ملاحظة ${x.s}:${x.v}`, updatedAt: T })]);
  stored.push([`bookmark:${x.s}:${x.v}`, T]);
}
stored.push(['reading:lastPage', '42'], ['settings:themeMode', 'dark'], ['highlight:1:8', '#FFF59D']);
const back = parseBackup(buildBackup(stored, T, counts), counts);
if (!back.ok) errors.push('النسخة اللي أنشأناها ما انقبلت');
else {
  const want = new Map(stored.filter(([k]) => k !== 'highlight:1:8' && isBackupKey(k)));
  if (back.entries.length !== want.size) errors.push(`رجع ${back.entries.length} عنصر بدل ${want.size}`);
  for (const [k, v] of back.entries) if (want.get(k) !== v) errors.push(`العنصر ${k} رجع مختلف`);
  if (back.counts.highlights !== 6236 || back.counts.notes !== 6236 || back.counts.bookmarks !== 6236) errors.push('عدد العناصر بعد الاستعادة غلط');
}
if (isBackupKey('reading:lastPage') || isBackupKey('settings:themeMode')) errors.push('دخلت إعدادات غير الألوان والملاحظات والعلامات');

// ٣) ملفات مرفوضة كاملة
const bad = (raw, err) => {
  const r = parseBackup(raw, counts);
  if (r.ok || r.error !== err) errors.push(`ملف غلط انقبل أو خطأ مختلف (${err}): ${String(raw).slice(0, 40)}`);
};
bad('x', 'not_json');
bad('[]', 'not_backup');
bad('null', 'not_backup');
bad('{"app":"other","version":1}', 'not_backup');
bad('{"app":"quran-colored-mushaf"}', 'not_backup');
bad('{"app":"quran-colored-mushaf","version":2}', 'new_version');
bad(' '.repeat(BACKUP_MAX_BYTES + 1), 'too_big');

// ٤) عناصر غلط تتجاهل، والصحيحة تدخل
const file = {
  app: 'quran-colored-mushaf', version: 1, exportedAt: T,
  highlights: {
    '2:255': '#FFF59D', '1:8': '#FFF59D', '115:1': '#FFF59D', '0:1': '#FFF59D', '2:287': '#FFF59D',
    '2:1': 'red', '2:2': '#12345', '2:3': '#fff;}body{color:red', '2:4': 123, '02:5': '#FFF', 'a:b': '#FFF', '__proto__': '#FFF',
  },
  notes: {
    '2:255': { text: '  آية الكرسي  ', updatedAt: T }, '2:6': { text: '', updatedAt: T }, '2:7': { text: 'x'.repeat(BACKUP_NOTE_MAX + 1), updatedAt: T },
    '2:8': { text: 'x', updatedAt: 'امس' }, '2:9': 'نص', '2:10': null,
  },
  bookmarks: { '112:4': T, '112:5': T, '2:11': 'not a date', '2:12': 5 },
  other: { '1:1': 'x' },
};
const r = parseBackup(JSON.stringify(file), counts);
if (!r.ok) errors.push('ملف فيه عناصر صحيحة انرفض كله');
else {
  const got = Object.fromEntries(r.entries);
  const want = {
    'highlight:2:255': '#FFF59D', 'highlight:2:5': '#FFF',
    'note:2:255': JSON.stringify({ text: 'آية الكرسي', updatedAt: T }), 'bookmark:112:4': T,
  };
  for (const [k, v] of Object.entries(got)) if (!(k in want)) errors.push(`دخل عنصر غلط: ${k}`);
  for (const [k, v] of Object.entries(want)) if (got[k] !== v) errors.push(`العنصر الصحيح ${k} ما دخل كما هو`);
  if (r.skipped < 15) errors.push(`المتجاهل ${r.skipped} أقل من المتوقع`);
}

if (errors.length) {
  console.error(`❌ النسخة الاحتياطية فيها ${errors.length} مشكلة:`);
  errors.slice(0, 20).forEach((e) => console.error('  - ' + e));
  process.exit(1);
}
console.log('✅ النسخة الاحتياطية سليمة: ألوان وملاحظات وعلامات كل الـ ٦٢٣٦ آية ترجع كما هي، والملفات الغلط ما يدخل منها شي غلط');
