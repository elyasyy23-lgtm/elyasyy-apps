// NOOR TIMES — frontend behavior. All prayer math runs locally; API only for ads/dashboards.
import { CITIES, MONTHS, WEEKDAYS, findCity, computeTimes, toJalali, jalaliMonthDays, faNum, faTime, MADHHABS, listMadhhabs, getMadhhab, listCountries, getCountry, getCitiesByCountry, CITY_DETAILS, getCityTz, localMinutesNow } from './prayer.js?v=7';

const API = (window.NOOR_API || '').replace(/\/$/, '');
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const page = document.body.dataset.page || 'home';
// Migration: read new key, fall back to old 'noor_asr' for backward compatibility.
const savedMadhhab = localStorage.getItem('noor_madhhab') || localStorage.getItem('noor_asr') || 'shafii';
if (!localStorage.getItem('noor_madhhab') && localStorage.getItem('noor_asr')) {
  localStorage.setItem('noor_madhhab', savedMadhhab);
  localStorage.removeItem('noor_asr');
}
const state = {
  country: localStorage.getItem('noor_country') || 'iran',
  city: localStorage.getItem('noor_city') || 'tehran',
  madhhab: savedMadhhab,
  drawerOpen: false,
  token: localStorage.getItem('noor_token') || '',
  admin: localStorage.getItem('noor_admin') || ''
};
const country = () => getCountry(state.country);
const city = () => CITY_DETAILS[state.city] ? { id: state.city, ...CITY_DETAILS[state.city] } : findCity(state.city);
const cityTz = () => getCityTz(city());
const validateCity = () => {
  const countryCities = getCitiesByCountry(state.country).map(x => x.id);
  if (!countryCities.includes(state.city)) {
    const first = getCitiesByCountry(state.country)[0];
    if (first) { state.city = first.id; localStorage.setItem('noor_city', state.city); }
  }
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Display keys (includes sunrise for the time grid).
const KEYS = [['fajr', 'اذان صبح'], ['sunrise', 'طلوع آفتاب'], ['dhuhr', 'اذان ظهر'], ['asr', 'اذان عصر'], ['maghrib', 'اذان مغرب'], ['isha', 'اذان عشاء']];
// Prayer keys for countdown (skips sunrise — not a salah with adhan).
const PRAYER_KEYS = [['fajr', 'اذان صبح'], ['dhuhr', 'اذان ظهر'], ['asr', 'اذان عصر'], ['maghrib', 'اذان مغرب'], ['isha', 'اذان عشاء']];

function shell() {
  const nav = [
    ['', 'اوقات شرعی', 'home'], ['calendar.html', 'تقویم ماهانه', 'calendar'],
    ['ads.html', 'تبلیغات', 'ads'], ['admin.html', 'مدیریت', 'admin']
  ];
  const active = { home: 'home', calendar: 'calendar', ads: 'ads', admin: 'admin' }[page];
  $('#head').innerHTML = `<a class="skip" href="#main">پرش به محتوا</a>
  <header class="site-head"><div class="head-in">
    <a class="brand" href="index.html" aria-label="نور تایمز — صفحه اصلی">
      <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="none" stroke="#f0d493" stroke-width="2"/><path d="M30 11a15 15 0 1 0 7 25 17 17 0 1 1-7-25z" fill="#f0d493"/><circle cx="33" cy="16" r="2.2" fill="#f0d493"/></svg>
      <span>نور تایمز<small>NOOR TIMES</small></span></a>
    <nav class="main-nav" aria-label="ناوبری اصلی">${nav.map(([href, label, id]) => `<a href="${href}"${id === active ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
    <a class="head-cta" href="ads.html#buy">تبلیغ کنید</a>
  </div></header>`;
  $('#foot').innerHTML = `<footer class="site-foot"><div class="wrap"><div class="foot-grid">
    <div><h3>نور تایمز</h3><p class="tiny">اوقات شرعی اهل سنت با دقت بالا، تقویم ماهانه و سامانه شفاف تبلیغات — طراحی شده برای ایران.</p></div>
    <div><h3>پیوندها</h3><a href="index.html">اوقات امروز</a><a href="calendar.html">تقویم ماهانه</a><a href="ads.html">تبلیغات</a><a href="admin.html">پنل مدیریت</a></div>
    <div><h3>روش محاسبه</h3><p class="tiny">MWL (فجر ۱۸°، عشاء ۱۷°) • چهار مذهب (شافعی/حنفی/مالکی/حنبی) • منطقه زمانی تهران (UTC+3:30)</p></div>
  </div><div class="copy"><span>© ۱۴۰۵ نور تایمز — تمامی حقوق محفوظ است</span><span>طراحی مستقل — بدون استفاده از برند یا دارایی های دیگران</span></div></div></footer>`;
}

function cityPicker(target, onPick) {
  const c = city();
  const co = country();
  const title = $('#cityPickerTitle');
  const meta = $('#cityPickerMeta');
  if (title) title.textContent = c.fa;
  if (meta) meta.textContent = co.fa;
  const countryCities = getCitiesByCountry(state.country);
  target.innerHTML = `<p class="tiny muted" style="margin:0 0 10px;color:var(--muted)">کشور خود را انتخاب کنید:</p>
    <div class="country-list" id="countryList">${listCountries().map(x => `<a href="#" data-id="${x.id}" class="${x.id === state.country ? 'active' : ''}">${x.fa}</a>`).join('')}</div>
    <p class="tiny muted" style="margin:12px 0 8px;color:var(--muted)">شهر خود را انتخاب کنید:</p>
    <input class="city-search" id="citySearch" type="search" placeholder="جستجوی شهر..." aria-label="جستجوی شهر">
    <div class="city-list" id="cityList">${countryCities.map(x => `<a href="#" data-id="${x.id}" class="${x.id === state.city ? 'active' : ''}">${x.fa}</a>`).join('')}</div>
    <div class="selected-line">کشور فعلی: <b>${co.fa}</b> <span class="tiny muted" style="color:var(--muted)">— شهر فعلی: <b>${c.fa}</b></span></div>`;
  const countryFilter = () => {
    const q = $('#countrySearch').value.trim();
    $$('#countryList a', target).forEach(a => {
      const item = getCountry(a.dataset.id);
      a.hidden = q && !(item.fa.includes(q));
    });
  };
  $$('#countryList a', target).forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    state.country = a.dataset.id; localStorage.setItem('noor_country', state.country);
    // Reset city to first city of new country
    const firstCity = getCitiesByCountry(state.country)[0];
    if (firstCity) { state.city = firstCity.id; localStorage.setItem('noor_city', state.city); }
    cityPicker(target, onPick);
    onPick();
  }));
  const filter = () => {
    const q = $('#citySearch').value.trim();
    $$('#cityList a', target).forEach(a => {
      const item = getCitiesByCountry(state.country).find(x => x.id === a.dataset.id);
      a.hidden = q && !(item.fa.includes(q));
    });
  };
  $('#citySearch', target).addEventListener('input', filter);
  $$('#cityList a', target).forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    state.city = a.dataset.id; localStorage.setItem('noor_city', state.city);
    const details = target.closest('details');
    if (details) details.open = false;
    onPick();
  }));
  const geoBtn = $('#geoBtn');
  if (geoBtn) {
    geoBtn.onclick = () => {
      if (!navigator.geolocation) {
        geoBtn.textContent = 'مکان‌یابی پشتیبانی نمی‌شود';
        setTimeout(() => geoBtn.textContent = 'مکان‌یابی خودکار', 2000);
        return;
      }
      geoBtn.textContent = 'در حال مکان‌یابی…';
      navigator.geolocation.getCurrentPosition(pos => {
        const { latitude, longitude } = pos.coords;
        let nearest = null, minDist = Infinity;
        Object.entries(CITY_DETAILS).forEach(([id, cityData]) => {
          const d = Math.hypot(latitude - cityData.lat, longitude - cityData.lon);
          if (d < minDist) { minDist = d; nearest = id; }
        });
        if (nearest) {
          const countryId = Object.keys(CITY_BY_COUNTRY).find(cid => CITY_BY_COUNTRY[cid].includes(nearest));
          state.country = countryId || 'iran';
          state.city = nearest;
          localStorage.setItem('noor_country', state.country);
          localStorage.setItem('noor_city', state.city);
          const details = target.closest('details');
          if (details) details.open = false;
          onPick();
        }
        geoBtn.textContent = 'مکان‌یابی خودکار';
      }, err => {
        let msg = 'خطا در مکان‌یابی';
        switch (err.code) {
          case err.PERMISSION_DENIED: msg = 'دسترسی به مکان‌یابی رد شد'; break;
          case err.POSITION_UNAVAILABLE: msg = 'مکان‌یابی در دسترس نیست'; break;
          case err.TIMEOUT: msg = 'مهلت مکان‌یابی تمام شد'; break;
        }
        geoBtn.textContent = msg;
        setTimeout(() => geoBtn.textContent = 'مکان‌یابی خودکار', 2500);
      }, { timeout: 10000, enableHighAccuracy: true, maximumAge: 0 });
      // Fallback if browser never calls success/error
      setTimeout(() => {
        if (geoBtn.textContent === 'در حال مکان‌یابی…') {
          geoBtn.textContent = 'خطا در اتصال به مکان‌یابی';
          setTimeout(() => geoBtn.textContent = 'مکان‌یابی خودکار', 2500);
        }
      }, 11000);
    };
  }
}

function nextKey(times, nowMin, keyList = PRAYER_KEYS) {
  for (let i = 0; i < keyList.length; i++) {
    const m = Math.round(times[keyList[i][0]]);
    if (m > nowMin) return keyList[i][0];
  }
  return keyList[0][0]; // wrap to first prayer next day
}
function renderTimes(times, nowMin, keyList = KEYS) {
  const next = nextKey(times, nowMin, keyList);
  return keyList.map(([k, label]) => `<article class="time-card ${k === next ? 'next' : ''}">
    <div class="time-label">${label}${k === next ? '<span class="badge">بعدی</span>' : ''}</div>
    <div class="time-value">${faTime(times[k])}</div></article>`).join('');
}

async function loadAd(slot, el) {
  el.innerHTML = '<span>جایگاه تبلیغاتی — نور تایمز</span>';
  if (!API) return;
  try {
    const r = await fetch(`${API}/v1/ad/${encodeURIComponent(slot)}?city=${encodeURIComponent(state.city)}`);
    if (!r.ok) return;
    const ad = await r.json();
    if (!ad.image) return;
    el.innerHTML = `<a href="${esc(ad.url)}" target="_blank" rel="noopener sponsored" data-ad="${esc(ad.id)}"><img src="${esc(ad.image)}" alt="${esc(ad.title)}" loading="lazy"></a>`;
    fetch(`${API}/v1/events`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: ad.id, type: 'impression' }), keepalive: true }).catch(() => {});
    $('a[data-ad]', el)?.addEventListener('click', () => fetch(`${API}/v1/events`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: ad.id, type: 'click' }), keepalive: true }).catch(() => {}));
  } catch (_) { /* house ad stays */ }
}

function clockTick() {
  const el = $('#liveClock'); if (!el) return;
  const tz = cityTz();
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:false }).formatToParts(new Date());
  const g = t => parts.find(p=>p.type===t)?.value || '00';
  el.textContent = `${faNum(g('hour'))}:${faNum(g('minute'))}:${faNum(g('second'))}`;
}
// Drawer menu (RTL — slides from right, dark overlay, closes on overlay click or swipe)
window.toggleDrawer = () => {
  state.drawerOpen = !state.drawerOpen;
  const el = $('#drawer'); const ov = $('#drawerOverlay'); const btn = $('.drawer-toggle');
  if (state.drawerOpen) { el.classList.add('open'); ov.classList.add('open'); btn.setAttribute('aria-expanded','true'); document.body.style.overflow='hidden'; }
  else { el.classList.remove('open'); ov.classList.remove('open'); btn.setAttribute('aria-expanded','false'); document.body.style.overflow=''; }
};
window.closeDrawer = () => { if (state.drawerOpen) window.toggleDrawer(); };
// swipe close on drawer: track touch, close if dragged right-to-left (toward right edge in RTL means closing from right)
let touchStartX = 0;
$('#drawer')?.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, {passive:true});
$('#drawer')?.addEventListener('touchend', e => {
  if (!state.drawerOpen) return;
  const dx = e.changedTouches[0].clientX - touchStartX;
  if (dx > 60) window.closeDrawer();
}, {passive:true});
let homeTimes = null; // cached today's prayer times (minutes-from-midnight, fractional)
function countdown(times) {
  const el = $('#countdown'); if (!el) return;
  const now = new Date();
  const local = localMinutesNow(now, cityTz());
  const nowMin = local.total;
  const labels = Object.fromEntries(PRAYER_KEYS);
  let next = nextKey(times, nowMin, PRAYER_KEYS);
  let diff = times[next] - nowMin;
  let label = labels[next];
  if (diff < 0) {
    const tomorrow = new Date(now.getTime() + 86400000);
    const t2 = computeTimes(city().lat, city().lon, tomorrow, { madhhab: state.madhhab, timeZone: cityTz() });
    diff = (1440 - nowMin) + t2.fajr;
    label = 'اذان صبح فردا';
  }
  const totalSec = Math.max(0, Math.round(diff * 60));
  const hh = String(Math.floor(totalSec / 3600)).padStart(2, '0');
  const mm = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const ss = String(totalSec % 60).padStart(2, '0');
  el.textContent = `مانده تا ${label}: ${faNum(hh)}:${faNum(mm)}:${faNum(ss)}`;
}

function madhhabSegment() {
  const m = getMadhhab(state.madhhab);
  const items = listMadhhabs().map(x => {
    const pressed = x.id === state.madhhab;
    return `<button type="button" data-madhhab="${x.id}" class="seg-btn${pressed ? ' seg-active' : ''}" aria-pressed="${pressed}">${x.fa}</button>`;
  }).join('');
  return `<div class="seg madhhab-seg" role="group" aria-label="مذهب">${items}</div>`;
}

function renderHome() {
  validateCity();
  const c = city();
  const tz = getCityTz(c);
  const now = new Date();
  homeTimes = computeTimes(c.lat, c.lon, now, { madhhab: state.madhhab, timeZone: tz });
  const times = homeTimes;
  const tomorrow = new Date(now.getTime() + 86400000);
  const tomorrowTimes = computeTimes(c.lat, c.lon, tomorrow, { madhhab: state.madhhab, timeZone: tz });
  const m = getMadhhab(state.madhhab);
  const local = localMinutesNow(now, tz);
  const nowMin = local.total;
  const dateLine = new Intl.DateTimeFormat('fa-IR', { timeZone: tz, weekday:'long', day:'numeric', month:'long', year:'numeric' }).format(now);
  const pt = $('#pageTitle');
  const pc = $('#pageCity');
  if (pt && pc) { pt.childNodes[0].textContent = 'اوقات شرعی اهل سنت '; pc.textContent = c.fa; }
  else if (pt) { pt.textContent = `اوقات شرعی اهل سنت ${c.fa}`; }
  const cityLabel = $('#localCityLabel'); if (cityLabel) cityLabel.textContent = `ساعت محلی ${c.fa}`;
  const todayLine = $('#todayLine'); if (todayLine) todayLine.textContent = `${dateLine} — وقت محلی ${c.fa}`;
  const tt = $('#todayTimes'); if (tt) tt.innerHTML = renderTimes(times, nowMin);
  const tm = $('#tomorrowTimes'); if (tm) tm.innerHTML = renderTimes(tomorrowTimes, 0, KEYS, { forceNext: 'fajr' });
  syncLocationUI(); renderCountryList($('#countrySearch') ? $('#countrySearch').value : ''); renderCityList($('#citySearch') ? $('#citySearch').value : '');
  const seg = $('#madhhabSegment');
  if (seg) seg.innerHTML = madhhabSegment();
  $$('.seg-btn', seg).forEach(b => {
    b.onclick = () => {
      state.madhhab = b.dataset.madhhab;
      localStorage.setItem('noor_madhhab', state.madhhab);
      renderHome();
    };
  });
  const basisEl = $('#fiqhBasis');
  if (basisEl) basisEl.innerHTML = `<p class="tiny muted" style="margin-top:10px"><b>بنیاد فقهی (${m.fa}):</b> ${m.basis}</p>`;
  clockTick(); countdown(times);
}
function renderCalendar() {
  validateCity();
  const c = city();
  const tz = getCityTz(c);
  const q = new URLSearchParams(location.search);
  const todayJ = toJalali(new Date());
  const y = Number(q.get('y')) || todayJ.year;
  const mth = Math.min(12, Math.max(1, Number(q.get('m')) || todayJ.month));
  const madhhab = q.get('madhhab') || state.madhhab;
  if (madhhab !== state.madhhab) { state.madhhab = madhhab; localStorage.setItem('noor_madhhab', madhhab); }
  $('#calTitle').textContent = `اوقات شرعی اهل سنت ${c.fa} — ${MONTHS[mth - 1]} ${faNum(y)}`;
  const m = getMadhhab(state.madhhab);
  $('#monthNav').innerHTML = MONTHS.map((name, i) => `<a href="?city=${c.id}&y=${y}&m=${i + 1}&madhhab=${madhhab}" class="${i + 1 === mth ? 'active' : ''}">${name}</a>`).join('');
  cityPicker($('#cityPanel'), renderCalendar);
  const seg = $('#madhhabSegment');
  if (seg) {
    seg.innerHTML = madhhabSegment();
    $$('.seg-btn', seg).forEach(b => {
      b.onclick = () => {
        state.madhhab = b.dataset.madhhab;
        localStorage.setItem('noor_madhhab', state.madhhab);
        renderCalendar();
      };
    });
  }
  const basisEl = $('#fiqhBasis');
  if (basisEl) basisEl.innerHTML = `<p class="tiny muted" style="margin-top:10px"><b>بنیاد فقهی (${m.fa}):</b> ${m.basis}</p>`;
  const days = jalaliMonthDays(y, mth);
  const rows = days.map(day => {
    const t = computeTimes(c.lat, c.lon, day.date, { madhhab: state.madhhab });
    const wd = WEEKDAYS[day.date.getUTCDay()];
    return `<tr><td class="day ${wd === 'جمعه' ? 'friday' : ''}">${faNum(day.day)} <span class="tiny muted">${wd}</span></td>
      ${KEYS.map(([k]) => `<td>${faTime(t[k])}</td>`).join('')}</tr>`;
  }).join('');
  $('#calTable').innerHTML = `<div class="table-wrap"><table><thead><tr><th>تاریخ روز</th>${KEYS.map(([, l]) => `<th>${l}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
  $('#calCity').innerHTML = `<a class="btn ghost" href="index.html?madhhab=${state.madhhab}">بازگشت به اوقات امروز (${c.fa})</a>`;
  loadAd('header', $('#adHeader'));
}

async function api(path, opts = {}) {
  const headers = { 'content-type': 'application/json', ...(opts.headers || {}) };
  if (opts.auth !== false && state.token) headers.authorization = 'Bearer ' + state.token;
  const r = await fetch(API + path, { ...opts, headers });
  let body = {}; try { body = await r.json(); } catch (_) {}
  if (!r.ok) throw new Error(body.error || `HTTP ${r.status}`);
  return body;
}
function showError(el, err) { el.innerHTML = `<div class="notice err">${esc(err.message || err)}</div>`; }

async function renderAds() {
  loadAd('header', $('#adHeader'));
  if (!API) { $('#adsAuth').innerHTML = '<div class="notice">سامانه تبلیغاتی در حال راه اندازی است.</div>'; return; }
  if (!state.token) {
    $('#adsAuth').innerHTML = `<div class="card"><h3>ورود تبلیغ دهنده</h3>
      <form id="loginForm"><label class="field"><span>نام کاربری</span><input name="username" required autocomplete="username"></label>
      <label class="field"><span>رمز عبور</span><input name="passphrase" type="password" required autocomplete="current-password"></label>
      <button class="btn gold" type="submit">ورود</button></form>
      <p class="tiny muted">تبلیغ دهنده جدید؟ <a href="#" id="showReg">ثبت نام کنید</a></p></div>`;
    $('#showReg').onclick = e => { e.preventDefault(); renderRegister(); };
    $('#loginForm').onsubmit = async e => {
      e.preventDefault(); const f = new FormData(e.target);
      try {
        const r = await api('/v1/advertisers/login', { method: 'POST', auth: false, body: JSON.stringify({ username: f.get('username'), passphrase: f.get('passphrase') }) });
        state.token = r.token; localStorage.setItem('noor_token', r.token); renderAds();
      } catch (err) { showError($('#adsError'), err); }
    };
    return;
  }
  try {
    const data = await api('/v1/campaigns');
    $('#adsAuth').innerHTML = `<div class="card"><div class="list-row"><h3>کمپین های من</h3><button class="btn ghost" id="logout">خروج</button></div>
      <form id="campForm" class="form-grid">
        <label class="field"><span>عنوان</span><input name="title" required></label>
        <label class="field"><span>جایگاه</span><select name="slot"><option value="header">هدر (۳۰۰×۱۰۰)</option><option value="inline">داخل صفحه</option></select></label>
        <label class="field"><span>لینک (https)</span><input name="url" type="url" required placeholder="https://..."></label>
        <label class="field"><span>تصویر بنر (URL)</span><input name="image" type="url" required placeholder="https://..."></label>
        <button class="btn gold" type="submit">ارسال کمپین</button></form>
      <div id="campList">${data.campaigns.map(c => `<div class="list-row"><div><b>${esc(c.title)}</b><div class="tiny muted">${esc(c.slot)} — ${esc(c.status)}</div></div>
        <span class="status ${esc(c.status)}">${c.status === 'approved' ? 'تایید شده' : c.status === 'pending' ? 'در انتظار تایید' : 'رد شده'}</span>
        <button class="btn ghost" data-stats="${esc(c.id)}">آمار</button></div>`).join('') || '<div class="empty">کمپینی ثبت نکرده اید.</div>'}</div>
      <div id="campStats"></div></div>`;
    $('#logout').onclick = () => { state.token = ''; localStorage.removeItem('noor_token'); renderAds(); };
    $$('[data-stats]').forEach(b => b.onclick = async () => {
      try {
        const s = await api('/v1/stats/' + encodeURIComponent(b.dataset.stats));
        $('#campStats').innerHTML = `<div class="stat-grid"><div class="stat"><span class="tiny">نمایش</span><b>${faNum(s.impressions)}</b></div><div class="stat"><span class="tiny">کلیک</span><b>${faNum(s.clicks)}</b></div><div class="stat"><span class="tiny">CTR</span><b>${s.ctr}%</b></div><div class="stat"><span class="tiny">وضعیت</span><b style="font-size:1rem">${esc(s.status)}</b></div></div>`;
      } catch (err) { showError($('#campStats'), err); }
    });
    $('#campForm').onsubmit = async e => {
      e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
      try { await api('/v1/campaigns', { method: 'POST', body: JSON.stringify(f) }); renderAds(); }
      catch (err) { showError($('#adsError'), err); }
    };
  } catch (err) { showError($('#adsAuth'), err); }
}
function renderRegister() {
  $('#adsAuth').innerHTML = `<div class="card"><h3>ثبت نام تبلیغ دهنده</h3>
    <form id="regForm"><label class="field"><span>نام کاربری (انگلیسی)</span><input name="username" pattern="[a-zA-Z0-9_]+" required></label>
    <label class="field"><span>رمز عبور</span><input name="passphrase" type="password" minlength="8" required></label>
    <button class="btn gold" type="submit">ثبت نام</button></form></div>`;
  $('#regForm').onsubmit = async e => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
    try { await api('/v1/advertisers/register', { method: 'POST', auth: false, body: JSON.stringify(f) }); renderAds(); }
    catch (err) { showError($('#adsError'), err); }
  };
}

async function renderAdmin() {
  if (!API) { $('#adminPanel').innerHTML = '<div class="notice">پنل مدیریت در حال راه اندازی است.</div>'; return; }
  if (!state.admin) {
    $('#adminPanel').innerHTML = `<div class="card"><h3>ورود مدیر</h3><form id="adminLogin">
      <label class="field"><span>کلید مدیریت</span><input name="token" type="password" required></label>
      <button class="btn gold" type="submit">ورود</button></form></div>`;
    $('#adminLogin').onsubmit = e => {
      e.preventDefault(); const v = new FormData(e.target).get('token');
      state.admin = v; localStorage.setItem('noor_admin', v); renderAdmin();
    };
    return;
  }
  try {
    const data = await api('/v1/admin/overview', { headers: { authorization: 'Bearer ' + state.admin } });
    $('#adminPanel').innerHTML = `<div class="stat-grid"><div class="stat"><span class="tiny">کمپین ها</span><b>${faNum(data.campaigns)}</b></div><div class="stat"><span class="tiny">نمایش</span><b>${faNum(data.impressions)}</b></div><div class="stat"><span class="tiny">کلیک</span><b>${faNum(data.clicks)}</b></div><div class="stat"><span class="tiny">فعال</span><b>${faNum(data.approved)}</b></div></div>
      <div style="margin-top:18px">${data.list.map(c => `<div class="list-row"><div><b>${esc(c.title)}</b><div class="tiny muted">${esc(c.owner)} — ${esc(c.slot)}</div></div>
      <span class="status ${esc(c.status)}">${esc(c.status)}</span>
      <button class="btn gold" data-set="approved" data-id="${esc(c.id)}">تایید</button><button class="btn ghost" data-set="rejected" data-id="${esc(c.id)}">رد</button></div>`).join('') || '<div class="empty">کمپینی ثبت نشده است.</div>'}</div>`;
    $$('[data-set]').forEach(b => b.onclick = async () => {
      try {
        await api('/v1/admin/campaigns/' + encodeURIComponent(b.dataset.id), { method: 'PATCH', headers: { authorization: 'Bearer ' + state.admin }, body: JSON.stringify({ status: b.dataset.set }) });
        renderAdmin();
      } catch (err) { showError($('#adminPanel'), err); }
    });
  } catch (err) { state.admin = ''; localStorage.removeItem('noor_admin'); showError($('#adminPanel'), err); }
}

function init() {
  shell();
  if (page === 'home') {
    initCountryCitySelects();
    renderHome();
    loadAd('header', $('#adHeader'));
    loadAd('inline', $('#adInline'));
    setInterval(() => { clockTick(); if (homeTimes) countdown(homeTimes); }, 1000);
    setInterval(() => { if (homeTimes) renderHome(); }, 60000);
  } else if (page === 'calendar') {
    initCountryCitySelects();
    renderCalendar();
    loadAd('header', $('#adHeader'));
  } else if (page === 'ads') {
    renderAds();
  } else if (page === 'admin') {
    renderAdmin();
  }
}
init();
