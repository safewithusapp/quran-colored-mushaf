// 🧪 اختبار الروبوت بـ Buffer مزيّف (بدون إنترنت)
const test = require('node:test');
const assert = require('node:assert');
const bot = require('./post.cjs');

function fakeBuffer({ failCustom = false } = {}) {
  const calls = [];
  global.fetch = async (url, opts) => {
    const { query } = JSON.parse(opts.body);
    calls.push(query);
    let data;
    if (query.includes('organizations')) data = { account: { organizations: [{ id: 'org1' }] } };
    else if (query.includes('channels')) data = { channels: [{ id: 'ig1', service: 'instagram' }, { id: 'x1', service: 'twitter' }] };
    else if (query.includes('createPost')) {
      data = failCustom && query.includes('customScheduled')
        ? { createPost: { message: 'nope' } }
        : { createPost: { post: { id: 'p1' } } };
    }
    return { ok: true, status: 200, json: async () => ({ data }) };
  };
  return calls;
}

test('يلقى قناة X من بين القنوات', async () => {
  fakeBuffer();
  assert.strictEqual(await bot.findXChannel(), 'x1');
});

test('ينشر مع الرموز والأسطر الجديدة بدون ما ينكسر الطلب', async () => {
  const calls = fakeBuffer();
  const text = '﴿آية "فيها" علامات﴾\n[سورة: 1]';
  assert.strictEqual(await bot.publish(text, 'x1'), 'p1');
  assert.ok(calls[0].includes(JSON.stringify(text)));
  assert.ok(calls[0].includes('mode: customScheduled'));
});

test('لو الجدولة رفضت، يحطها في الطابور', async () => {
  const calls = fakeBuffer({ failCustom: true });
  assert.strictEqual(await bot.publish('سبحان الله', 'x1'), 'p1');
  assert.ok(calls[1].includes('mode: addToQueue'));
});

test('الأذكار قصيرة وفيها تاريخ هجري يمنع التكرار', () => {
  const cycle = bot.ADHKAR.length * 2;
  const a = bot.dhikrPost(2, new Date('2026-12-17T08:00:00Z'));
  const b = bot.dhikrPost(2 + cycle, new Date('2026-12-27T08:00:00Z'));
  assert.notStrictEqual(a, b);
  for (let r = 0; r < cycle; r += 2) assert.ok(bot.dhikrPost(r).length <= 270);
});

test('فيه تسبيح وتهليل وتكبير واستغفار', () => {
  const all = bot.ADHKAR.join(' ');
  for (const w of ['سبحان الله', 'لا إله إلا', 'الله أكبر', 'أستغفر الله']) assert.ok(all.includes(w), w);
});
