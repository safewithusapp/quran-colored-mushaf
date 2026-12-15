// 🛡️ فحص خطة الختمة: ورد كل يوم صفحات متتالية، بدون تداخل ولا نقص، وتغطي المصحف كامل (١ إلى ٦٠٤).
// الاستخدام: npm run quran:verify
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const ROOT = new URL('../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, ROOT), 'utf8');
const source = ts.transpileModule(read('src/store/khatmahPlan.ts'), {
  compilerOptions: { module: ts.ModuleKind.ES2020, target: ts.ScriptTarget.ES2020 },
}).outputText;
const { wirdPages, todayWird, daysBetween, parsePlan, MAX_PLAN_DAYS, PLAN_DAY_OPTIONS } = await import(
  'data:text/javascript;base64,' + Buffer.from(source).toString('base64')
);

const TOTAL = JSON.parse(read('src/quran/data/pages.json')).totalPages;
const errors = [];

// ١) كل مدة من ١ إلى ٣٦٥ يوم: الأوراد تغطي ١..٦٠٤ بالترتيب، وكل يوم فيه صفحة وحدة على الأقل (لو الأيام ≤ الصفحات)
for (let days = 1; days <= MAX_PLAN_DAYS; days++) {
  let next = 1;
  for (let d = 1; d <= days; d++) {
    const { fromPage, toPage } = wirdPages(d, days, TOTAL);
    if (fromPage !== next) errors.push(`${days} يوم: اليوم ${d} يبدأ من ${fromPage} بدل ${next}`);
    if (toPage < fromPage) errors.push(`${days} يوم: اليوم ${d} بدون صفحات`);
    next = toPage + 1;
  }
  if (next !== TOTAL + 1) errors.push(`${days} يوم: الختمة تنتهي عند ${next - 1} بدل ${TOTAL}`);
}

// ٢) التواريخ: نهاية الشهر والسنة الكبيسة والتوقيت الصيفي
const D = [['2026-12-31', '2027-01-01', 1], ['2028-02-28', '2028-03-01', 2], ['2027-03-27', '2027-03-29', 2], ['2026-12-14', '2026-12-14', 0], ['2026-12-15', '2026-12-14', -1]];
for (const [a, b, want] of D) if (daysBetween(a, b) !== want) errors.push(`الفرق بين ${a} و ${b} = ${daysBetween(a, b)} بدل ${want}`);

// ٣) ورد اليوم حسب التاريخ
const plan = { days: 30, startDate: '2026-12-14' };
const check = (today, want) => {
  const w = todayWird(plan, today, TOTAL);
  const got = w && `${w.day}:${w.fromPage}-${w.toPage}:${w.ended}`;
  if (got !== want) errors.push(`ورد ${today} = ${got} بدل ${want}`);
};
check('2026-12-14', '1:1-20:false');
check('2026-12-15', '2:21-40:false');
check('2027-01-12', '30:584-604:false');
check('2027-01-13', '30:584-604:true');
check('2026-12-01', '1:1-20:false'); // تاريخ الجوال رجع لورا
if (todayWird({ days: 0, startDate: '2026-12-14' }, '2026-12-14', TOTAL) !== null) errors.push('خطة ٠ يوم انقبلت');

// ٤) قراءة الخطة المحفوظة
if (parsePlan('{"days":30,"startDate":"2026-12-14"}')?.days !== 30) errors.push('خطة سليمة انرفضت');
for (const bad of [null, 'x', '{"days":"30","startDate":"2026-12-14"}', '{"days":400,"startDate":"2026-12-14"}', '{"days":30,"startDate":"14/12/2026"}'])
  if (parsePlan(bad) !== null) errors.push(`خطة غير سليمة انقبلت: ${bad}`);
if (!PLAN_DAY_OPTIONS.every((d) => d >= 1 && d <= MAX_PLAN_DAYS)) errors.push('خيارات المدة خارج الحد');

// ٥) وقت تذكير الورد: القيم الخربانة = مطفي، وكل الخيارات أوقات صحيحة
const rSource = ts.transpileModule(read('src/store/wirdReminder.ts'), {
  compilerOptions: { module: ts.ModuleKind.ES2020, target: ts.ScriptTarget.ES2020 },
}).outputText;
const { parseReminder, reminderLabel, REMINDER_OPTIONS } = await import(
  'data:text/javascript;base64,' + Buffer.from(rSource).toString('base64')
);
if (parseReminder('{"hour":7,"minute":0}')?.hour !== 7) errors.push('وقت تذكير سليم انرفض');
for (const bad of [null, '', 'x', '{"hour":24,"minute":0}', '{"hour":-1,"minute":0}', '{"hour":7,"minute":60}', '{"hour":"7","minute":0}', '{"hour":7.5,"minute":0}', 'null'])
  if (parseReminder(bad) !== null) errors.push(`وقت تذكير غير سليم انقبل: ${bad}`);
for (const r of REMINDER_OPTIONS)
  if (parseReminder(JSON.stringify(r))?.hour !== r.hour) errors.push(`خيار التذكير ${r.hour}:${r.minute} غير صحيح`);
const L = [[{ hour: 0, minute: 0 }, '١٢:٠٠ ص'], [{ hour: 5, minute: 0 }, '٥:٠٠ ص'], [{ hour: 12, minute: 5 }, '١٢:٠٥ م'], [{ hour: 21, minute: 30 }, '٩:٣٠ م']];
for (const [r, want] of L) if (reminderLabel(r) !== want) errors.push(`عرض الوقت ${r.hour}:${r.minute} = ${reminderLabel(r)} بدل ${want}`);

if (errors.length) {
  console.error(`❌ خطة الختمة فيها ${errors.length} مشكلة:`);
  errors.slice(0, 20).forEach((e) => console.error('  - ' + e));
  process.exit(1);
}
console.log(`✅ خطة الختمة سليمة: كل مدة من ١ إلى ${MAX_PLAN_DAYS} يوم تغطي الصفحات ١ إلى ${TOTAL} بدون تداخل`);
