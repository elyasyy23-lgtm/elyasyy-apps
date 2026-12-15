import test from 'node:test';
import assert from 'node:assert/strict';
import { computeTimes, latinTime, toJalali, jalaliMonthDays, faNum, CITIES, findCity } from '../assets/prayer.js';

const T = (d, opts) => computeTimes(35.6892, 51.3890, new Date(d), opts);
const min = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const near = (a, b, tol = 2) => Math.abs(min(a) - min(b)) <= tol;

test('Tehran Sunni times match reference within 2 minutes (2026-12-14)', () => {
  const t = T('2026-12-14T12:00:00Z');
  const expected = { fajr: '05:35', sunrise: '07:06', dhuhr: '11:59', asr: '14:34', maghrib: '17:02', isha: '18:18' };
  for (const [k, v] of Object.entries(expected)) {
    assert.ok(near(latinTime(t[k]), v, 2), `${k}: got ${latinTime(t[k])}, expected ${v}`);
  }
});
test('Hanafi Asr is later than Shafi i Asr', () => {
  const s = T('2026-12-14T12:00:00Z', { asrSchool: 'shafii' }).asr;
  const h = T('2026-12-14T12:00:00Z', { asrSchool: 'hanafi' }).asr;
  assert.ok(h - s >= 20, `hanafi-asr gap ${h - s} min`);
});
test('times are in chronological order', () => {
  const t = T('2026-03-21T12:00:00Z');
  const prayerKeys = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  for (const k of prayerKeys) assert.ok(k in t, `missing key ${k}`);
  const vals = prayerKeys.map(k => t[k]);
  for (let i = 1; i < vals.length; i++) assert.ok(vals[i] > vals[i - 1], `order break at ${i}`);
});
test('Jalali conversion and month table', () => {
  assert.deepEqual(toJalali(new Date('2026-03-21T12:00:00Z')), { year: 1405, month: 1, day: 1 });
  const days = jalaliMonthDays(1405, 1);
  assert.equal(days.length, 31);
  assert.equal(days[0].day, 1);
  assert.equal(days[0].date.getUTCDay(), 6); // Saturday
});
test('Persian digit formatting', () => {
  assert.equal(faNum(1405), '۱۴۰۵');
  assert.equal(latinTime(335), '05:35');
});
test('city registry is usable', () => {
  assert.ok(CITIES.length >= 25);
  assert.equal(findCity('mashhad').fa, 'مشهد');
  assert.equal(findCity('nope').id, 'tehran');
});
