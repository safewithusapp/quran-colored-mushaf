// 🏗️ يبني محرك صفحات المصحف وخرائط الصفحات من المصدر المثبّت. الاستخدام: npm run quran:build
import { writeFileSync } from 'node:fs';
import { buildMushafFiles } from './mushaf-source.mjs';
import { sha256 } from './source.mjs';

const ROOT = new URL('../../', import.meta.url);
const { engineJson, pagesJson } = buildMushafFiles();
writeFileSync(new URL('src/quran/mushaf/engine.json', ROOT), engineJson);
writeFileSync(new URL('src/quran/data/pages.json', ROOT), pagesJson);
console.log(`✅ محرك الصفحات ${(engineJson.length / 1e6).toFixed(1)} ميجا، البصمة ${sha256(engineJson)}`);
console.log(`✅ خرائط الصفحات، البصمة ${sha256(pagesJson)}`);
