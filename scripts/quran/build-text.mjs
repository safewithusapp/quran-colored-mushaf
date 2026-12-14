// 🏗️ يبني src/quran/data/quran-text.json من المصدر المثبّت. الاستخدام: npm run quran:build
import { readFileSync, writeFileSync } from 'node:fs';
import { readSourceVerses, sha256 } from './source.mjs';

const ROOT = new URL('../../', import.meta.url);
const chapters = JSON.parse(readFileSync(new URL('src/quran/data/chapters.json', ROOT), 'utf8'));
const verses = readSourceVerses();

const out = [];
for (const ch of chapters) {
  for (let v = 1; v <= ch.total_verses; v++) {
    const t = verses.get(`${ch.id}:${v}`);
    if (!t) throw new Error(`الآية ${ch.id}:${v} غير موجودة في المصدر`);
    out.push({ s: ch.id, v, t, n: ch.name });
  }
}
if (out.length !== verses.size) throw new Error('عدد آيات المصدر لا يطابق الفهرس');

const json = JSON.stringify(out);
writeFileSync(new URL('src/quran/data/quran-text.json', ROOT), json);
writeFileSync(new URL('scripts/quran/quran-text.sha256', ROOT), `${sha256(json)}\n`);
console.log(`✅ كُتبت ${out.length} آية، البصمة ${sha256(json)}`);
