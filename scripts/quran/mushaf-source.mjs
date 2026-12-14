// 🕌 يجهّز محرك صفحات مصحف المدينة ليعمل داخل التطبيق بدون إنترنت.
// كل شيء يُنسخ كما هو من المكتبة المثبّتة (quran-madina-html 2.2.2، رخصة «وقف» العامة 2.0):
// كود الرسم، ملف التنسيق، الخط، وبيانات الصفحات (manifest + ٣٠ جزءًا). لا يُعدَّل أي حرف.
// نفس هذه البيانات هي مصدر نص الآيات (quran-text.json)، فالصفحات والنص من مصدر واحد.
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { sourceDir, SOURCE_LAYOUT, SOURCE_CONTENT_HASH } from './source.mjs';

/** يبني محتوى الملفين المولَّدين كنصوص (نفس النتيجة كل مرة، للفحص بالبصمة) */
export function buildMushafFiles() {
  const dir = sourceDir();
  const db = path.join(dir, 'assets/db/v2', `Madina-${SOURCE_LAYOUT}`);
  const manifestRaw = readFileSync(path.join(db, 'manifest.json'), 'utf8');
  const manifest = JSON.parse(manifestRaw);
  if (manifest.content_hash !== SOURCE_CONTENT_HASH) {
    throw new Error(`بصمة بيانات المصدر تغيّرت: ${manifest.content_hash}`);
  }
  const fontName = path.basename(manifest.font_url);
  const shardFiles = readdirSync(db).filter((f) => /^juz-\d\d\.json$/.test(f)).sort();
  if (shardFiles.length !== 30) throw new Error(`عدد ملفات الأجزاء ${shardFiles.length} وليس ٣٠`);
  const shards = shardFiles.map((f) => readFileSync(path.join(db, f), 'utf8'));

  const engine = {
    source: 'quran-madina-html 2.2.2 — Waqf General Public License 2.0 — Tarek Eldeeb',
    layout: SOURCE_LAYOUT,
    contentHash: manifest.content_hash,
    js: readFileSync(path.join(dir, 'dist/quran-madina-html.min.js'), 'utf8'),
    css: readFileSync(path.join(dir, 'dist/quran-madina-html.min.css'), 'utf8'),
    fontName,
    font: readFileSync(path.join(dir, manifest.font_url)).toString('base64'),
    manifest: manifestRaw,
    shards,
  };

  // 📍 خرائط صغيرة للتطبيق: صفحة كل آية، وسورة وجزء كل صفحة (مستخرجة من نفس البيانات)
  const versePage = {};
  for (const raw of shards) {
    for (const [suraIdx, entryIdx, page] of JSON.parse(raw).d) {
      if (entryIdx < 2) continue;
      const key = `${suraIdx + 1}:${entryIdx - 1}`;
      if (!(key in versePage)) versePage[key] = page;
    }
  }
  const pageSura = manifest.pages.map((p) => p[0] + 1);
  const pageJuz = manifest.pages.map((_, i) => {
    let j = 0;
    manifest.juz.forEach((z, k) => { if (z[2] <= i + 1) j = k; });
    return j + 1;
  });
  const pages = { totalPages: manifest.n_pages, versePage, pageSura, pageJuz };

  return {
    engineJson: JSON.stringify(engine),
    pagesJson: JSON.stringify(pages),
  };
}
