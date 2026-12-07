// 🕌 هذا الملف مبني فوق مكتبة quran-madina-html (Tarek Eldeeb)
// المصدر: https://github.com/tarekeldeeb/quran-madina-html — رخصة "وقف" العامة 2.0
// تُظهر صفحات القرآن بنفس شكل وتخطيط مصحف المدينة المطبوع (مجمع الملك فهد)، كنص حقيقي
// وليس صورة، بخط عثمان طه (توفير: أحمد الغريب).
//
// هذا الملف معدَّل عن الأصل (hostPage في react-native/src/page.js من المشروع):
// أضفنا حقن CSS مخصص لتلوين أي آية بأي لون يختاره المستخدم (خلفية فقط، الحروف لا تتغير)،
// عبر فئات CSS الثابتة الموثّقة في المشروع الأصلي (quran-madina-html-SSS-VVV).

export const DEFAULT_SRC = 'https://unpkg.com/quran-madina-html@2';
export const DEFAULT_CDN = 'https://unpkg.com/quran-madina-html@2/';

export interface AyaAction {
  id: string;
  title: string;
  icon?: string;
  order?: number;
}

export interface HostPageConfig {
  page?: number;
  sura?: number;
  aya?: string;
  headless?: boolean;
  src?: string;
  cdn?: string;
  textColor?: string;
  backgroundColor?: string;
  fontSize?: number;
  ayaActions?: AyaAction[];
  /** { "2:255": "#FFCC80", ... } — لون خلفية كل آية ملوّنة */
  highlightColors?: Record<string, string>;
}

function versesSelector(verseKey: string): string {
  // "2:255" -> ".quran-madina-html-002-255"
  const [sura, aya] = verseKey.split(':');
  const pad = (n: string) => n.padStart(3, '0');
  return `.quran-madina-html-${pad(sura)}-${pad(aya)}`;
}

function buildHighlightCss(colors: Record<string, string> | undefined): string {
  if (!colors) return '';
  return Object.entries(colors)
    .map(([key, color]) => `${versesSelector(key)} { background-color: ${color} !important; }`)
    .join('\n');
}

/** الصفحة الكاملة اللي تفتح داخل الـ WebView — تبني نص المصحف + تلوين الآيات + أزرار الإجراءات */
export function hostPage(config: HostPageConfig): string {
  const {
    page,
    sura,
    aya,
    headless,
    src = DEFAULT_SRC,
    cdn = DEFAULT_CDN,
    textColor = '#1B1B1B',
    backgroundColor = 'transparent',
    fontSize,
    ayaActions = [],
    highlightColors,
  } = config;

  const attrs: Record<string, string> = {};
  if (page !== undefined) {
    attrs.page = String(page);
  } else if (sura !== undefined) {
    attrs.sura = String(sura);
    if (aya) attrs.aya = aya;
  }
  if (headless) attrs.headless = '';

  const attrsJson = JSON.stringify(attrs);
  const actionsJson = JSON.stringify(ayaActions);
  const customCss = buildHighlightCss(highlightColors);

  return `<!DOCTYPE html>
<html dir="rtl" lang="ar"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<title>mushaf</title>
<style>
  html, body { margin: 0; padding: 0; background: transparent; }
  body { display: flow-root; color: ${textColor}; background: ${backgroundColor}; }
  /* تلوين الآيات المختارة — خلفية فقط، لا تمس الحروف ولا تكسر محاذاة السطر */
  ${customCss}
</style>
</head><body>
<script>
  function qmhPost(kind, value) {
    // 📡 جسر الرسائل: جوال حقيقي (WebView) يستخدم ReactNativeWebView،
    // ومعاينة الويب (داخل iframe) تستخدم postMessage العادية لنفس الرسالة
    var msg = JSON.stringify({ kind: kind, value: value });
    try {
      if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
        window.ReactNativeWebView.postMessage(msg);
      } else if (window.parent && window.parent !== window) {
        window.parent.postMessage(msg, '*');
      }
    } catch (e) {}
  }
  function qmhReport() {
    qmhPost('height', Math.ceil(document.body.getBoundingClientRect().height));
  }
  window.open = function (url) { qmhPost('open', String(url)); return null; };

  var qmhActionIds = [];
  function qmhActions(list) {
    customElements.whenDefined('quran-madina-html').then(function (Q) {
      var ids = (list || []).map(function (a) { return a.id; });
      qmhActionIds.forEach(function (id) { if (ids.indexOf(id) < 0) Q.unregisterAction(id); });
      qmhActionIds = ids;
      (list || []).forEach(function (a) {
        Q.registerAction({ id: a.id, title: a.title, icon: a.icon, order: a.order,
          onSelect: function (v) {
            qmhPost('action', { id: a.id, sura: v.sura, aya: v.aya, page: v.page, text: v.text, suraName: v.suraName });
          } });
      });
    });
  }

  var tag = document.createElement('quran-madina-html');
  tag.id = 'qmh';
  var attrs = ${attrsJson};
  Object.keys(attrs).forEach(function (k) { tag.setAttribute(k, attrs[k]); });
  document.body.appendChild(tag);

  var script = document.createElement('script');
  script.src = ${JSON.stringify(src)};
  script.setAttribute('data-cdn', ${JSON.stringify(cdn)});
  ${fontSize ? `script.setAttribute('data-font-size', '${fontSize}');` : ''}
  script.onerror = function () { qmhPost('error', 'could not load ' + script.src); };
  document.head.appendChild(script);

  new ResizeObserver(qmhReport).observe(document.body);
  qmhActions(${actionsJson});
</script>
</body></html>
`;
}
