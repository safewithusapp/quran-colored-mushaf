// 🕌 صفحة القارئ: تعرض صفحات مصحف المدينة الـ ٦٠٤ داخل WebView (الجوال) أو iframe (الويب).
//
// المحرك هو مكتبة quran-madina-html لطارق الديب (رخصة «وقف» العامة 2.0) كما هي بدون تعديل،
// وكل ملفاتها (الكود، التنسيق، الخط، بيانات الصفحات) مضمّنة داخل التطبيق في engine.json،
// فما يحتاج القارئ أي إنترنت. engine.json يُبنى آليًا (npm run quran:build) ويُفحص بايتًا ببايت
// مقابل المصدر المثبّت في كل فحص (npm run quran:verify).
//
// كيف يشتغل بدون إنترنت؟ المكتبة تطلب ملفاتها من عنوان وهمي (OFFLINE_BASE)، وهذه الصفحة
// تعترض الطلب وترد بالملف المضمّن بدل الإنترنت.

import engine from './engine.json';
import { isPngDataUrl, ShareCard } from '../shareCard';
import { PAGE_TAP_JS } from './pageTap';

/** عنوان وهمي لا يُفتح أبدًا: كل طلب له يُرد عليه من الملفات المضمّنة */
export const OFFLINE_BASE = 'https://qmh.offline/';

/** لون حروف الآية الملوّنة: داكن دائمًا لأن ألوان التلوين فاتحة */
export const HIGHLIGHT_INK = '#1A1208';

export interface ReaderTheme {
  /** لون ورقة المصحف */
  paper: string;
  /** لون الحروف */
  ink: string;
  /** لون الخلفية خلف الورقة */
  background: string;
  /** لون رقم الصفحة */
  muted: string;
}

export interface ReaderPageConfig {
  initialPage: number;
  totalPages: number;
  theme: ReaderTheme;
  /** عنوان زر التلوين في نافذة الآية */
  colorActionTitle: string;
  /** عنوان زر الملاحظة في نافذة الآية */
  noteActionTitle: string;
  /** عنوان زر مشاركة الآية كصورة في نافذة الآية */
  shareActionTitle: string;
  /** عنوان زر العلامة في نافذة الآية */
  bookmarkActionTitle: string;
  /** عنوان زر نسخ الآية في نافذة الآية */
  copyActionTitle: string;
}

/** رسالة من صفحة القارئ إلى التطبيق */
export type ReaderEvent =
  | { kind: 'ready'; value: number }
  | { kind: 'page'; value: number }
  | { kind: 'color'; value: { sura: number; aya: number } }
  | { kind: 'note'; value: { sura: number; aya: number } }
  | { kind: 'share'; value: { sura: number; aya: number } }
  | { kind: 'bookmark'; value: { sura: number; aya: number } }
  | { kind: 'copy'; value: { sura: number; aya: number } }
  | { kind: 'shareImage'; value: { fileName: string; dataUrl: string } }
  | { kind: 'pageTap'; value: null }
  | { kind: 'error'; value: string };

/** أمر من التطبيق إلى صفحة القارئ */
export type ReaderCommand =
  | { kind: 'colors'; value: Record<string, string> }
  | { kind: 'goto'; value: number }
  | { kind: 'theme'; value: ReaderTheme }
  | { kind: 'notes'; value: string[] }
  | { kind: 'shareCard'; value: ShareCard };

/** اسم ملف صورة الآية: aya-<سورة>-<آية>.png فقط */
export const SHARE_FILE_RE = /^aya-\d{1,3}-\d{1,3}\.png$/;

/** يحوّل أي قيمة لنص JavaScript آمن داخل وسم <script> */
function safeJs(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function shardUrl(index: number): string {
  return `${OFFLINE_BASE}assets/db/v2/Madina-${engine.layout}/juz-${String(index + 1).padStart(2, '0')}.json`;
}
export const MANIFEST_URL = `${OFFLINE_BASE}assets/db/v2/Madina-${engine.layout}/manifest.json`;

/** يقرأ رسالة الصفحة ويتأكد من شكلها قبل ما يثق فيها */
export function parseReaderEvent(raw: unknown): ReaderEvent | null {
  let msg: any = raw;
  if (typeof raw === 'string') {
    try { msg = JSON.parse(raw); } catch { return null; }
  }
  if (!msg || typeof msg !== 'object') return null;
  switch (msg.kind) {
    case 'ready':
    case 'page':
      return Number.isInteger(msg.value) ? { kind: msg.kind, value: msg.value } : null;
    case 'color':
    case 'note':
    case 'share':
    case 'bookmark':
    case 'copy':
      return msg.value && Number.isInteger(msg.value.sura) && Number.isInteger(msg.value.aya)
        ? { kind: msg.kind, value: { sura: msg.value.sura, aya: msg.value.aya } }
        : null;
    case 'shareImage':
      return msg.value && typeof msg.value.fileName === 'string' && SHARE_FILE_RE.test(msg.value.fileName)
        && isPngDataUrl(msg.value.dataUrl)
        ? { kind: 'shareImage', value: { fileName: msg.value.fileName, dataUrl: msg.value.dataUrl } }
        : null;
    case 'pageTap':
      return { kind: 'pageTap', value: null };
    case 'error':
      return { kind: 'error', value: String(msg.value) };
    default:
      return null;
  }
}

/** الصفحة الكاملة اللي تفتح داخل WebView/iframe مرة وحدة، والتنقل بين الصفحات يصير داخلها */
export function readerPage({ initialPage, totalPages, theme, colorActionTitle, noteActionTitle, shareActionTitle, bookmarkActionTitle, copyActionTitle }: ReaderPageConfig): string {
  const shardUrls: Record<string, number> = {};
  engine.shards.forEach((_, i) => { shardUrls[shardUrl(i)] = i; });

  return `<!DOCTYPE html>
<html dir="rtl" lang="ar"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<title>mushaf</title>
<style id="quran-madina-html">${engine.css.replace(/<\//g, '<\\/')}</style>
<style>
  html, body { margin: 0; padding: 0; height: 100%; overflow: hidden; }
  #book {
    display: flex; flex-direction: row; direction: rtl; height: 100%;
    overflow-x: auto; overflow-y: hidden; scroll-snap-type: x mandatory;
    scrollbar-width: none; -webkit-overflow-scrolling: touch; overscroll-behavior: contain;
  }
  #book::-webkit-scrollbar { display: none; }
  .slot {
    flex: 0 0 100%; width: 100%; height: 100%; box-sizing: border-box;
    scroll-snap-align: start; scroll-snap-stop: always;
    overflow-y: auto; overflow-x: hidden; padding: 10px 0 14px;
    display: flex; flex-direction: column; align-items: center;
  }
  .sheet { border-radius: 6px; padding: 6px 4px; }
  .num { font: 13px/1.6 system-ui, sans-serif; margin-top: 6px; text-align: center; }
</style>
<style id="qmh-theme"></style>
<style id="qmh-colors"></style>
<style id="qmh-notes"></style>
</head><body>
<div id="book"></div>
<script>
(function () {
  var MANIFEST_URL = ${safeJs(MANIFEST_URL)};
  var SHARD_URLS = ${safeJs(shardUrls)};
  var MANIFEST = ${safeJs(engine.manifest)};
  var SHARDS = ${safeJs(engine.shards)};
  var FONT_NAME = ${safeJs(engine.fontName)};
  var FONT_B64 = ${safeJs(engine.font)};
  var TOTAL = ${Number(totalPages) | 0};
  var current = ${Number(initialPage) | 0};

  // 🌙 ألوان الورقة والحروف (فاتح أو ليلي): تتبدل برسالة من التطبيق بدون إعادة تحميل
  var COLOR_RE = /^#[0-9a-fA-F]{3,8}$/;
  function applyTheme(t) {
    if (!t || typeof t !== 'object') return;
    var ok = ['paper', 'ink', 'background', 'muted'].every(function (k) { return COLOR_RE.test(String(t[k])); });
    if (!ok) return;
    document.getElementById('qmh-theme').textContent =
      'html, body { background: ' + t.background + '; }' +
      ' .sheet { background: ' + t.paper + '; color: ' + t.ink + '; }' +
      ' .num { color: ' + t.muted + '; }' +
      ' quran-madina-html { --qmh-background: ' + t.paper + '; --qmh-header: ' + t.ink + '; color: ' + t.ink + '; }';
  }
  applyTheme(${safeJs(theme)});

  // 📡 جسر الرسائل مع التطبيق: الجوال (ReactNativeWebView) أو الويب (iframe)
  function post(kind, value) {
    var msg = JSON.stringify({ kind: kind, value: value });
    try {
      if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) window.ReactNativeWebView.postMessage(msg);
      else if (window.parent && window.parent !== window) window.parent.postMessage(msg, '*');
    } catch (e) {}
  }
  window.addEventListener('error', function (e) { post('error', String(e && e.message)); });
  window.open = function () { return null; };

  // 📦 أي طلب من المكتبة لملف بياناتها يُرد عليه من الملفات المضمّنة، بدون إنترنت
  function OfflineXHR() { this.readyState = 0; this.status = 0; this.responseText = ''; this.onreadystatechange = null; this.onload = null; this.onerror = null; }
  OfflineXHR.prototype.open = function (method, url) { this._url = String(url); this.readyState = 1; };
  OfflineXHR.prototype.setRequestHeader = function () {};
  OfflineXHR.prototype.overrideMimeType = function () {};
  OfflineXHR.prototype.abort = function () {};
  OfflineXHR.prototype.send = function () {
    var self = this, url = this._url, body = null;
    if (url === MANIFEST_URL) body = MANIFEST;
    else if (Object.prototype.hasOwnProperty.call(SHARD_URLS, url)) body = SHARDS[SHARD_URLS[url]];
    setTimeout(function () {
      self.readyState = 4;
      self.status = body === null ? 404 : 200;
      self.responseText = body === null ? '' : body;
      self.response = self.responseText;
      if (body === null) post('error', 'missing ' + url);
      if (self.onreadystatechange) self.onreadystatechange();
      if (body !== null && self.onload) self.onload();
      if (body === null && self.onerror) self.onerror();
    }, 0);
  };
  OfflineXHR.UNSENT = 0; OfflineXHR.OPENED = 1; OfflineXHR.DONE = 4;
  window.XMLHttpRequest = OfflineXHR;

  // 🔤 الخط يُحمَّل من الملف المضمّن بدل الإنترنت
  var fontBytes = null;
  function fontData() {
    if (!fontBytes) {
      var bin = atob(FONT_B64), arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      fontBytes = arr.buffer;
    }
    return fontBytes;
  }
  var RealFontFace = window.FontFace;
  window.FontFace = function (family, source, desc) {
    if (typeof source === 'string' && source.indexOf(FONT_NAME) >= 0) source = fontData();
    return new RealFontFace(family, source, desc);
  };

  // 📏 حجم الخط يناسب عرض الشاشة (عرض السطر في المصحف ثابت بوحدة em)
  var lineEm = JSON.parse(MANIFEST).line_width;
  var fontSize = Math.max(10, Math.min(40, Math.floor(((window.innerWidth - 16) / lineEm) * 10) / 10));

  // 📚 ٦٠٤ خانة، وكل صفحة تُرسم فقط لما تقرب من الشاشة (توفيرًا للذاكرة)
  var book = document.getElementById('book');
  var slots = [];
  for (var p = 1; p <= TOTAL; p++) {
    var slot = document.createElement('div');
    slot.className = 'slot';
    slot.setAttribute('data-page', String(p));
    book.appendChild(slot);
    slots.push(slot);
  }
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function arabicNum(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[d]; }); }
  function render(p) {
    var slot = slots[p - 1];
    if (!slot || slot.firstChild) return;
    var sheet = document.createElement('div');
    sheet.className = 'sheet';
    var tag = document.createElement('quran-madina-html');
    tag.setAttribute('page', String(p));
    sheet.appendChild(tag);
    var num = document.createElement('div');
    num.className = 'num';
    num.textContent = arabicNum(p);
    slot.appendChild(sheet);
    slot.appendChild(num);
  }
  function unrender(p) {
    var slot = slots[p - 1];
    if (slot) while (slot.firstChild) slot.removeChild(slot.firstChild);
  }
  var KEEP = 2;
  function around(p) {
    for (var i = 1; i <= TOTAL; i++) {
      var d = Math.abs(i - p);
      if (d <= KEEP) render(i);
      else if (d > KEEP + 2 && slots[i - 1].firstChild) unrender(i);
    }
  }
  function goTo(p, smooth) {
    p = Math.max(1, Math.min(TOTAL, p | 0));
    around(p);
    slots[p - 1].scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', inline: 'start', block: 'nearest' });
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting && e.intersectionRatio >= 0.6) {
        var p = parseInt(e.target.getAttribute('data-page'), 10);
        around(p);
        if (p !== current) { current = p; post('page', p); }
      }
    });
  }, { root: book, threshold: [0.6] });
  slots.forEach(function (s) { observer.observe(s); });

  // 📖 وضع القراءة الكاملة: ضغطة على مكان فاضي في الصفحة تخفي أزرار التطبيق أو ترجعها
  // (نشيّك قبل ما تنقفل نافذة الآية: لو كانت مفتوحة، الضغطة تقفلها بس)
  ${PAGE_TAP_JS}
  document.addEventListener('click', function (e) {
    var popupWasOpen = !!document.querySelector('quran-madina-html-aya-popup.quran-madina-html-open');
    if (isPageTap(e.target, popupWasOpen)) post('pageTap', null);
  }, true);

  // ⌨️ الأسهم في معاينة الويب: اليسار = الصفحة التالية (مثل المصحف)
  document.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') goTo(current + 1, true);
    if (e.key === 'ArrowRight') goTo(current - 1, true);
  });

  // 🎨 أوامر التطبيق: الألوان المحفوظة، والانتقال لصفحة
  // الألوان فاتحة (أصفر، وردي...): حروف الآية الملوّنة داكنة دائمًا، حتى في الوضع الليلي
  var HIGHLIGHT_INK = ${safeJs(HIGHLIGHT_INK)};
  function pad3(n) { return ('00' + n).slice(-3); }
  function receive(msg) {
    if (!msg || typeof msg !== 'object') return;
    if (msg.kind === 'colors' && msg.value && typeof msg.value === 'object') {
      var css = Object.keys(msg.value).map(function (key) {
        var parts = key.split(':'), color = String(msg.value[key]);
        if (!/^#[0-9a-fA-F]{3,8}$/.test(color) || parts.length !== 2) return '';
        return '.quran-madina-html-' + pad3(parts[0] | 0) + '-' + pad3(parts[1] | 0) + ' { background-color: ' + color + ' !important; color: ' + HIGHLIGHT_INK + ' !important; border-radius: 4px; }';
      }).join(' ');
      document.getElementById('qmh-colors').textContent = css;
    } else if (msg.kind === 'notes' && Array.isArray(msg.value)) {
      // 📝 الآيات اللي عليها ملاحظة: خط منقّط ذهبي تحتها (لون وزخرفة فقط، بدون تغيير المقاسات)
      document.getElementById('qmh-notes').textContent = msg.value.map(function (key) {
        var parts = String(key).split(':');
        if (parts.length !== 2) return '';
        return '.quran-madina-html-' + pad3(parts[0] | 0) + '-' + pad3(parts[1] | 0) +
          ' { text-decoration: underline dotted #D6A54A; text-decoration-thickness: 2px; text-underline-offset: 6px; }';
      }).join(' ');
    } else if (msg.kind === 'shareCard') {
      drawShare(msg.value);
    } else if (msg.kind === 'theme') {
      applyTheme(msg.value);
    } else if (msg.kind === 'goto') {
      goTo(msg.value, false);
    }
  }
  window.qmhReceive = receive;

  // 🖼️ صورة «شارك الآية»: النص يجي من التطبيق (من النص المفحوص)، وهنا نرسمه بخط المصحف نفسه
  var SHARE_FILE_RE = ${SHARE_FILE_RE.toString()};
  var shareFontReady = null;
  function shareFont() {
    if (!shareFontReady) {
      var face = new RealFontFace('QmhShare', fontData());
      document.fonts.add(face);
      shareFontReady = face.load();
    }
    return shareFontReady;
  }
  // الكلمات تُرسم كلمة كلمة بمسافة واضحة بينها (مسافة الخط نفسها ضيقة جدًا)
  function wrapWords(ctx, text, maxWidth, gap) {
    var lines = [], line = [], width = 0;
    text.split(' ').forEach(function (word) {
      if (!word) return;
      var w = ctx.measureText(word).width;
      if (line.length && width + gap + w > maxWidth) { lines.push({ words: line, width: width }); line = []; width = 0; }
      width += (line.length ? gap : 0) + w;
      line.push({ text: word, width: w });
    });
    if (line.length) lines.push({ words: line, width: width });
    return lines;
  }
  function drawShare(card) {
    if (!card || typeof card !== 'object') return;
    var ok = ['verse', 'mark', 'caption', 'brand', 'fileName'].every(function (k) { return typeof card[k] === 'string'; });
    if (!ok || !SHARE_FILE_RE.test(card.fileName)) return;
    shareFont().then(function () {
      var W = 1080, PAD = 110, size = 60, lines = [];
      var canvas = document.createElement('canvas');
      var ctx = canvas.getContext('2d');
      // الآيات الطويلة: نصغّر الخط شوي عشان الصورة ما تطول كثير
      [60, 52, 44, 38].some(function (s) {
        size = s;
        ctx.font = s + 'px QmhShare';
        ctx.direction = 'rtl';
        lines = wrapWords(ctx, card.verse + ' ' + card.mark, W - PAD * 2, Math.round(s * 0.4));
        return lines.length <= 16;
      });
      var lineH = Math.round(size * 2.1);
      var top = PAD + 20;
      var H = top + lines.length * lineH + 210;
      canvas.width = W; canvas.height = H;
      ctx = canvas.getContext('2d');

      // الورقة والإطار الذهبي
      ctx.fillStyle = '#FBF6EA'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#C9A24A'; ctx.lineWidth = 6; ctx.strokeRect(36, 36, W - 72, H - 72);
      ctx.lineWidth = 2; ctx.strokeRect(52, 52, W - 104, H - 104);

      // نص الآية
      ctx.fillStyle = '#1F2A24'; ctx.textAlign = 'right'; ctx.direction = 'rtl';
      ctx.font = size + 'px QmhShare';
      var gap = Math.round(size * 0.4);
      lines.forEach(function (l, i) {
        var x = W / 2 + l.width / 2, y0 = top + i * lineH + Math.round(lineH * 0.72);
        l.words.forEach(function (word) { ctx.fillText(word.text, x, y0); x -= word.width + gap; });
      });
      ctx.textAlign = 'center';

      // اسم السورة ورقم الآية، واسم التطبيق
      var y = top + lines.length * lineH + 70;
      ctx.fillStyle = '#0F3D24'; ctx.font = 'bold 38px system-ui, "Noto Naskh Arabic", "Geeza Pro", sans-serif';
      ctx.fillText(card.caption, W / 2, y);
      ctx.fillStyle = '#8A7A55'; ctx.font = '28px system-ui, "Noto Naskh Arabic", "Geeza Pro", sans-serif';
      ctx.fillText(card.brand, W / 2, y + 62);

      post('shareImage', { fileName: card.fileName, dataUrl: canvas.toDataURL('image/png') });
    }).catch(function (e) { post('error', 'share ' + String(e && e.message)); });
  }
  window.addEventListener('message', function (e) {
    if (e.source !== window.parent) return;
    try { receive(typeof e.data === 'string' ? JSON.parse(e.data) : e.data); } catch (err) {}
  });

  // 🚀 تشغيل المكتبة نفسها، بخط بحجم الشاشة، وكل ملفاتها من العنوان الوهمي
  var script = document.createElement('script');
  script.setAttribute('data-cdn', ${safeJs(OFFLINE_BASE)});
  script.setAttribute('data-layout', ${safeJs(engine.layout)});
  script.setAttribute('data-font-size', String(fontSize));
  script.textContent = ${safeJs(engine.js)};
  document.head.appendChild(script);

  customElements.whenDefined('quran-madina-html').then(function () {
    var Q = customElements.get('quran-madina-html');
    // نافذة الآية فيها أزرار التلوين والملاحظة والعلامة والمشاركة والنسخ فقط (بدون روابط لمواقع خارجية)
    Q.clearActions();
    Q.registerAction({
      id: 'colorize', title: ${safeJs(colorActionTitle)}, order: 5,
      onSelect: function (v) { post('color', { sura: v.sura, aya: v.aya }); }
    });
    Q.registerAction({
      id: 'note', title: ${safeJs(noteActionTitle)}, order: 6,
      onSelect: function (v) { post('note', { sura: v.sura, aya: v.aya }); }
    });
    Q.registerAction({
      id: 'bookmark', title: ${safeJs(bookmarkActionTitle)}, order: 7,
      onSelect: function (v) { post('bookmark', { sura: v.sura, aya: v.aya }); }
    });
    Q.registerAction({
      id: 'share', title: ${safeJs(shareActionTitle)}, order: 8,
      onSelect: function (v) { post('share', { sura: v.sura, aya: v.aya }); }
    });
    Q.registerAction({
      id: 'copy', title: ${safeJs(copyActionTitle)}, order: 9,
      onSelect: function (v) { post('copy', { sura: v.sura, aya: v.aya }); }
    });
  });

  goTo(current, false);
  post('ready', current);
})();
</script>
</body></html>
`;
}
