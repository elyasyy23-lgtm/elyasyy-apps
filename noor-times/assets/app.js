// NOOR TIMES — frontend behavior. All prayer math runs locally; API only for ads/dashboards.
import { CITIES, MONTHS, WEEKDAYS, findCity, computeTimes, toJalali, jalaliMonthDays, faNum, faTime, MADHHABS, listMadhhabs, getMadhhab, listCountries, getCountry, getCitiesByCountry, CITY_DETAILS } from './prayer.js';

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
const _country = localStorage.getItem('noor_country') || 'iran';
const _city = (() => {
  const saved = localStorage.getItem('noor_city');
  const list = (typeof getCitiesByCountry==='function'?getCitiesByCountry(_country):[]).map(x=>x.id);
  if (list.includes(saved)) return saved;
  const first = (typeof getCitiesByCountry==='function'?getCitiesByCountry(_country):[])[0];
  return first ? first.id : 'tehran';
})();
const state = { country:_country, city:_city, madhhab:savedMadhhab, drawerOpen:false, token:localStorage.getItem('noor_token')||'', admin:localStorage.getItem('noor_admin')||'' };
const country = () => getCountry(state.country);
const city = () => CITY_DETAILS[state.city] ? { id: state.city, ...CITY_DETAILS[state.city] } : findCity(state.city);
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

// ---------- searchable dropdowns (country/city) ----------
const COUNTRY_META = {
  iran:{flag:'🇮🇷', en:'Iran'}, afghanistan:{flag:'🇦🇫', en:'Afghanistan'}, pakistan:{flag:'🇵🇰', en:'Pakistan'},
  iraq:{flag:'🇮🇶', en:'Iraq'}, turkey:{flag:'🇹🇷', en:'Turkey'}, saudi:{flag:'🇸🇦', en:'Saudi Arabia'},
  uae:{flag:'🇦🇪', en:'UAE'}, qatar:{flag:'🇶🇦', en:'Qatar'}, kuwait:{flag:'🇰🇼', en:'Kuwait'},
  bahrain:{flag:'🇧🇭', en:'Bahrain'}, oman:{flag:'🇴🇲', en:'Oman'}, azerbaijan:{flag:'🇦🇿', en:'Azerbaijan'},
  tajikistan:{flag:'🇹🇯', en:'Tajikistan'}, turkmenistan:{flag:'🇹🇲', en:'Turkmenistan'},
  malaysia:{flag:'🇲🇾', en:'Malaysia'}, indonesia:{flag:'🇮🇩', en:'Indonesia'}, egypt:{flag:'🇪🇬', en:'Egypt'},
  jordan:{flag:'🇯🇴', en:'Jordan'}, lebanon:{flag:'🇱🇧', en:'Lebanon'}, syria:{flag:'🇸🇾', en:'Syria'},
  germany:{flag:'🇩🇪', en:'Germany'}, uk:{flag:'🇬🇧', en:'United Kingdom'}, usa:{flag:'🇺🇸', en:'United States'},
  canada:{flag:'🇨🇦', en:'Canada'}, france:{flag:'🇫🇷', en:'France'}
};
function countryMeta(id){ return COUNTRY_META[id] || {flag:'🌍', en:id}; }
function countryNameFa(id){ const c = (typeof getCountry==='function'?getCountry(id):null) || (listCountries().find(x=>x.id===id)); return c?c.fa:id; }
function cityNameFa(id){ const d=CITY_DETAILS && CITY_DETAILS[id]; return d?d.fa:id; }
function closePanels(except){
  ['country','city'].forEach(k=>{ if(k===except) return; const p=$('#'+k+'Panel'), t=$('#'+k+'Trigger'); if(p){p.classList.remove('open');} if(t){t.setAttribute('aria-expanded','false');} });
}
function openPanel(kind){
  closePanels(kind);
  const p=$('#'+kind+'Panel'), t=$('#'+kind+'Trigger'), s=$('#'+kind+'Search');
  if(!p||!t) return; p.classList.add('open'); t.setAttribute('aria-expanded','true');
  if(s){ s.value=''; setTimeout(()=>s.focus(), 60); }
  kind==='country'?renderCountryList(''):renderCityList('');
}
function togglePanel(kind){ const p=$('#'+kind+'Panel'); if(p && p.classList.contains('open')) closePanels(); else openPanel(kind); }
function renderCountryList(q){
  const list=$('#countryList'); if(!list) return;
  const ql=(q||'').trim().toLowerCase();
  const items=listCountries().filter(c=>{
    const meta=countryMeta(c.id); const en=(meta.en||'').toLowerCase();
    return !ql || c.fa.includes(q) || en.includes(ql) || c.id.includes(ql);
  });
  list.innerHTML = items.length ? items.map(c=>{
    const meta=countryMeta(c.id); const sel=c.id===state.country;
    return `<button type="button" class="dd-option${sel?' selected':''}" role="option" aria-selected="${sel}" data-country="${c.id}">
      <span class="dd-opt-flag">${meta.flag}</span>
      <span class="dd-opt-name">${c.fa}</span>
      <span class="dd-opt-en">${meta.en||''}</span>
      ${sel?'<span class="dd-opt-check">✓</span>':''}
    </button>`;
  }).join('') : `<div class="dd-empty">کشوری یافت نشد</div>`;
  list.querySelectorAll('[data-country]').forEach(btn=>btn.onclick=()=>selectCountry(btn.dataset.country));
}
function renderCityList(q){
  const list=$('#cityList'); if(!list) return;
  const ql=(q||'').trim().toLowerCase();
  const items=getCitiesByCountry(state.country).filter(c=>{
    const en=((c.en)||'').toLowerCase();
    return !ql || c.fa.includes(q) || en.includes(ql) || c.id.includes(ql);
  });
  list.innerHTML = items.length ? items.map(c=>{
    const sel=c.id===state.city;
    return `<button type="button" class="dd-option${sel?' selected':''}" role="option" aria-selected="${sel}" data-city="${c.id}">
      <span class="dd-opt-flag">📍</span>
      <span class="dd-opt-name">${c.fa}</span>
      <span class="dd-opt-en">${c.en||''}</span>
      ${sel?'<span class="dd-opt-check">✓</span>':''}
    </button>`;
  }).join('') : `<div class="dd-empty">شهری یافت نشد</div>`;
  list.querySelectorAll('[data-city]').forEach(btn=>btn.onclick=()=>selectCity(btn.dataset.city));
}
function syncLocationUI(){
  const cMeta=countryMeta(state.country);
  const cf=$('#countryFlag'), cv=$('#countryValue'); if(cf) cf.textContent=cMeta.flag; if(cv) cv.textContent=countryNameFa(state.country);
  const yv=$('#cityValue'); if(yv) yv.textContent=cityNameFa(state.city);
}
function selectCountry(newCountry){
  if(!newCountry) return;
  state.country=newCountry; localStorage.setItem('noor_country', state.country);
  const first=getCitiesByCountry(state.country)[0];
  state.city = first ? first.id : state.city;
  localStorage.setItem('noor_city', state.city);
  syncLocationUI(); closePanels();
  if(typeof renderHome==='function') renderHome();
}
function selectCity(newCity){
  if(!newCity) return;
  state.city=newCity; localStorage.setItem('noor_city', state.city);
  syncLocationUI(); closePanels();
  if(typeof renderHome==='function') renderHome();
}
function nearestCity(lat,lon){
  let best=null, bestD=Infinity;
  Object.keys(CITY_DETAILS||{}).forEach(id=>{
    const c=CITY_DETAILS[id]; if(typeof c.lat!=='number') return;
    const d=Math.hypot(c.lat-lat, c.lon-lon);
    if(d<bestD){bestD=d; best={id, ...c};}
  });
  return best;
}
function detectLocation(){
  const btn=$('#geoBtn'), st=$('#geoStatus');
  if(!navigator.geolocation){ if(st){st.textContent='مکان‌یابی در این مرورگر پشتیبانی نمی‌شود.'; st.className='tiny geo-status err';} return; }
  if(btn) btn.disabled=true; if(st){st.textContent='در حال دریافت موقعیت...'; st.className='tiny geo-status';}
  let done=false;
  const timer=setTimeout(()=>{ if(done) return; done=true; if(btn) btn.disabled=false; if(st){st.textContent='زمان دریافت موقعیت تمام شد. دوباره تلاش کنید.'; st.className='tiny geo-status err';} },11000);
  navigator.geolocation.getCurrentPosition(pos=>{
    if(done) return; done=true; clearTimeout(timer);
    const {latitude, longitude}=pos.coords;
    const best=nearestCity(latitude, longitude);
    if(best){
      state.country=best.country; state.city=best.id;
      localStorage.setItem('noor_country', state.country); localStorage.setItem('noor_city', state.city);
      syncLocationUI(); renderCountryList(''); renderCityList('');
      if(typeof renderHome==='function') renderHome();
      if(st){st.textContent=`موقعیت تنظیم شد: ${best.fa} (${countryNameFa(best.country)})`; st.className='tiny geo-status ok';}
    } else {
      if(st){st.textContent='شهری نزدیک موقعیت شما یافت نشد.'; st.className='tiny geo-status err';}
    }
    if(btn) btn.disabled=false;
  }, err=>{
    if(done) return; done=true; clearTimeout(timer);
    const msg = err && err.code===1 ? 'دسترسی به موقعیت رد شد. از تنظیمات مرورگر اجازه بدهید.'
      : err && err.code===2 ? 'موقعیت در دسترس نیست.'
      : err && err.code===3 ? 'زمان دریافت موقعیت تمام شد.'
      : 'خطا در دریافت موقعیت.';
    if(st){st.textContent=msg; st.className='tiny geo-status err';}
    if(btn) btn.disabled=false;
  }, {enableHighAccuracy:false, timeout:10000, maximumAge:300000});
}
function initCountryCitySelects() {
  const cT=$('#countryTrigger'), yT=$('#cityTrigger');
  if(cT){ cT.onclick=(e)=>{e.preventDefault(); e.stopPropagation(); togglePanel('country');}; }
  if(yT){ yT.onclick=(e)=>{e.preventDefault(); e.stopPropagation(); togglePanel('city');}; }
  const cs=$('#countrySearch'); if(cs) cs.oninput=(e)=>renderCountryList(e.target.value);
  const ys=$('#citySearch'); if(ys) ys.oninput=(e)=>renderCityList(e.target.value);
  const geo=$('#geoBtn'); if(geo) geo.onclick=(e)=>{e.preventDefault(); detectLocation();};
  syncLocationUI(); renderCountryList(''); renderCityList('');
  document.addEventListener('click',(e)=>{
    const inC = e.target.closest('#countryTrigger')||e.target.closest('#countryPanel');
    const inY = e.target.closest('#cityTrigger')||e.target.closest('#cityPanel');
    if(!inC && !inY) closePanels();
  });
  document.addEventListener('keydown',(e)=>{ if(e.key==='Escape') closePanels(); });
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
  const now = new Date();
  el.textContent = faNum(new Intl.DateTimeFormat('fa-IR', { timeZone: 'Asia/Tehran', hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(now));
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
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tehran', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).formatToParts(now);
  const g = (type) => Number(parts.find(p => p.type === type).value);
  const nowMin = g('hour') * 60 + g('minute');
  const nowSec = g('second');
  const next = nextKey(times, nowMin, PRAYER_KEYS);
  const idx = PRAYER_KEYS.findIndex(([k]) => k === next);
  const targetMin = Math.round(times[next]);
  let leftSec = Math.round((targetMin - nowMin) * 60 - nowSec); // integer seconds only
  if (leftSec < 0) leftSec += 86400;
  const hh = String(Math.floor(leftSec / 3600)).padStart(2, '0');
  const mm = String(Math.floor((leftSec % 3600) / 60)).padStart(2, '0');
  const ss = String(leftSec % 60).padStart(2, '0');
  const nextLabel = PRAYER_KEYS[idx][1] || 'اذان صبح';
  el.innerHTML = `<span class="muted">تا ${nextLabel}</span><strong dir="ltr">${faNum(hh)}:${faNum(mm)}:${faNum(ss)}</strong>`;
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
  const now = new Date();
  homeTimes = computeTimes(c.lat, c.lon, now, { madhhab: state.madhhab });
  const times = homeTimes;
  const tomorrow = new Date(now.getTime() + 86400000);
  const tomorrowTimes = computeTimes(c.lat, c.lon, tomorrow, { madhhab: state.madhhab });
  const j = toJalali(now);
  const parts = new Intl.DateTimeFormat('fa-IR', { timeZone: 'Asia/Tehran', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(now);
  const m = getMadhhab(state.madhhab);
  $('#pageTitle').textContent = `اوقات شرعی اهل سنت ${c.fa}`;
  $('#todayLine').textContent = `${parts} — وقت محلی ${c.fa}`;
  $('#todayTimes').innerHTML = renderTimes(times, 0);
  $('#tomorrowTimes').innerHTML = renderTimes(tomorrowTimes, 0);
  if ($('#countryTrigger')) { initCountryCitySelects(); }
  // Madhhab segment
  const seg = $('#madhhabSegment');
  if (seg) seg.innerHTML = madhhabSegment();
  $$('.seg-btn', seg).forEach(b => {
    b.onclick = () => {
      state.madhhab = b.dataset.madhhab;
      localStorage.setItem('noor_madhhab', state.madhhab);
      renderHome();
    };
  });
  // Fiqh basis note
  const basisEl = $('#fiqhBasis');
  if (basisEl) basisEl.innerHTML = `<p class="tiny muted" style="margin-top:10px"><b>بنیاد فقهی (${m.fa}):</b> ${m.basis}</p>`;
  loadAd('header', $('#adHeader'));
  loadAd('inline', $('#adInline'));
  loadAd('inline2', $('#adInline2'));
  clockTick(); countdown(times);
}
function renderCalendar() {
  validateCity();
  const c = city();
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
  if (page === 'home') { setInterval(clockTick, 1000); renderHome(); setInterval(() => renderHome(), 60000); setInterval(() => { if (homeTimes) countdown(homeTimes); }, 1000); }
  else if (page === 'calendar') renderCalendar();
  else if (page === 'ads') renderAds();
  else if (page === 'admin') renderAdmin();
}
init();
