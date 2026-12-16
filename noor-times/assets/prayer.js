// NOOR TIMES — Sunni prayer-time engine and calendar helpers (no dependencies).
// All times are Asia/Tehran local minutes; angles in degrees.
// Per-madhhab calculation engine: Shafi'i / Hanafi / Maliki / Hanbali.

export const CITIES = [
  { id: 'tehran', fa: 'تهران', lat: 35.6892, lon: 51.3890, province: 'تهران' },
  { id: 'mashhad', fa: 'مشهد', lat: 36.2972, lon: 59.6067, province: 'خراسان رضوی' },
  { id: 'isfahan', fa: 'اصفهان', lat: 32.6572, lon: 51.6771, province: 'اصفهان' },
  { id: 'karaj', fa: 'کرج', lat: 35.8320, lon: 50.9924, province: 'البرز' },
  { id: 'tabriz', fa: 'تبریز', lat: 38.0800, lon: 46.2919, province: 'آذربایجان شرقی' },
  { id: 'shiraz', fa: 'شیراز', lat: 29.5918, lon: 52.5837, province: 'فارس' },
  { id: 'ahvaz', fa: 'اهواز', lat: 31.3183, lon: 48.6706, province: 'خوزستان' },
  { id: 'qom', fa: 'قم', lat: 34.6416, lon: 50.8746, province: 'قم' },
  { id: 'kermanshah', fa: 'کرمانشاه', lat: 34.3142, lon: 47.0650, province: 'کرمانشاه' },
  { id: 'urmia', fa: 'ارومیه', lat: 37.5527, lon: 45.0761, province: 'آذربایجان غربی' },
  { id: 'rasht', fa: 'رشت', lat: 37.2805, lon: 49.5832, province: 'گیلان' },
  { id: 'zahedan', fa: 'زاهدان', lat: 29.4963, lon: 60.8629, province: 'سیستان و بلوچستان' },
  { id: 'kerman', fa: 'کرمان', lat: 30.2839, lon: 57.0833, province: 'کرمان' },
  { id: 'arake', fa: 'اراک', lat: 34.0918, lon: 49.6892, province: 'مرکزی' },
  { id: 'hamadan', fa: 'همدان', lat: 34.7992, lon: 48.5147, province: 'همدان' },
  { id: 'yazd', fa: 'یزد', lat: 31.8974, lon: 54.1359, province: 'یزد' },
  { id: 'sanandaj', fa: 'سنندج', lat: 35.3142, lon: 46.9968, province: 'کردستان' },
  { id: 'khorramabad', fa: 'خرم آباد', lat: 33.4873, lon: 48.3558, province: 'لرستان' },
  { id: 'gorgan', fa: 'گرگان', lat: 36.8444, lon: 54.4389, province: 'گلستان' },
  { id: 'sari', fa: 'ساری', lat: 36.5635, lon: 53.0600, province: 'مازندران' },
  { id: 'semnan', fa: 'سمنان', lat: 35.5729, lon: 53.3960, province: 'سمنان' },
  { id: 'bandarabbas', fa: 'بندرعباس', lat: 27.1832, lon: 56.2779, province: 'هرمزگان' },
  { id: 'zanjan', fa: 'زنجان', lat: 36.6737, lon: 48.4788, province: 'زنجان' },
  { id: 'qazvin', fa: 'قزوین', lat: 36.2684, lon: 50.0041, province: 'قزوین' },
  { id: 'ardabil', fa: 'اردبیل', lat: 38.2496, lon: 48.2933, province: 'اردبیل' },
  { id: 'bojnurd', fa: 'بجنورد', lat: 37.4710, lon: 57.3273, province: 'خراسان شمالی' },
  { id: 'birjand', fa: 'بیرجند', lat: 32.8663, lon: 59.2214, province: 'خراسان جنوبی' },
  { id: 'shahrekord', fa: 'شهرکرد', lat: 32.3258, lon: 50.8653, province: 'چهارمحال و بختیاری' },
  { id: 'yasuj', fa: 'یاسوج', lat: 30.6683, lon: 51.5876, province: 'کهگیلویه و بویراحمد' },
  { id: 'bushehr', fa: 'بوشهر', lat: 28.9234, lon: 50.8365, province: 'بوشهر' },
  { id: 'ilam', fa: 'ایلام', lat: 33.6374, lon: 46.4227, province: 'ایلام' },
  { id: 'shahr-e-kord', fa: 'شهرکرد', lat: 32.3258, lon: 50.8653, province: 'چهارمحال و بختیاری' }
];

export const COUNTRIES = [
  { id: 'iran', fa: 'ایران', code: 'IR' },
  { id: 'saudi_arabia', fa: 'عربستان سعودی', code: 'SA' },
  { id: 'uae', fa: 'امارات متحده عربی', code: 'AE' },
  { id: 'qatar', fa: 'قطر', code: 'QA' },
  { id: 'kuwait', fa: 'کویت', code: 'KW' },
  { id: 'oman', fa: 'عمان', code: 'OM' },
  { id: 'iraq', fa: 'عراق', code: 'IQ' },
  { id: 'egypt', fa: 'مصر', code: 'EG' },
  { id: 'turkey', fa: 'ترکیه', code: 'TR' },
  { id: 'pakistan', fa: 'پاکستان', code: 'PK' },
  { id: 'india', fa: 'هند', code: 'IN' },
  { id: 'indonesia', fa: 'اندونزی', code: 'ID' },
  { id: 'malaysia', fa: 'مالزی', code: 'MY' },
  { id: 'bangladesh', fa: 'بنگلادش', code: 'BD' },
];

export const CITY_BY_COUNTRY = {
  iran: ['tehran','mashhad','isfahan','karaj','tabriz','shiraz','ahvaz','qom','kermanshah','urmia','rasht','zahedan','kerman','arake','hamadan','yazd','sanandaj','khorramabad','gorgan','sari','semnan','bandarabbas','zanjan','qazvin','ardabil','bojnurd','birjand','shahrekord','yasuj','bushehr','ilam'],
  saudi_arabia: ['mecca','medina','riyadh','jeddah','dammam'],
  uae: ['dubai','abu_dhabi','sharjah'],
  qatar: ['doha'],
  kuwait: ['kuwait_city'],
  oman: ['muscat','salalah'],
  iraq: ['baghdad','basra','mosul'],
  egypt: ['cairo','alexandria'],
  turkey: ['istanbul','ankara','izmir'],
  pakistan: ['karachi','lahore','islamabad'],
  india: ['delhi','mumbai'],
  indonesia: ['jakarta'],
  malaysia: ['kuala_lumpur'],
  bangladesh: ['dhaka'],
};

export const CITY_DETAILS = {
  // Iran
  tehran: { fa: 'تهران', lat: 35.6892, lon: 51.3890, tz: 'Asia/Tehran' },
  mashhad: { fa: 'مشهد', lat: 36.2972, lon: 59.6067, tz: 'Asia/Tehran' },
  isfahan: { fa: 'اصفهان', lat: 32.6572, lon: 51.6771, tz: 'Asia/Tehran' },
  karaj: { fa: 'کرج', lat: 35.8320, lon: 50.9924, tz: 'Asia/Tehran' },
  tabriz: { fa: 'تبریز', lat: 38.0800, lon: 46.2919, tz: 'Asia/Tehran' },
  shiraz: { fa: 'شیراز', lat: 29.5918, lon: 52.5837, tz: 'Asia/Tehran' },
  ahvaz: { fa: 'اهواز', lat: 31.3183, lon: 48.6706, tz: 'Asia/Tehran' },
  qom: { fa: 'قم', lat: 34.6416, lon: 50.8746, tz: 'Asia/Tehran' },
  kermanshah: { fa: 'کرمانشاه', lat: 34.3142, lon: 47.0650, tz: 'Asia/Tehran' },
  urmia: { fa: 'ارومیه', lat: 37.5527, lon: 45.0761, tz: 'Asia/Tehran' },
  rasht: { fa: 'رشت', lat: 37.2805, lon: 49.5832, tz: 'Asia/Tehran' },
  zahedan: { fa: 'زاهدان', lat: 29.4963, lon: 60.8629, tz: 'Asia/Tehran' },
  kerman: { fa: 'کرمان', lat: 30.2839, lon: 57.0833, tz: 'Asia/Tehran' },
  arake: { fa: 'اراک', lat: 34.0918, lon: 49.6892, tz: 'Asia/Tehran' },
  hamadan: { fa: 'همدان', lat: 34.7992, lon: 48.5147, tz: 'Asia/Tehran' },
  yazd: { fa: 'یزد', lat: 31.8974, lon: 54.1359, tz: 'Asia/Tehran' },
  sanandaj: { fa: 'سنندج', lat: 35.3142, lon: 46.9968, tz: 'Asia/Tehran' },
  khorramabad: { fa: 'خرم آباد', lat: 33.4873, lon: 48.3558, tz: 'Asia/Tehran' },
  gorgan: { fa: 'گرگان', lat: 36.8444, lon: 54.4389, tz: 'Asia/Tehran' },
  sari: { fa: 'ساری', lat: 36.5635, lon: 53.0600, tz: 'Asia/Tehran' },
  semnan: { fa: 'سمنان', lat: 35.5729, lon: 53.3960, tz: 'Asia/Tehran' },
  bandarabbas: { fa: 'بندرعباس', lat: 27.1832, lon: 56.2779, tz: 'Asia/Tehran' },
  zanjan: { fa: 'زنجان', lat: 36.6737, lon: 48.4788, tz: 'Asia/Tehran' },
  qazvin: { fa: 'قزوین', lat: 36.2684, lon: 50.0041, tz: 'Asia/Tehran' },
  ardabil: { fa: 'اردبیل', lat: 38.2496, lon: 48.2933, tz: 'Asia/Tehran' },
  bojnurd: { fa: 'بجنورد', lat: 37.4710, lon: 57.3273, tz: 'Asia/Tehran' },
  birjand: { fa: 'بیرجند', lat: 32.8663, lon: 59.2214, tz: 'Asia/Tehran' },
  shahrekord: { fa: 'شهرکرد', lat: 32.3258, lon: 50.8653, tz: 'Asia/Tehran' },
  yasuj: { fa: 'یاسوج', lat: 30.6683, lon: 51.5876, tz: 'Asia/Tehran' },
  bushehr: { fa: 'بوشهر', lat: 28.9234, lon: 50.8365, tz: 'Asia/Tehran' },
  ilam: { fa: 'ایلام', lat: 33.6374, lon: 46.4227, tz: 'Asia/Tehran' },
  // Saudi Arabia
  mecca: { fa: 'مکه', lat: 21.4225, lon: 39.8262, tz: 'Asia/Riyadh' },
  medina: { fa: 'مدینه', lat: 24.4539, lon: 39.6137, tz: 'Asia/Riyadh' },
  riyadh: { fa: 'ریاض', lat: 24.7136, lon: 46.6753, tz: 'Asia/Riyadh' },
  jeddah: { fa: 'جدّه', lat: 21.4858, lon: 39.1925, tz: 'Asia/Riyadh' },
  dammam: { fa: 'دمام', lat: 26.4356, lon: 50.1031, tz: 'Asia/Riyadh' },
  // UAE
  dubai: { fa: 'دبی', lat: 25.2048, lon: 55.2708, tz: 'Asia/Dubai' },
  abu_dhabi: { fa: 'ابوظبی', lat: 24.4539, lon: 54.3773, tz: 'Asia/Dubai' },
  sharjah: { fa: 'شارجه', lat: 25.3464, lon: 55.4213, tz: 'Asia/Dubai' },
  // Qatar
  doha: { fa: 'دوحه', lat: 25.2867, lon: 51.5325, tz: 'Asia/Qatar' },
  // Kuwait
  kuwait_city: { fa: 'شهر کویت', lat: 29.3759, lon: 47.9774, tz: 'Asia/Kuwait' },
  // Oman
  muscat: { fa: 'ماسکات', lat: 23.5881, lon: 58.3829, tz: 'Asia/Muscat' },
  salalah: { fa: 'صلاله', lat: 17.0180, lon: 54.0930, tz: 'Asia/Muscat' },
  // Iraq
  baghdad: { fa: 'بغداد', lat: 33.3153, lon: 44.3661, tz: 'Asia/Baghdad' },
  basra: { fa: 'بصرة', lat: 30.5083, lon: 47.7568, tz: 'Asia/Baghdad' },
  mosul: { fa: 'موصل', lat: 36.3353, lon: 43.1189, tz: 'Asia/Baghdad' },
  // Egypt
  cairo: { fa: 'قاهره', lat: 30.0444, lon: 31.2357, tz: 'Africa/Cairo' },
  alexandria: { fa: 'اسکندریه', lat: 31.2001, lon: 29.9187, tz: 'Africa/Cairo' },
  // Turkey
  istanbul: { fa: 'استانبول', lat: 41.0082, lon: 28.9784, tz: 'Europe/Istanbul' },
  ankara: { fa: 'انقره', lat: 39.9334, lon: 32.8597, tz: 'Europe/Istanbul' },
  izmir: { fa: 'ازمیر', lat: 38.4192, lon: 27.1287, tz: 'Europe/Istanbul' },
  // Pakistan
  karachi: { fa: 'کراچی', lat: 24.8607, lon: 67.0011, tz: 'Asia/Karachi' },
  lahore: { fa: 'لاهور', lat: 31.5497, lon: 74.3436, tz: 'Asia/Karachi' },
  islamabad: { fa: 'اسلام‌آباد', lat: 33.6844, lon: 73.0479, tz: 'Asia/Karachi' },
  // India
  delhi: { fa: 'دلی', lat: 28.6139, lon: 77.2090, tz: 'Asia/Kolkata' },
  mumbai: { fa: 'مومبئی', lat: 19.0760, lon: 72.8777, tz: 'Asia/Kolkata' },
  // Indonesia
  jakarta: { fa: 'جاکارتا', lat: -6.2088, lon: 106.8456, tz: 'Asia/Jakarta' },
  // Malaysia
  kuala_lumpur: { fa: 'کوالالامپور', lat: 3.1390, lon: 101.6869, tz: 'Asia/Kuala_Lumpur' },
  // Bangladesh
  dhaka: { fa: 'داکا', lat: 23.8103, lon: 90.4125, tz: 'Asia/Dhaka' },
};

export function listCountries() { return COUNTRIES; }
export function getCountry(id) { return COUNTRIES.find(c => c.id === id) || COUNTRIES[0]; }
export function getCitiesByCountry(countryId) {
  const ids = CITY_BY_COUNTRY[countryId] || [];
  return ids.map(id => ({ id, ...CITY_DETAILS[id] })).filter(Boolean);
}


export const MONTHS = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
export const WEEKDAYS = ['یکشنبه','دوشنبه','سه شنبه','چهارشنبه','پنجشنبه','جمعه','شنبه'];
const FA_DIGITS = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];

export function faNum(value) {
  return String(value).replace(/\d/g, d => FA_DIGITS[Number(d)]);
}
export function faTime(minutes) {
  const m = Math.round(minutes) % 1440;
  const h = Math.floor(m / 60), mm = m % 60;
  return faNum(String(h).padStart(2, '0')) + ':' + faNum(String(mm).padStart(2, '0'));
}
export function latinTime(minutes) {
  const m = Math.round(minutes) % 1440;
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
}
function jd(y, m, d) {
  const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
}
function cosHA(angle, lat, decRad) {
  const v = (Math.sin(rad(angle)) - Math.sin(rad(lat)) * Math.sin(decRad)) / (Math.cos(rad(lat)) * Math.cos(decRad));
  return degrees(Math.acos(Math.max(-1, Math.min(1, v)))) * 4;
}
function rad(d) { return d * Math.PI / 180; }
function degrees(r) { return r * 180 / Math.PI; }
function mod360(v) { return ((v % 360) + 360) % 360; }

// Madhhab fiqh configuration.
// Astronomical BASE = Muslim World League (MWL): Fajr 18°, Isha 17° below horizon.
// Madhhab differences apply ONLY to Asr shadow factor (1x vs 2x) and derived windows.
// asrFactor: 1 = shadow equals object length (1x); 2 = shadow equals twice object length (2x).
// fajrAngle / ishaAngle: operational solar-depression angle (MWL base: 18 / 17).
// ishaTwilight: 'ahmar' = red twilight; 'abyad' = white twilight.
// ishaEnd: 'untilFajr' = Isha valid until Fajr; 'untilFirstThirdNight' = until first third of night.
// dhuhrEndShadow: 1 = Dhuhr ends when shadow reaches 1x object length; 2 = when shadow reaches 2x.
// basis: Persian fiqh note shown in UI.
export const MADHHABS = {
  shafii: {
    id: 'shafii', fa: 'شافعی', label: 'مذهب شافعی',
    asrFactor: 1, fajrAngle: 18, ishaAngle: 17, ishaTwilight: 'ahmar',
    ishaEnd: 'untilFajr', dhuhrEndShadow: 1,
    basis: 'بنکضر پایه محاسبه MWL: فجر ۱۸° و عشاء ۱۷° زیر افق. عصر شافعی وقتی سایه برابر با طول شیء است (۱×). غروب شَفَق أَحْمَر (شفق سرخ) beginnings عشاء؛ وقت عشاء تا بروز فجر.'
  },
  hanafi: {
    id: 'hanafi', fa: 'حنفی', label: 'مذهب حنفی',
    asrFactor: 2, fajrAngle: 18, ishaAngle: 17, ishaTwilight: 'abyad',
    ishaEnd: 'untilFajr', dhuhrEndShadow: 2,
    basis: 'بنکضر پایه محاسبه MWL: فجر ۱۸° و عشاء ۱۷° زیر افق. عصر حنفی وقتی سایه دو برابر طول شیء است (۲×). غروب شَفَق أَبْيَض (شفق سفید) beginnings عشاء؛ وقت عشاء تا بروز فجر.'
  },
  maliki: {
    id: 'maliki', fa: 'مالکی', label: 'مذهب مالکی',
    asrFactor: 1, fajrAngle: 18, ishaAngle: 17, ishaTwilight: 'ahmar',
    ishaEnd: 'untilFirstThirdNight', dhuhrEndShadow: 1,
    basis: 'بنکضر پایه محاسبه MWL: فجر ۱۸° و عشاء ۱۷° زیر افق. عصر مالکی وقتی سایه برابر با طول شیء است (۱×). غروب شَفَق أَحْمَر (شفق سرخ) beginnings عشاء؛ وقت عشاء تا ثلث اول شب.'
  },
  hanbali: {
    id: 'hanbali', fa: 'حنبلی', label: 'مذهب حنبلی',
    asrFactor: 1, fajrAngle: 18, ishaAngle: 17, ishaTwilight: 'ahmar',
    ishaEnd: 'untilFirstThirdNight', dhuhrEndShadow: 1,
    basis: 'بنکضر پایه محاسبه MWL: فجر ۱۸° و عشاء ۱۷° زیر افق. عصر حنبلی وقتی سایه برابر با طول شیء است (۱×). غروب شَفَق أَحْمَر (شفق سرخ) beginnings عشاء؛ وقت عشاء تا ثلث اول شب.'
  }
};

// Backward-compat map: old asrSchool values → new madhhab ids.
export const ASR_SCHOOL_TO_MADHHAB = { shafii: 'shafii', hanafi: 'hanafi' };

// result: local minutes from midnight (Asia/Tehran, UTC+3:30, no DST).
export function tzOffsetMinutes(date, timeZone = 'Asia/Tehran') {
  try {
    const dtf = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'shortOffset', hour:'2-digit', minute:'2-digit', hourCycle:'h23' });
    const tzName = (dtf.formatToParts(date).find(p => p.type === 'timeZoneName') || {}).value || 'GMT';
    const m = tzName.match(/GMT([+-])(\d{1,2})(?::?(\d{2}))?/);
    if (!m) return 210;
    const sign = m[1] === '-' ? -1 : 1;
    return sign * (Number(m[2]) * 60 + Number(m[3] || 0));
  } catch (_) { return 210; }
}

export function getCityTz(cityOrId) {
  const c = typeof cityOrId === 'string' ? (CITY_DETAILS[cityOrId] || findCity(cityOrId)) : cityOrId;
  return (c && c.tz) || 'Asia/Tehran';
}

export function localMinutesNow(date = new Date(), timeZone = 'Asia/Tehran') {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(date);
  const g = (type) => Number((parts.find(p => p.type === type) || {}).value || 0);
  return { h: g('hour'), m: g('minute'), s: g('second'), total: g('hour') * 60 + g('minute') + g('second') / 60 };
}

export function localDateParts(date = new Date(), timeZone = 'Asia/Tehran') {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone, year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', second:'2-digit', hourCycle:'h23' }).formatToParts(date);
  const g = (type) => Number((parts.find(p => p.type === type) || {}).value || 0);
  return { year:g('year'), month:g('month'), day:g('day'), hour:g('hour'), minute:g('minute'), second:g('second') };
}

export function localNoonDate(date = new Date(), timeZone = 'Asia/Tehran') {
  const p = localDateParts(date, timeZone);
  // noon UTC then shifted by tz offset to represent local noon anchor
  const approx = new Date(Date.UTC(p.year, p.month - 1, p.day, 12, 0, 0));
  const off = tzOffsetMinutes(approx, timeZone);
  return new Date(Date.UTC(p.year, p.month - 1, p.day, 12, 0, 0) - off * 60000);
}

export function computeTimes(lat, lon, date, opts = {}) {
  const madhhabId = opts.madhhab || ASR_SCHOOL_TO_MADHHAB[opts.asrSchool] || 'shafii';
  const m = MADHHABS[madhhabId] || MADHHABS.shafi;

  const fajrAngle = opts.fajrAngle ?? m.fajrAngle;
  const ishaAngle = opts.ishaAngle ?? m.ishaAngle;
  const maghribAngle = opts.maghribAngle ?? 2.6;
  const asrFactor = opts.asrFactor ?? m.asrFactor;
  const timeZone = opts.timeZone || 'Asia/Tehran';
  const tz = typeof opts.tzMinutes === 'number' ? opts.tzMinutes : tzOffsetMinutes(date, timeZone);

  const local = new Date(date.getTime() + tz * 60000);
  const y = local.getUTCFullYear(), month = local.getUTCMonth() + 1, d = local.getUTCDate();
  const n = jd(y, month, d) + (720 - tz) / 1440 - 2451545.0;
  const L = mod360(280.460 + 0.9856474 * n);
  const g = rad(mod360(357.528 + 0.9856003 * n));
  const lambda = rad(mod360(L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)));
  const eps = rad(23.439 - 0.0000004 * n);
  const dec = Math.asin(Math.sin(eps) * Math.sin(lambda));
  const ra = mod360(degrees(Math.atan2(Math.cos(eps) * Math.sin(lambda), Math.cos(lambda))));
  const eq = 4 * ((mod360(L - ra + 540)) - 180);
  const noon = 720 - 4 * lon - eq + tz;
  const noonAlt = 90 - lat + degrees(dec);
  const noonShadow = 1 / Math.tan(rad(Math.max(1, Math.min(89, noonAlt))));
  const asrAlt = degrees(Math.atan(1 / (asrFactor + noonShadow)));

  const fajr = noon - cosHA(-fajrAngle, lat, dec);
  const sunrise = noon - cosHA(-0.833, lat, dec);
  const dhuhr = noon;
  const asr = noon + cosHA(asrAlt, lat, dec);
  const maghrib = noon + cosHA(-maghribAngle, lat, dec);
  const isha = noon + cosHA(-ishaAngle, lat, dec);

  // Isha end for Maliki/Hanbali: first third of the night (night = Maghrib to Fajr next day).
  let ishaEnd = null;
  if (m.ishaEnd === 'untilFirstThirdNight') {
    const fajrNextDay = fajr + 1440; // fajr is before noon; next calendar day's fajr
    const nightDuration = fajrNextDay - maghrib;
    ishaEnd = maghrib + nightDuration / 3;
  }

  return {
    fajr, sunrise, dhuhr, asr, maghrib, isha,
    ishaEnd,
    madhhab: madhhabId,
    asrFactor,
    dhuhrEndShadow: m.dhuhrEndShadow,
    basis: m.basis,
    timeZone,
    tzMinutes: tz
  };
}

export function getMadhhab(id) { return MADHHABS[id] || MADHHABS.shafi; }
export function listMadhhabs() { return Object.values(MADHHABS); }

const jalaliFmt = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', {
  timeZone: 'Asia/Tehran', year: 'numeric', month: 'numeric', day: 'numeric'
});
export function toJalali(date) {
  const parts = Object.fromEntries(jalaliFmt.formatToParts(date).filter(p => p.type !== 'literal').map(p => [p.type, Number(p.value)]));
  return { year: parts.year, month: parts.month, day: parts.day };
}
export function jalaliMonthDays(jy, jm) {
  const base = Date.UTC(jy + 621, 2, 21) + (jm - 1) * 31 * 86400000;
  const out = [];
  for (let i = -5; i < 40; i++) {
    const d = new Date(base + i * 86400000);
    const j = toJalali(d);
    if (j.year === jy && j.month === jm) out.push({ date: d, ...j });
  }
  return out;
}
export function findCity(id) { return CITIES.find(c => c.id === id) || CITIES[0]; }
