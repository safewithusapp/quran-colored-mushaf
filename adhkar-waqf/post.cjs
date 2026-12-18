// 🤖 روبوت الوقف: ينشر تسبيح وتهليل وتكبير واستغفار وقرآن على X للأبد — مجانًا عن طريق Buffer
// بدون أي مكتبات خارجية (Node 20 فيه fetch و crypto جاهزين)
const crypto = require('crypto');

// 📿 الأذكار (نص ثابت مكتوب بعناية)
const ADHKAR = [
  'سبحان الله وبحمده، سبحان الله العظيم',
  'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير',
  'سبحان الله، والحمد لله، ولا إله إلا الله، والله أكبر',
  'لا حول ولا قوة إلا بالله',
  'أستغفر الله وأتوب إليه',
  'اللهم صلِّ وسلم على نبينا محمد',
  'سبحان الله وبحمده عدد خلقه، ورضا نفسه، وزنة عرشه، ومداد كلماته',
  'رضيت بالله ربًا، وبالإسلام دينًا، وبمحمد ﷺ نبيًا',
  'يا حي يا قيوم برحمتك أستغيث',
  'اللهم أعني على ذكرك وشكرك وحسن عبادتك',
  'لا إله إلا أنت سبحانك إني كنت من الظالمين',
  'حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم',
  'الله أكبر كبيرًا، والحمد لله كثيرًا، وسبحان الله بكرةً وأصيلًا',
  'أستغفر الله العظيم الذي لا إله إلا هو الحي القيوم وأتوب إليه',
  'سبحان الله عدد ما خلق، سبحان الله ملء ما خلق، سبحان الله عدد ما في الأرض والسماء، سبحان الله ملء ما في الأرض والسماء، سبحان الله عدد ما أحصى كتابه، سبحان الله ملء ما أحصى كتابه، سبحان الله عدد كل شيء، سبحان الله ملء كل شيء',
  'الحمد لله عدد ما خلق، الحمد لله ملء ما خلق، الحمد لله عدد ما في الأرض والسماء، الحمد لله ملء ما في الأرض والسماء، الحمد لله عدد ما أحصى كتابه، الحمد لله ملء ما أحصى كتابه، الحمد لله عدد كل شيء، الحمد لله ملء كل شيء',
];

const MAX_LEN = 270;

// 🗓️ التاريخ الهجري (أم القرى) — يخلّي كل تغريدة ذكر مختلفة، لأن X يرفض التكرار
function hijriDate(d = new Date()) {
  try {
    return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
      day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Riyadh',
    }).format(d);
  } catch { return ''; }
}

function dhikrPost(run, d) {
  const date = hijriDate(d);
  return ADHKAR[Math.floor(run / 2) % ADHKAR.length] + (date ? `\n\n🗓️ ${date}` : '');
}

// 📖 آية من مصدر موثّق (نص المصحف العثماني من Tanzil عبر alquran.cloud)
// ما نكتب أي آية من الذاكرة أبدًا — ننسخها حرفيًا من المصدر
async function randomVerse() {
  for (let i = 0; i < 25; i++) {
    const n = 1 + crypto.randomInt(6236);
    const res = await fetch(`https://api.alquran.cloud/v1/ayah/${n}/quran-uthmani`);
    if (!res.ok) continue;
    const { data } = await res.json();
    // نتجاوز أول آية في السور (غير الفاتحة) لأن المصدر يلصق البسملة معها
    if (data.numberInSurah === 1 && data.surah.number !== 1) continue;
    const text = `﴿${data.text.trim()}﴾\n[${data.surah.name}: ${data.numberInSurah}]`;
    if (text.length <= MAX_LEN) return text;
  }
  return null;
}

// 📮 Buffer: ساعي البريد المجاني اللي يوصّل التغريدة لـ X
async function buffer(query, variables = {}) {
  const res = await fetch('https://api.buffer.com', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.BUFFER_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.errors) {
    throw new Error(`Buffer ${res.status}: ${JSON.stringify(json.errors || json).slice(0, 300)}`);
  }
  return json.data;
}

// 🔎 يلقى قناة X في حسابك على Buffer لحاله (ما تحتاج تعطيه رقمها)
async function findXChannel() {
  if (process.env.BUFFER_CHANNEL_ID) return process.env.BUFFER_CHANNEL_ID;
  const { account } = await buffer('query { account { organizations { id } } }');
  for (const org of account.organizations) {
    const { channels } = await buffer(
      `query { channels(input: { organizationId: ${JSON.stringify(org.id)} }) { id service } }`,
    );
    const x = channels.find(c => /twitter|^x$/i.test(c.service));
    if (x) return x.id;
  }
  throw new Error('ما لقيت حساب X مربوط في Buffer');
}

// ✍️ نكتب القيم مباشرة داخل الطلب (JSON.stringify يحميها من أي رموز)
const CREATE = (text, channelId, mode, extra = '') => `mutation {
  createPost(input: { text: ${JSON.stringify(text)}, channelId: ${JSON.stringify(channelId)}, schedulingType: automatic, mode: ${mode}${extra} }) {
    ... on PostActionSuccess { post { id } }
    ... on MutationError { message }
  }
}`;

async function publish(text, channelId) {
  // نطلب النشر بعد دقيقتين، ولو ما مشى نحطها أول الطابور
  const dueAt = new Date(Date.now() + 2 * 60 * 1000).toISOString();
  const tries = [
    CREATE(text, channelId, 'customScheduled', `, dueAt: "${dueAt}"`),
    CREATE(text, channelId, 'addToQueue'),
  ];
  let lastErr;
  for (const q of tries) {
    try {
      const { createPost } = await buffer(q);
      if (createPost && createPost.post) return createPost.post.id;
      lastErr = new Error(createPost && createPost.message);
    } catch (e) { lastErr = e; }
  }
  throw lastErr;
}

async function main() {
  const run = Number(process.env.GITHUB_RUN_NUMBER || Date.now());
  // مرة ذكر ومرة آية — بالتناوب للأبد
  let text = run % 2 === 0 ? dhikrPost(run) : await randomVerse();
  if (!text) text = dhikrPost(run);

  const channelId = await findXChannel();
  const id = await publish(text, channelId);
  console.log(`✅ تم إرسالها لـ Buffer (${id})`);
}

module.exports = { ADHKAR, hijriDate, dhikrPost, publish, findXChannel };
if (require.main === module) {
  main().catch(e => { console.log('❌', e.message); process.exit(1); });
}
