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
  const countryCities = getCitiesByCountry(_country).map(x => x.id);
  if (countryCities.includes(saved)) return saved;
  const first = getCitiesByCountry(_country)[0];
  return first ? first.id : 'tehran';
})();
const state = {
  country: _country,
  city: _city,
  madhhab: savedMadhhab,
  drawerOpen: false,
  token: localStorage.getItem('noor_token') || '',
  admin: localStorage.getItem('noor_admin') || ''
};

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
function countryNameFa(id){ const c = getCountry ? getCountry(id) : (listCountries().find(x=>x.id===id)); return c?c.fa:id; }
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
    const en=(c.en||'').toLowerCase();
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
  const yf=$('#cityFlag'), yv=$('#cityValue'); if(yf) yf.textContent='📍'; if(yv) yv.textContent=cityNameFa(state.city);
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

async function detectLocation(){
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
  if(cT){ cT.onclick=()=>togglePanel('country'); }
  if(yT){ yT.onclick=()=>togglePanel('city'); }
  const cs=$('#countrySearch'); if(cs) cs.oninput=(e)=>renderCountryList(e.target.value);
  const ys=$('#citySearch'); if(ys) ys.oninput=(e)=>renderCityList(e.target.value);
  const geo=$('#geoBtn'); if(geo) geo.onclick=detectLocation;
  syncLocationUI();
  renderCountryList(''); renderCityList('');
  document.addEventListener('click',(e)=>{
    const inC = e.target.closest('#countryTrigger')||e.target.closest('#countryPanel');
    const inY = e.target.closest('#cityTrigger')||e.target.closest('#cityPanel');
    if(!inC && !inY) closePanels();
  });
  document.addEventListener('keydown',(e)=>{ if(e.key==='Escape') closePanels(); });
}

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
    <div><h3>روش محاسبه</h3><p class="tiny">MWL (فجر ۱۸°، عشاء ۱۷°) • چهار مذهب (شافعی/ حنفی/ مالکی/ حنبی) • منطقه زمانی تهران (UTC+3:30)</p></div>
  </div><div class="copy"><span>© ۱۴۰۵ نور تایمز — تمامی حقوق محفوظ است</span><span>طراحی مستقل — بدون استفاده از برند یا دارایی های دیگران</span></div></div></footer>`;
}

function validateCity() {
  const countryCities = getCitiesByCountry(state.country).map(x => x.id);
  if (!countryCities.includes(state.city)) {
    const first = getCitiesByCountry(state.country)[0];
    if (first) { state.city = first.id; localStorage.setItem('noor_city', state.city); }
  }
};

// Madhhab segment HTML
function madhhabSegment() {
  const m = getMadhhab(state.madhhab);
  const items = listMadhhabs().map(x => {
    const pressed = x.id === state.madhhab;
    return `<button type="button" data-madhhab="${x.id}" class="seg-btn${pressed ? ' seg-active' : ''}" aria-pressed="${pressed}">${x.fa}</button>`;
  }).join('');
  return `<div class="seg madhhab-seg" role="group" aria-label="مذهب">${items}</div>`;
}

// Render prayer times grid
function renderTimes(times, targetIdx) {
  const keyList = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  return keyList.map((key, i) => {
    const m = Math.round(times[key]);
    const label = KEYS[i][1];
    const faLabel = faNum ? faNum(m) : m;
    return `<div class="time-item"><span class="time-label">${faLabel}</span><span class="time-fa">${label}</span></div>`;
  }).join('');
}

// Render home page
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
  $('#todayLine').textContent = `${parts} — وقت محلí ${c.fa}`;
  $('#todayTimes').innerHTML = renderTimes(times, 0);
  $('#tomorrowTimes').innerHTML = renderTimes(tomorrowTimes, 0);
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
}

// Initialize on DOM content loaded
document.addEventListener('DOMContentLoaded', () => {
  initCountryCitySelects();
  renderHome();
});