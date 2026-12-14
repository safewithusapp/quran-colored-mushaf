// 🧾 يبني بصمات المرجع المستقل من نص Tanzil (يُشغَّل مرة واحدة يدويًا).
// الاستخدام: node scripts/quran/make-tanzil-reference.mjs <ملف JSON بصيغة [{s,v,t}] من Tanzil>
// نص Tanzil في هذه الصيغة يلصق البسملة بأول آية في كل سورة عدا الفاتحة والتوبة، فنفصلها هنا قبل البصمة.
import { readFileSync, writeFileSync } from 'node:fs';
import { surahFingerprints, normalizeForCompare } from './source.mjs';

const input = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const BASMALA = normalizeForCompare('بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ');
const BASMALA_SHADDA = normalizeForCompare('بِّسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ');
const bySurah = {};
let stripped = 0;
for (const { s, v, t } of input) {
  let raw = t.trim();
  const n = normalizeForCompare(raw);
  if (v === 1 && s !== 1 && [BASMALA, BASMALA_SHADDA].some((b) => n.startsWith(`${b} `))) {
    // البسملة ٤ كلمات: نحذفها من بداية النص الأصلي كما هو
    raw = raw.split(/\s+/).slice(4).join(' ');
    stripped++;
  }
  (bySurah[s] ??= []).push(raw);
}
const ref = {
  about: 'بصمات SHA-256 لكل سورة من نص Tanzil (رسم عثماني، CC BY 3.0، tanzil.net) بعد توحيد الترميز وفصل البسملة. مرجع مستقل للفحص فقط، لا يُشحن مع التطبيق.',
  basmalaStripped: stripped,
  surahs: surahFingerprints(bySurah),
};
writeFileSync(new URL('./tanzil-reference.json', import.meta.url), `${JSON.stringify(ref, null, 1)}\n`);
console.log(`✅ ${Object.keys(ref.surahs).length} بصمة، فُصلت البسملة من ${stripped} آية`);
