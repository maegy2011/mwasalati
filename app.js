'use strict';

/* ======================= ثوابت ومساعدات ======================= */
const APP_KEY = 'mwasalati-v3';
const VERSION = 5;
const DAY = 86400000;
const pad = n => String(n).padStart(2, '0');
const fmt = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const isDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(parse(s));
const today = () => fmt(new Date());
const nowHM = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return fmt(d); };
const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / DAY);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clamp = (n, a, b) => Math.min(b, Math.max(a, Number(n) || 0));
const fmtHour = h => { const hh = Math.floor(h); const mm = Math.round((h - hh) * 60); return pad(hh) + ':' + pad(mm === 60 ? 0 : mm); };
let LOC = 'ar-EG', LANG = 'ar';
const money = n => {
  const s = (Number(n) || 0).toLocaleString(LOC, { maximumFractionDigits: 2 });
  return LANG === 'en' ? 'EGP ' + s : s + ' ج.م';
};

function shade(hex, pct) {
  const n = parseInt(hex.slice(1), 16);
  const target = pct < 0 ? 0 : 255, p = Math.abs(pct) / 100;
  const ch = s => Math.round(((n >> s) & 255) * (1 - p) + target * p);
  return '#' + [16, 8, 0].map(s => ch(s).toString(16).padStart(2, '0')).join('');
}
function holidayMap(list) {
  const m = {};
  for (const h of list || []) {
    if (!isDate(h.date)) continue;
    for (let i = 0; i < (Number(h.days) || 1); i++) m[addDays(h.date, i)] = h.name;
  }
  return m;
}
function monthSpan(offset) {
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0);
  return { from: fmt(first), to: fmt(last), days: last.getDate(),
           label: first.toLocaleDateString(LOC, { month: 'long', year: 'numeric' }) };
}

const DIRS = {
  go:   { label: 'ذهاب فقط',   color: '#0dcaf0', icon: 'bi-arrow-right-circle' },
  back: { label: 'عودة فقط',   color: '#fd7e14', icon: 'bi-arrow-left-circle' },
  both: { label: 'ذهاب وعودة', color: '#198754', icon: 'bi-arrow-left-right' }
};
const SUB = {
  monthly: { label: 'شهري', days: 30, trips: 60 },
  weekly:  { label: 'أسبوعي', days: 14, trips: 14 }
};
const CATS = {
  work:     { label: 'عمل',   icon: 'bi-briefcase',   color: '#0b7a75' },
  personal: { label: 'شخصي',  icon: 'bi-person',      color: '#8b5cf6' },
  family:   { label: 'عائلي', icon: 'bi-house-heart', color: '#f43f5e' }
};
const CAT_LIST = ['work', 'personal', 'family'];
const PALETTES = {
  teal:   { name: 'الفيروزي', a: '#0b7a75', b: '#14b8a6' },
  indigo: { name: 'النيلي',   a: '#3730a3', b: '#6366f1' },
  rose:   { name: 'الوردي',   a: '#be123c', b: '#f43f5e' },
  amber:  { name: 'الذهبي',   a: '#b45309', b: '#f59e0b' },
  violet: { name: 'البنفسجي', a: '#6d28d9', b: '#a855f7' },
  slate:  { name: 'الرمادي',  a: '#334155', b: '#64748b' }
};
const ICONS = ['bi-train-front', 'bi-train-lightrail-front', 'bi-bus-front', 'bi-taxi-front',
               'bi-car-front', 'bi-bicycle', 'bi-airplane', 'bi-geo-alt'];
const DAY_NAMES = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const NAV = [
  { id: 'home', icon: 'bi-house-door' }, { id: 'trips', icon: 'bi-signpost-2' },
  { id: 'calendar', icon: 'bi-calendar3' }, { id: 'sub', icon: 'bi-wallet2' },
  { id: 'settings', icon: 'bi-gear' }
];
const SIDE = [NAV[0], NAV[1], NAV[2], NAV[3], { id: 'report', icon: 'bi-printer' }, NAV[4]];
const T = {
  ar: { home: 'الرئيسية', trips: 'الرحلات', calendar: 'التقويم', sub: 'الاشتراك', report: 'التقرير', settings: 'الإعدادات' },
  en: { home: 'Home', trips: 'Trips', calendar: 'Calendar', sub: 'Subscription', report: 'Report', settings: 'Settings' }
};
const DEFAULT_VEHICLES = [
  { id: 'monorail', name: 'مونوريل', icon: 'bi-train-front', price: 0, subscription: true },
  { id: 'metro', name: 'مترو', icon: 'bi-train-lightrail-front', price: 10, subscription: false },
  { id: 'microbus', name: 'ميكروباص', icon: 'bi-bus-front', price: 8, subscription: false }
];
const DEFAULT_KINDS = [
  { id: 'work', name: 'عمل', icon: 'bi-briefcase', price: null, cat: 'work' },
  { id: 'study', name: 'دراسة', icon: 'bi-book', price: null, cat: 'personal' },
  { id: 'visit', name: 'زيارة عائلية', icon: 'bi-people', price: null, cat: 'family' },
  { id: 'other', name: 'أخرى', icon: 'bi-tag', price: null, cat: 'personal' }
];
const EMPTY_AGG = {
  periods: { day: { total: 0, go: 0, back: 0 }, week: { total: 0, go: 0, back: 0 }, month: { total: 0, go: 0, back: 0 } },
  weekBars: [], monthWeeks: [], monthSplit: { work: 0, personal: 0, family: 0, total: 0 },
  usedUnits: 0, usageByType: { monthly: 0, weekly: 0 },
  forecast: { month: '', workDays: 0, holidays: 0, subType: 'monthly', parts: { work: 0, personal: 0, family: 0 }, total: 0 }
};

function freshState() {
  return {
    sub: { type: 'monthly', startDate: today(), price: 0, paid: [], prices: { monthly: 0, weekly: 0 }, log: [], carry: 0 },
    vehicles: DEFAULT_VEHICLES.map(v => ({ ...v })),
    kinds: DEFAULT_KINDS.map(k => ({ ...k })),
    trips: [],
    templates: [],
    settings: {
      splitHour: 12, lowTrips: 5, dark: false,
      palette: 'teal', customColor: '#0b7a75', lang: 'ar', numerals: 'eastern',
      country: 'EG', weekend: [5, 6], holidays: [], holidaysSeeded: false,
      notify: { enabled: false, time: '07:00', last: '' },
      lastFilters: { vehicles: [], dirs: [], kinds: [] }
    }
  };
}

function migrateOld() {
  const raw = localStorage.getItem('monorail-data-v2') || localStorage.getItem('monorail-data');
  if (!raw) return null;
  try {
    const d = JSON.parse(raw), s = freshState();
    if (d.sub) {
      s.sub.type = d.sub.type || 'monthly';
      s.sub.startDate = d.sub.startDate || s.sub.startDate;
      s.sub.price = Number(d.sub.price) || 0;
      s.sub.paid = Array.isArray(d.sub.paid) ? d.sub.paid : [];
    }
    s.trips = (d.trips || []).map(t => ({
      id: String(t.id || uid()), date: t.date, time: '',
      vehicle: t.mode || 'monorail',
      direction: t.direction || (t.type === 'ذهاب' ? 'go' : 'both'),
      kind: 'other',
      price: t.mode && t.mode !== 'monorail' ? Number(t.price) || 0 : 0,
      note: t.note || ''
    }));
    return s;
  } catch (e) { return null; }
}

/* ======================= مكوّن القائمة المتعددة ======================= */
document.addEventListener('alpine:init', () => {
  Alpine.data('multiSelect', (getOpts, key, label) => ({
    open: false, q: '', sel: [],
    get opts() { return getOpts(); },
    get list() {
      const q = this.q.trim().toLowerCase();
      return this.opts.filter(o => !q || o.label.toLowerCase().includes(q));
    },
    has(v) { return this.sel.includes(v); },
    toggle(v) {
      this.sel = this.has(v) ? this.sel.filter(x => x !== v) : [...this.sel, v];
      this.emit();
    },
    selectAll() { this.sel = this.list.map(o => o.value); this.emit(); },
    clear() { this.sel = []; this.q = ''; this.emit(); },
    get summary() {
      if (!this.sel.length) return 'كل ' + label;
      if (this.sel.length === 1) return this.opts.find(o => o.value === this.sel[0])?.label || '';
      return this.sel.length + ' محدد';
    },
    emit() { this.$dispatch('ms-change', { key, value: [...this.sel] }); }
  }));
});

/* ======================= التطبيق الرئيسي ======================= */
function app() {
  return {
    ...freshState(),
    DIRS, SUB, NAV, SIDE, ICONS, DAY_NAMES, PALETTES, CATS, CAT_LIST, money, today,

    view: 'home', menuOpen: false, bellOpen: false, toasts: [], confirmBox: null,
    renew: { open: false, type: 'monthly', start: '', price: 0, carry: false },
    editing: null, manualDir: false, manualPrice: false,
    newTrip: {},
    newVehicle: { name: '', icon: 'bi-geo-alt', price: '' },
    newKind: { name: '', icon: 'bi-tag', cat: 'personal' },
    newHoliday: { date: '', days: 1, name: '' },
    payment: { date: today(), amount: '' },
    tplDraft: { name: '', days: [0, 1, 2, 3, 4] },
    tplOpen: '', tplFrom: today(), tplTo: addDays(today(), 6), tplSkipHol: true,
    selDay: today(), viewDate: new Date(), reportOffset: 0,
    search: '', filters: { vehicles: [], dirs: [], kinds: [] }, sortDesc: true,
    idx: {}, list: [],
    stats: { count: 0, legs: 0, total: 0, go: 0, back: 0, byVehicle: {}, byCat: { work: 0, personal: 0, family: 0 } },
    cal: [], quick: null, analysis: null, conflicts: [], agg: EMPTY_AGG,
    deferred: null, installDismissed: false,
    isIOS: /iphone|ipad|ipod/i.test(navigator.userAgent),

    /* ---------- التهيئة والحفظ ---------- */
    init() {
      const saved = localStorage.getItem(APP_KEY);
      if (saved) {
        try { Object.assign(this, this.sanitize(JSON.parse(saved))); }
        catch (e) { this.toast('تعذر قراءة البيانات المحفوظة', 'error'); }
      } else {
        const old = migrateOld();
        if (old) { Object.assign(this, this.sanitize(old)); this.toast('تم نقل بياناتك القديمة', 'success'); }
      }
      this.filters = { ...this.filters, ...(this.settings.lastFilters || {}) };
      this.installDismissed = localStorage.getItem('mw-install-dismissed') === '1';
      this.applyTheme();
      this.applyLang();
      this.newTrip = this.blankTrip();
      this.rebuild();
      if (!this.settings.holidaysSeeded) this.loadDefaultHolidays();

      window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); this.deferred = e; });
      window.addEventListener('appinstalled', () => { this.deferred = null; this.toast('تم تثبيت مواصلاتي بنجاح', 'success'); });
      if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

      const v = new URLSearchParams(location.search).get('view');
      if (v && ['home', 'trips', 'calendar', 'sub', 'report', 'settings'].includes(v)) this.view = v;

      this.checkReminders();
      setInterval(() => { this.checkReminders(); }, 60000);
    },
    sanitize(d) {
      const base = freshState(), s = d.settings || {};
      const trips = Array.isArray(d.trips) ? d.trips.filter(t => t && isDate(t.date) && t.vehicle) : [];
      return {
        sub: { ...base.sub, ...(d.sub || {}), prices: { ...base.sub.prices, ...((d.sub && d.sub.prices) || {}) },
               log: Array.isArray(d.sub && d.sub.log) ? d.sub.log : [],
               paid: Array.isArray(d.sub && d.sub.paid) ? d.sub.paid : [] },
        vehicles: Array.isArray(d.vehicles) && d.vehicles.length ? d.vehicles : base.vehicles,
        kinds: Array.isArray(d.kinds) && d.kinds.length ? d.kinds.map(k => ({ cat: 'personal', ...k })) : base.kinds,
        trips: trips.map(t => ({ ...t, time: /^\d{2}:\d{2}$/.test(t.time || '') ? t.time : '' })),
        templates: Array.isArray(d.templates) ? d.templates : [],
        settings: {
          ...base.settings, ...s,
          splitHour: clamp(s.splitHour ?? 12, 0, 23),
          lowTrips: clamp(s.lowTrips ?? 5, 0, 999),
          notify: { ...base.settings.notify, ...(s.notify || {}) },
          lastFilters: { ...base.settings.lastFilters, ...(s.lastFilters || {}) },
          holidays: Array.isArray(s.holidays) ? s.holidays.filter(h => this.validHoliday(h)) : []
        }
      };
    },
    snapshot() {
      return { sub: this.sub, vehicles: this.vehicles, kinds: this.kinds, trips: this.trips,
               templates: this.templates, settings: this.settings };
    },
    save(persist = true) {
      this.rebuild();
      if (!persist) return;
      try { localStorage.setItem(APP_KEY, JSON.stringify(this.snapshot())); }
      catch (e) { this.toast('مساحة التخزين ممتلئة، صدّر بياناتك', 'error'); }
    },
    // كل التجميعات الثقيلة تُحسب هنا مرة واحدة عند كل تغيير
    rebuild() {
      this.applyLocale();
      this.buildIndex();
      this.agg = this.computeAgg();
      this.buildCal();
      this.analysis = this.computeAnalysis();
      this.conflicts = this.computeConflicts();
      this.quick = this.computeSuggestion(today(), Number(nowHM().slice(0, 2)));
      this.refreshList();
    },
    buildIndex() {
      const m = {};
      for (const t of this.trips) {
        m[t.id] = [t.date, t.time, this.vehicle(t.vehicle).name, this.kind(t.kind).name,
                   DIRS[t.direction]?.label, t.note, String(this.legCost(t))].join(' ').toLowerCase();
      }
      this.idx = m;
    },
    refreshList() {
      const q = (this.search || '').trim().toLowerCase(), f = this.filters;
      const out = [], st = { count: 0, legs: 0, total: 0, go: 0, back: 0, byVehicle: {}, byCat: { work: 0, personal: 0, family: 0 } };
      for (const t of this.trips) {
        if (f.vehicles.length && !f.vehicles.includes(t.vehicle)) continue;
        if (f.dirs.length && !f.dirs.includes(t.direction)) continue;
        if (f.kinds.length && !f.kinds.includes(t.kind)) continue;
        if (q && !(this.idx[t.id] || '').includes(q)) continue;
        out.push(t);
        const c = this.tripCost(t);
        st.count++; st.legs += this.legs(t); st.total += c;
        st.go += this.goPart(t); st.back += this.backPart(t);
        st.byVehicle[t.vehicle] = (st.byVehicle[t.vehicle] || 0) + c;
        st.byCat[this.catOf(t)] += c;
      }
      out.sort((a, b) => this.sortDesc
        ? (b.date.localeCompare(a.date) || (b.time || '').localeCompare(a.time || '') || String(b.id).localeCompare(String(a.id)))
        : (a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || '') || String(a.id).localeCompare(String(b.id))));
      this.list = out;
      this.stats = st;
    },
    setFilter(d) {
      this.filters = { ...this.filters, [d.key]: d.value };
      this.settings.lastFilters = { ...this.filters };
      this.save();
    },

    /* ---------- الرسائل والنوافذ ---------- */
    toast(msg, type = 'info') {
      const id = uid();
      this.toasts.push({ id, msg, type });
      setTimeout(() => { this.toasts = this.toasts.filter(t => t.id !== id); }, 3000);
    },
    ask(message, onYes, danger = false, alt = null) { this.confirmBox = { message, danger, onYes, alt }; },
    confirmOk() { const fn = this.confirmBox?.onYes; this.confirmBox = null; if (fn) fn(); },
    confirmAlt() { const fn = this.confirmBox?.alt?.fn; this.confirmBox = null; if (fn) fn(); },

    /* ---------- المظهر واللغة والأرقام ---------- */
    currentPalette() {
      if (this.settings.palette === 'custom') {
        const c = this.settings.customColor || '#0b7a75';
        return { a: c, b: shade(c, 25) };
      }
      return PALETTES[this.settings.palette] || PALETTES.teal;
    },
    applyTheme() {
      const root = document.documentElement;
      root.setAttribute('data-bs-theme', this.settings.dark ? 'dark' : 'light');
      const p = this.currentPalette();
      root.style.setProperty('--brand', p.a);
      root.style.setProperty('--brand2', p.b);
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', p.a);
    },
    applyLocale() {
      LANG = this.settings.lang;
      LOC = LANG === 'en' ? 'en-US' : (this.settings.numerals === 'western' ? 'ar-EG-u-nu-latn' : 'ar-EG');
    },
    applyLang() {
      this.applyLocale();
      const en = this.settings.lang === 'en', r = document.documentElement;
      r.lang = en ? 'en' : 'ar';
      r.dir = en ? 'ltr' : 'rtl';
      document.getElementById('bsRtl').disabled = en;
      document.getElementById('bsLtr').disabled = !en;
    },
    t(k) { return (T[this.settings.lang] || T.ar)[k] || k; },
    setLang(l) { this.settings.lang = l; this.applyLang(); this.save(); },
    setNumerals(v) { this.settings.numerals = v; this.save(); },
    toggleTheme() { this.settings.dark = !this.settings.dark; this.applyTheme(); this.save(); },
    setPalette(k) { this.settings.palette = k; this.applyTheme(); this.save(); },
    setCustom(c) { this.settings.customColor = c; this.settings.palette = 'custom'; this.applyTheme(); this.save(); },
    setSplit(v) { this.settings.splitHour = clamp(v, 0, 23); this.save(); },
    setLow(v) { this.settings.lowTrips = clamp(v, 0, 999); this.save(); },

    /* ---------- التنقل والتثبيت ---------- */
    go(id) { this.view = id; this.menuOpen = false; this.bellOpen = false; window.scrollTo({ top: 0, behavior: 'smooth' }); },
    get isStandalone() { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; },
    get canInstall() { return !this.isStandalone && !this.installDismissed && (!!this.deferred || this.isIOS); },
    async installApp() {
      if (!this.deferred) return;
      this.deferred.prompt();
      await this.deferred.userChoice.catch(() => {});
      this.deferred = null;
    },
    dismissInstall() { this.installDismissed = true; localStorage.setItem('mw-install-dismissed', '1'); },

    /* ---------- الإجازات الرسمية ---------- */
    validHoliday(h) {
      return !!h && isDate(h.date) && typeof h.name === 'string' && h.name.trim() !== '' &&
             Number.isFinite(Number(h.days)) && Number(h.days) >= 1 && Number(h.days) <= 60;
    },
    invalidHoliday(h) { return !this.validHoliday(h); },
    holEnd(h) { return this.validHoliday(h) ? addDays(h.date, Math.max(1, Number(h.days)) - 1) : ''; },
    async loadDefaultHolidays() {
      try {
        const res = await fetch('holidays.json', { cache: 'no-cache' });
        if (!res.ok) throw new Error('http');
        const d = await res.json();
        this.applyHolidayProfile(d);
        this.settings.holidaysSeeded = true;
        this.save();
      } catch (e) {
        this.toast('تعذر تحميل الإجازات الافتراضية، يمكن استيرادها من ملف', 'warning');
      }
    },
    applyHolidayProfile(d) {
      this.settings.holidays = this.parseHolidayList(d);
      if (Array.isArray(d.weekend)) this.settings.weekend = d.weekend.map(Number).filter(n => n >= 0 && n <= 6);
      if (d.country) this.settings.country = String(d.country);
    },
    parseHolidayList(d) {
      const list = Array.isArray(d) ? d : d.holidays;
      if (!Array.isArray(list)) throw new Error('bad format');
      return list
        .filter(h => h && isDate(String(h.date)) && String(h.name || '').trim())
        .map(h => ({ date: String(h.date), days: clamp(h.days || 1, 1, 60), name: String(h.name).trim() }))
        .sort((a, b) => a.date.localeCompare(b.date));
    },
    saveHolidays() {
      this.settings.holidays.sort((a, b) => String(a.date).localeCompare(String(b.date)));
      this.save();
    },
    addHoliday() {
      const h = this.newHoliday;
      if (!this.validHoliday({ ...h, name: h.name || '' })) return this.toast('أدخل تاريخاً صالحاً واسماً وعدد أيام من 1 إلى 60', 'error');
      this.settings.holidays.push({ date: h.date, days: clamp(h.days, 1, 60), name: h.name.trim() });
      this.newHoliday = { date: '', days: 1, name: '' };
      this.saveHolidays();
      this.toast('تمت إضافة الإجازة', 'success');
    },
    removeHoliday(i) {
      this.ask('حذف هذه الإجازة؟', () => { this.settings.holidays.splice(i, 1); this.save(); }, true);
    },
    toggleWeekend(i) {
      const w = this.settings.weekend;
      this.settings.weekend = w.includes(i) ? w.filter(x => x !== i) : [...w, i].sort();
      this.save();
    },
    exportHolidays() {
      this.download({
        app: 'mwasalati-holidays', version: 1, country: this.settings.country,
        name: 'إجازات ' + this.settings.country, weekend: this.settings.weekend,
        holidays: this.settings.holidays.filter(h => this.validHoliday(h))
      }, `holidays-${this.settings.country || 'custom'}.json`);
      this.toast('تم تصدير الإجازات', 'success');
    },
    importHolidays(ev) {
      const file = ev.target.files?.[0];
      ev.target.value = '';
      if (!file) return;
      if (file.size > 1024 * 1024) return this.toast('ملف الإجازات كبير جداً', 'error');
      const reader = new FileReader();
      reader.onload = () => {
        let d, list;
        try { d = JSON.parse(reader.result); list = this.parseHolidayList(d); }
        catch (e) { return this.toast('ملف الإجازات غير صالح', 'error'); }
        if (!list.length) return this.toast('لا توجد إجازات صالحة في الملف', 'error');
        const replace = () => {
          this.applyHolidayProfile(d);
          this.settings.holidaysSeeded = true;
          this.save();
          this.toast(`تم استيراد ${list.length} إجازة`, 'success');
        };
        const merge = () => {
          const keys = new Set(this.settings.holidays.map(h => h.date + '|' + h.name));
          let added = 0;
          for (const h of list) if (!keys.has(h.date + '|' + h.name)) { this.settings.holidays.push(h); added++; }
          this.saveHolidays();
          this.toast(`تمت إضافة ${added} إجازة جديدة`, 'success');
        };
        this.ask(`تم العثور على ${list.length} إجازة. هل تستبدل الحالية أم تدمجها معها؟`, replace, true, { label: 'دمج', fn: merge });
      };
      reader.readAsText(file);
    },
    holidayOn(ds) { return ds ? (holidayMap(this.settings.holidays)[ds] || '') : ''; },
    computeConflicts() {
      const hol = holidayMap(this.settings.holidays);
      return this.trips.filter(t => hol[t.date]).map(t => ({ id: t.id, date: t.date, vehicle: t.vehicle, name: hol[t.date] }));
    },

    /* ---------- التذكير ---------- */
    async toggleNotify() {
      const n = this.settings.notify;
      if (n.enabled) { n.enabled = false; this.save(); return; }
      if (!('Notification' in window)) return this.toast('المتصفح لا يدعم الإشعارات', 'error');
      const perm = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
      if (perm !== 'granted') return this.toast('لم تُمنح صلاحية الإشعارات', 'error');
      n.enabled = true;
      this.save();
      this.toast('تم تفعيل التذكير اليومي', 'success');
      this.checkReminders();
    },
    checkReminders() {
      const n = this.settings.notify;
      if (!n.enabled || !('Notification' in window) || Notification.permission !== 'granted') return;
      const [h, m] = (n.time || '07:00').split(':').map(Number);
      const now = new Date();
      if (now.getHours() * 60 + now.getMinutes() < h * 60 + m) return;
      if (n.last === today()) return;
      n.last = today();
      this.save();
      const body = `متبقٍ ${this.remainingUnits} رحلة · ينتهي الاشتراك خلال ${this.daysLeft} يوم` +
                   (this.dueAmount > 0 ? ` · المستحق ${money(this.dueAmount)}` : '');
      const opts = { body, icon: 'icon.svg', badge: 'icon.svg', tag: 'mw-daily', data: { url: './index.html?view=trips' } };
      const sw = navigator.serviceWorker ? navigator.serviceWorker.ready : Promise.reject();
      sw.then(r => r.showNotification('مواصلاتي', opts))
        .catch(() => { try { new Notification('مواصلاتي', opts); } catch (e) {} });
    },

    /* ---------- الاشتراك ---------- */
    get subCfg() { return SUB[this.sub.type] || SUB.monthly; },
    get totalTrips() { return this.subCfg.trips + (Number(this.sub.carry) || 0); },
    get endDate() { return isDate(this.sub.startDate) ? addDays(this.sub.startDate, this.subCfg.days - 1) : ''; },
    get daysLeft() { return this.endDate ? Math.max(0, diffDays(today(), this.endDate)) : 0; },
    get usedUnits() { return this.agg.usedUnits; },
    get remainingUnits() { return Math.max(0, this.totalTrips - this.usedUnits); },
    get expired() { return !!this.endDate && (today() > this.endDate || this.remainingUnits === 0); },
    get usagePercent() { return Math.min(100, this.usedUnits / Math.max(1, this.totalTrips) * 100); },
    get timePercent() {
      if (!this.endDate) return 0;
      const elapsed = diffDays(this.sub.startDate, today()) + 1;
      return Math.min(100, Math.max(0, elapsed) / this.subCfg.days * 100);
    },
    get statusColor() {
      const l = Math.max(this.usagePercent, this.timePercent);
      return l >= 90 ? '#dc3545' : l >= 70 ? '#f59e0b' : '#198754';
    },
    get ringStyle() {
      return `background: conic-gradient(${this.statusColor} ${this.usagePercent * 3.6}deg, var(--track) 0)`;
    },
    get unitCost() { return this.totalTrips ? (Number(this.sub.price) || 0) / this.totalTrips : 0; },
    get totalPaid() { return this.sub.paid.reduce((s, p) => s + Number(p.amount), 0); },
    get dueAmount() { return Math.max(0, (Number(this.sub.price) || 0) - this.totalPaid); },
    sumPaid(list) { return (list || []).reduce((s, p) => s + Number(p.amount), 0); },
    setSubType(k) {
      if (k === this.sub.type) return;
      this.sub.prices[this.sub.type] = Number(this.sub.price) || 0;
      this.sub.type = k;
      this.sub.price = this.sub.prices[k] || 0;
      this.save();
      this.toast(`تم ضبط الاشتراك ${SUB[k].label}`, 'info');
    },
    setStart(v) {
      if (!isDate(v)) return this.toast('تاريخ البداية غير صالح', 'error');
      this.sub.startDate = v;
      this.save();
    },
    addPayment() {
      const a = Number(this.payment.amount);
      if (!a || a <= 0) return this.toast('أدخل مبلغاً صحيحاً', 'error');
      if (!isDate(this.payment.date)) return this.toast('تاريخ الدفعة غير صالح', 'error');
      this.sub.paid.push({ id: uid(), date: this.payment.date, amount: a });
      this.payment.amount = '';
      this.save();
      this.toast('تم تسجيل الدفعة', 'success');
    },
    askDeletePayment(id) {
      this.ask('حذف هذه الدفعة؟', () => { this.sub.paid = this.sub.paid.filter(p => p.id !== id); this.save(); }, true);
    },
    openRenew() {
      this.renew = {
        open: true, type: this.sub.type,
        start: (!this.endDate || this.expired) ? today() : addDays(this.endDate, 1),
        price: Number(this.sub.price) || 0, carry: false
      };
    },
    pickRenewType(k) {
      this.renew.type = k;
      this.renew.price = k === this.sub.type ? (Number(this.sub.price) || 0) : (this.sub.prices[k] || 0);
    },
    confirmRenew() {
      const r = this.renew;
      if (!isDate(r.start)) return this.toast('حدد تاريخ بداية صالحاً', 'error');
      const carry = r.carry ? this.remainingUnits : 0;
      this.sub.log.push({
        type: this.sub.type, start: this.sub.startDate, price: Number(this.sub.price) || 0,
        paid: this.sub.paid, carry: this.sub.carry || 0, usedUnits: this.usedUnits
      });
      this.sub.prices[this.sub.type] = Number(this.sub.price) || 0;
      this.sub.type = r.type;
      this.sub.startDate = r.start;
      this.sub.price = Number(r.price) || 0;
      this.sub.prices[r.type] = this.sub.price;
      this.sub.paid = [];
      this.sub.carry = carry;
      this.renew.open = false;
      this.save();
      this.toast(carry ? `تم التجديد مع نقل ${carry} رحلة` : 'تم تجديد الاشتراك', 'success');
    },

    /* ---------- الوسائل وأنواع الرحلات ---------- */
    vehicle(id) {
      return this.vehicles.find(v => v.id === id) || { id, name: 'غير معروف', icon: 'bi-question-circle', price: 0, subscription: false };
    },
    kind(id) {
      return this.kinds.find(k => k.id === id) || { id, name: 'أخرى', icon: 'bi-tag', price: null, cat: 'personal' };
    },
    catOf(t) { const c = this.kind(t.kind).cat; return CATS[c] ? c : 'personal'; },
    get vehicleOpts() { return this.vehicles.map(v => ({ value: v.id, label: v.name, icon: v.icon })); },
    get kindOpts() { return this.kinds.map(k => ({ value: k.id, label: k.name, icon: k.icon })); },
    get dirOpts() { return Object.entries(DIRS).map(([k, v]) => ({ value: k, label: v.label, icon: v.icon })); },
    get vehicleStats() {
      const b = this.stats.byVehicle;
      return this.vehicles.filter(v => b[v.id]).map(v => ({ ...v, amount: b[v.id] }));
    },
    addVehicle() {
      const n = this.newVehicle, name = (n.name || '').trim();
      if (!name) return this.toast('اكتب اسم الوسيلة', 'error');
      if (this.vehicles.some(v => v.name === name)) return this.toast('هذه الوسيلة موجودة بالفعل', 'error');
      this.vehicles.push({ id: uid(), name, icon: n.icon, price: Math.max(0, Number(n.price) || 0), subscription: false });
      this.newVehicle = { name: '', icon: 'bi-geo-alt', price: '' };
      this.save();
      this.toast('تمت إضافة الوسيلة', 'success');
    },
    deleteVehicle(id) {
      const v = this.vehicle(id);
      if (v.subscription) return this.toast('لا يمكن حذف وسيلة الاشتراك', 'error');
      if (this.trips.some(t => t.vehicle === id)) return this.toast('الوسيلة مستخدمة في رحلات مسجلة', 'error');
      this.ask(`حذف وسيلة "${v.name}"؟`, () => { this.vehicles = this.vehicles.filter(x => x.id !== id); this.save(); }, true);
    },
    addKind() {
      const name = (this.newKind.name || '').trim();
      if (!name) return this.toast('اكتب اسم نوع الرحلة', 'error');
      this.kinds.push({ id: uid(), name, icon: 'bi-tag', price: null, cat: this.newKind.cat || 'personal' });
      this.newKind = { name: '', icon: 'bi-tag', cat: 'personal' };
      this.save();
      this.toast('تمت إضافة نوع الرحلة', 'success');
    },
    deleteKind(id) {
      if (this.trips.some(t => t.kind === id)) return this.toast('النوع مستخدم في رحلات مسجلة', 'error');
      this.ask('حذف نوع الرحلة؟', () => { this.kinds = this.kinds.filter(k => k.id !== id); this.save(); }, true);
    },

    /* ---------- تكلفة الرحلات ---------- */
    legs(t) { return t.direction === 'both' ? 2 : 1; },
    legCost(t) { const v = this.vehicle(t.vehicle); return v.subscription ? this.unitCost : (Number(t.price) || 0); },
    tripCost(t) { return this.legCost(t) * this.legs(t); },
    goPart(t) { return (t.direction === 'go' || t.direction === 'both') ? this.legCost(t) : 0; },
    backPart(t) { return (t.direction === 'back' || t.direction === 'both') ? this.legCost(t) : 0; },
    dirColor(d) { return DIRS[d]?.color || '#6c757d'; },
    defaultPriceFor(vehId, kindId) {
      const v = this.vehicle(vehId);
      if (v.subscription) return Number(this.unitCost.toFixed(2));
      const kp = this.kind(kindId).price;
      return (kp !== null && kp !== '' && kp !== undefined) ? Number(kp) : v.price;
    },

    /* ---------- التحليل الذكي للاتجاه والإضافة السريعة ---------- */
    // وزن الرحلة السابقة: نفس اليوم في الأسبوع ونفس الساعة تقريباً يرفعان الوزن
    wFor(t, wd, hour) {
      let w = 1;
      if (parse(t.date).getDay() === wd) w += 2;
      if (t.time && hour != null) {
        const h = Number(t.time.slice(0, 2)), d = Math.abs(h - hour), dd = Math.min(d, 24 - d);
        w += dd <= 1 ? 3 : dd <= 3 ? 1 : 0;
      }
      return w;
    },
    dirVote(ds, hour) {
      const wd = parse(ds).getDay(), acc = { go: 0, back: 0 };
      for (const t of this.trips) {
        if (t.direction === 'both') continue;
        acc[t.direction] += this.wFor(t, wd, hour);
      }
      const best = acc.go >= acc.back ? 'go' : 'back';
      return acc[best] >= 3 ? best : null;
    },
    suggestDir() {
      const ds = this.newTrip.date || today();
      const hr = Number((this.newTrip.time || nowHM()).slice(0, 2));
      return this.dirVote(ds, hr) || (hr < this.settings.splitHour ? 'go' : 'back');
    },
    computeSuggestion(ds, hour) {
      if (!this.trips.length) return null;
      const wd = parse(ds).getDay(), groups = {};
      let total = 0;
      for (const t of this.trips) {
        const w = this.wFor(t, wd, hour);
        total += w;
        const k = t.vehicle + '|' + t.direction + '|' + t.kind;
        const g = groups[k] || (groups[k] = { w: 0, n: 0, hours: [], t });
        g.w += w; g.n++;
        if (t.time) g.hours.push(Number(t.time.slice(0, 2)) + Number(t.time.slice(3, 5)) / 60);
      }
      const best = Object.values(groups).sort((a, b) => b.w - a.w)[0];
      if (!best || best.w < 2) return null;
      const avg = best.hours.length ? best.hours.reduce((a, b) => a + b, 0) / best.hours.length : null;
      return {
        vehicle: best.t.vehicle, direction: best.t.direction, kind: best.t.kind,
        conf: Math.round(best.w / total * 100), n: best.n,
        expectedTime: avg != null ? fmtHour(avg) : ''
      };
    },
    quickAdd() {
      const s = this.quick;
      if (!s) return this.toast('لا توجد بيانات كافية للاقتراح بعد، سجّل بعض الرحلات أولاً', 'info');
      const v = this.vehicle(s.vehicle);
      if (v.subscription && this.remainingUnits < 1) return this.toast('رصيد الاشتراك منتهٍ', 'error');
      const dir = s.direction === 'both' && !v.subscription ? 'go' : s.direction;
      const rec = {
        id: uid(), date: today(), time: nowHM(), vehicle: s.vehicle, direction: dir, kind: s.kind,
        price: v.subscription ? 0 : this.defaultPriceFor(s.vehicle, s.kind), note: ''
      };
      if (this.trips.some(t => t.date === rec.date && t.vehicle === rec.vehicle && t.direction === rec.direction))
        return this.toast('هذه الرحلة مسجلة اليوم بالفعل', 'warning');
      this.trips = [...this.trips, rec];
      this.save();
      this.toast('تم تسجيل الرحلة المقترحة', 'success');
    },

    /* ---------- تسجيل الرحلات ---------- */
    blankTrip() {
      return { date: today(), time: nowHM(), vehicle: 'monorail', direction: this.suggestDir(), kind: 'work',
               price: this.defaultPriceFor('monorail', 'work'), note: '' };
    },
    autoDir() { this.manualDir = false; this.newTrip.direction = this.suggestDir(); },
    setDir(d) { this.newTrip.direction = d; this.manualDir = true; },
    onTime() { if (!this.manualDir) this.newTrip.direction = this.suggestDir(); },
    pickVehicle(id) {
      this.newTrip.vehicle = id;
      if (this.newTrip.direction === 'both' && id !== 'monorail') this.newTrip.direction = 'go';
      if (!this.manualPrice) this.newTrip.price = this.defaultPriceFor(id, this.newTrip.kind);
    },
    pickKind(id) {
      this.newTrip.kind = id;
      if (!this.manualPrice) this.newTrip.price = this.defaultPriceFor(this.newTrip.vehicle, id);
    },
    resetPrice() { this.manualPrice = false; this.newTrip.price = this.defaultPriceFor(this.newTrip.vehicle, this.newTrip.kind); },
    pickDate(d) {
      if (!isDate(d)) return;
      this.newTrip.date = d;
      this.selDay = d;
      if (!this.manualDir) this.newTrip.direction = this.suggestDir();
      this.buildCal();
    },
    selectDay(d) { if (d) this.pickDate(d); },
    addTrip() {
      const n = this.newTrip, v = this.vehicle(n.vehicle);
      if (!isDate(n.date)) return this.toast('اختر تاريخاً صالحاً', 'error');
      if (!v.subscription && (n.price === '' || n.price === null || isNaN(Number(n.price)) || Number(n.price) < 0))
        return this.toast('أدخل قيمة صحيحة للرحلة', 'error');
      if (n.direction === 'both' && n.vehicle !== 'monorail') return this.toast('ذهاب وعودة متاح للمونوريل فقط', 'error');

      const rec = {
        id: this.editing || uid(), date: n.date, time: /^\d{2}:\d{2}$/.test(n.time || '') ? n.time : nowHM(),
        vehicle: n.vehicle, direction: n.direction, kind: n.kind,
        price: v.subscription ? 0 : Number(n.price), note: (n.note || '').trim()
      };
      const doSave = () => {
        this.trips = this.editing ? this.trips.map(t => t.id === this.editing ? rec : t) : [...this.trips, rec];
        this.save();
        this.toast(this.editing ? 'تم تعديل الرحلة' : 'تم تسجيل الرحلة', 'success');
        if (this.conflicts.some(c => c.id === rec.id)) this.toast('تنبيه: هذا اليوم إجازة رسمية', 'warning');
        this.cancelEdit();
      };

      if (v.subscription && !this.editing && this.remainingUnits < this.legs(rec))
        return this.ask(`الرحلات المتبقية (${this.remainingUnits}) لا تكفي لهذه الرحلة. هل تريد التسجيل رغم ذلك؟`, doSave, true);

      const dup = this.trips.find(t => t.id !== this.editing && t.date === rec.date &&
                                       t.vehicle === rec.vehicle && t.direction === rec.direction);
      if (dup) {
        const merge = () => {
          if (rec.note) {
            this.trips = this.trips.map(t => t.id === dup.id
              ? { ...t, note: [t.note, rec.note].filter(Boolean).join(' · ') } : t);
          }
          this.save();
          this.toast('تم دمج الرحلة مع الموجودة', 'success');
          this.cancelEdit();
        };
        return this.ask('توجد رحلة مسجلة بنفس اليوم والوسيلة والاتجاه. هل تريد إضافتها مرة أخرى؟',
                        doSave, false, { label: 'دمج مع الموجودة', fn: merge });
      }
      doSave();
    },
    editTrip(t) {
      this.editing = t.id;
      this.manualPrice = true;
      this.manualDir = true;
      this.newTrip = {
        date: t.date, time: t.time || nowHM(), vehicle: t.vehicle, direction: t.direction, kind: t.kind,
        price: this.vehicle(t.vehicle).subscription ? this.unitCost : t.price, note: t.note || ''
      };
      this.go('trips');
    },
    cancelEdit() {
      this.editing = null; this.manualDir = false; this.manualPrice = false;
      this.newTrip = this.blankTrip();
    },
    askDelete(id) {
      this.ask('حذف هذه الرحلة نهائياً؟', () => {
        this.trips = this.trips.filter(t => t.id !== id);
        this.save();
        this.toast('تم حذف الرحلة', 'info');
      }, true);
    },

    /* ---------- القوالب المتكررة ---------- */
    toggleTplDay(i) {
      const d = this.tplDraft.days;
      this.tplDraft.days = d.includes(i) ? d.filter(x => x !== i) : [...d, i].sort();
    },
    addTemplate() {
      const name = (this.tplDraft.name || '').trim();
      if (!name) return this.toast('اكتب اسماً للقالب', 'error');
      if (!this.tplDraft.days.length) return this.toast('اختر يوماً واحداً على الأقل', 'error');
      const n = this.newTrip, v = this.vehicle(n.vehicle);
      this.templates = [...this.templates, {
        id: uid(), name, days: [...this.tplDraft.days].sort(),
        vehicle: n.vehicle,
        direction: n.direction === 'both' && n.vehicle !== 'monorail' ? 'go' : n.direction,
        kind: n.kind, price: v.subscription ? 0 : Number(n.price) || 0, note: n.note || ''
      }];
      this.tplDraft = { name: '', days: [0, 1, 2, 3, 4] };
      this.save();
      this.toast('تم حفظ القالب', 'success');
    },
    askDeleteTemplate(id) {
      this.ask('حذف هذا القالب؟', () => { this.templates = this.templates.filter(t => t.id !== id); this.save(); }, true);
    },
    applyTemplate(tpl) {
      const from = this.tplFrom, to = this.tplTo;
      if (!isDate(from) || !isDate(to) || from > to) return this.toast('حدد نطاقاً صحيحاً', 'error');
      if (diffDays(from, to) > 370) return this.toast('النطاق أطول من سنة', 'error');
      const hol = holidayMap(this.settings.holidays);
      const keys = new Set(this.trips.map(t => t.date + '|' + t.vehicle + '|' + t.direction));
      const v = this.vehicle(tpl.vehicle);
      const legs = tpl.direction === 'both' ? 2 : 1;
      let remaining = this.remainingUnits;
      const added = [], skip = { dup: 0, hol: 0, quota: 0 };

      for (let d = from; d <= to; d = addDays(d, 1)) {
        if (!tpl.days.includes(parse(d).getDay())) continue;
        if (this.tplSkipHol && hol[d]) { skip.hol++; continue; }
        const key = d + '|' + tpl.vehicle + '|' + tpl.direction;
        if (keys.has(key)) { skip.dup++; continue; }
        if (v.subscription) {
          if (remaining < legs) { skip.quota++; continue; }
          remaining -= legs;
        }
        keys.add(key);
        added.push({ id: uid(), date: d, time: '', vehicle: tpl.vehicle, direction: tpl.direction,
                     kind: tpl.kind, price: v.subscription ? 0 : tpl.price, note: tpl.note || '' });
      }
      if (!added.length) return this.toast(`لا توجد رحلات جديدة للإضافة (تخطي: ${skip.dup + skip.hol + skip.quota})`, 'warning');
      const msg = `سيتم إضافة ${added.length} رحلة. تخطّي ${skip.dup} مكررة و${skip.hol} في إجازات و${skip.quota} لعدم كفاية الرصيد. متابعة؟`;
      this.ask(msg, () => {
        this.trips = [...this.trips, ...added];
        this.save();
        this.toast(`تمت إضافة ${added.length} رحلة`, 'success');
      });
    },

    /* ---------- البحث والإحصاء (مرتبط بالكاش) ---------- */
    get filteredTrips() { return this.list; },

    /* ---------- التجميعات ---------- */
    computeAgg() {
      const t0 = today(), now = new Date();
      const wStart = addDays(t0, -now.getDay()), wEnd = addDays(wStart, 6);
      const mS = monthSpan(0);
      const hasSub = isDate(this.sub.startDate);
      const subEnd = hasSub ? addDays(this.sub.startDate, this.subCfg.days - 1) : '';
      const spans = [...this.sub.log, { type: this.sub.type, start: this.sub.startDate }]
        .filter(s => isDate(s.start) && SUB[s.type])
        .map(s => ({ type: s.type, from: s.start, to: addDays(s.start, SUB[s.type].days - 1) }));

      const periods = { day: { total: 0, go: 0, back: 0 }, week: { total: 0, go: 0, back: 0 }, month: { total: 0, go: 0, back: 0 } };
      const add = (o, c, g, b) => { o.total += c; o.go += g; o.back += b; };
      const split = { work: 0, personal: 0, family: 0, total: 0 };
      const bars = [], weeks = [0, 0, 0, 0, 0];
      for (let i = 6; i >= 0; i--) bars.push({ d: addDays(t0, -i), total: 0 });
      let used = 0;
      const usage = { monthly: 0, weekly: 0 };

      for (const t of this.trips) {
        const c = this.tripCost(t), g = this.goPart(t), b = this.backPart(t), d = t.date;
        const isSub = this.vehicle(t.vehicle).subscription;
        if (isSub && hasSub && d >= this.sub.startDate && d <= subEnd) used += this.legs(t);
        if (isSub) { const sp = spans.find(s => d >= s.from && d <= s.to); if (sp) usage[sp.type] += this.legs(t); }
        if (d === t0) add(periods.day, c, g, b);
        if (d >= wStart && d <= wEnd) add(periods.week, c, g, b);
        if (d >= mS.from && d <= mS.to) {
          add(periods.month, c, g, b);
          split[this.catOf(t)] += c; split.total += c;
          weeks[Math.min(4, Math.floor((parse(d).getDate() - 1) / 7))] += c;
        }
        const bi = bars.findIndex(x => x.d === d);
        if (bi >= 0) bars[bi].total += c;
      }
      const mx = Math.max(1, ...bars.map(x => x.total));
      const mw = Math.max(1, ...weeks);
      return {
        periods, monthSplit: split, usedUnits: used, usageByType: usage,
        weekBars: bars.map(x => ({ d: x.d, label: parse(x.d).toLocaleDateString(LOC, { weekday: 'short' }), total: x.total, h: Math.round(x.total / mx * 100) })),
        monthWeeks: weeks.map((v, i) => ({ label: (LANG === 'en' ? 'Week ' : 'أسبوع ') + (i + 1), total: v, h: Math.round(v / mw * 100) })),
        forecast: this.computeForecast()
      };
    },
    get mostUsedType() {
      const u = this.agg.usageByType;
      return u.weekly > u.monthly ? 'weekly' : u.monthly > u.weekly ? 'monthly' : this.sub.type;
    },
    get forecastUnitCost() {
      const t = this.mostUsedType;
      const price = t === this.sub.type ? (Number(this.sub.price) || 0) : (Number(this.sub.prices[t]) || 0);
      return price / SUB[t].trips;
    },
    workdays(from, to, hol) {
      let n = 0;
      for (let s = from; s <= to; s = addDays(s, 1)) {
        if (!this.settings.weekend.includes(parse(s).getDay()) && !hol[s]) n++;
      }
      return n;
    },
    computeForecast() {
      const hol = holidayMap(this.settings.holidays);
      const next = monthSpan(1);
      const nextWD = this.workdays(next.from, next.to, hol);
      const H = 60, from = addDays(today(), -(H - 1)), to = today();
      const recent = this.trips.filter(t => t.date >= from && t.date <= to);
      const elapsedWD = Math.max(1, this.workdays(from, to, hol));
      const fUnit = this.forecastUnitCost;
      const legCostF = t => this.vehicle(t.vehicle).subscription ? fUnit : (Number(t.price) || 0);
      const parts = {};
      for (const c of CAT_LIST) {
        const rs = recent.filter(t => this.catOf(t) === c);
        const legs = rs.reduce((s, t) => s + this.legs(t), 0);
        const cost = rs.reduce((s, t) => s + legCostF(t) * this.legs(t), 0);
        const avg = legs ? cost / legs : 0;
        const nextLegs = c === 'work' ? (legs / elapsedWD) * nextWD : (legs / H) * next.days;
        parts[c] = nextLegs * avg;
      }
      const holidays = Object.keys(hol).filter(d => d >= next.from && d <= next.to &&
                        !this.settings.weekend.includes(parse(d).getDay())).length;
      return { month: next.label, workDays: nextWD, holidays, subType: this.mostUsedType, parts,
               total: parts.work + parts.personal + parts.family };
    },
    get recentTrips() { return [...this.trips].sort((a, b) => b.date.localeCompare(a.date) || (b.time || '').localeCompare(a.time || '')).slice(0, 3); },
    get monthSplit() { return this.agg.monthSplit; },
    splitPct(c) { return this.monthSplit.total ? this.monthSplit[c] / this.monthSplit.total * 100 : 0; },

    /* ---------- تحليل الأنماط ---------- */
    computeAnalysis() {
      if (!this.trips.length) return null;
      const wd = [0, 0, 0, 0, 0, 0, 0], hr = Array(24).fill(0), veh = {}, kd = {}, dir = { go: 0, back: 0, both: 0 };
      let timed = 0;
      for (const t of this.trips) {
        wd[parse(t.date).getDay()] += this.legs(t);
        if (t.time) { hr[Number(t.time.slice(0, 2))]++; timed++; }
        veh[t.vehicle] = (veh[t.vehicle] || 0) + 1;
        kd[t.kind] = (kd[t.kind] || 0) + 1;
        dir[t.direction]++;
      }
      const top = o => Object.entries(o).sort((a, b) => b[1] - a[1])[0];
      const mxWd = Math.max(...wd), mxH = Math.max(...hr);
      const vTop = top(veh), kTop = top(kd), dTop = top(dir);
      return {
        total: this.trips.length, timed,
        peakDay: DAY_NAMES[wd.indexOf(mxWd)],
        peakHour: timed ? `${pad(hr.indexOf(mxH))}:00 - ${pad((hr.indexOf(mxH) + 1) % 24)}:00` : '—',
        topVehicle: this.vehicle(vTop[0]).name,
        topKind: this.kind(kTop[0]).name,
        topDir: DIRS[dTop[0]].label,
        weekdayBars: wd.map((v, i) => ({ label: DAY_NAMES[i], v, h: mxWd ? Math.round(v / mxWd * 100) : 0 }))
      };
    },

    /* ---------- الفترات والتقويم ---------- */
    get monthLabel() { return this.viewDate.toLocaleDateString(LOC, { month: 'long', year: 'numeric' }); },
    changeMonth(delta) {
      this.viewDate = new Date(this.viewDate.getFullYear(), this.viewDate.getMonth() + delta, 1);
      this.buildCal();
    },
    goToday() { this.viewDate = new Date(); this.selDay = today(); this.buildCal(); },
    buildCal() {
      const y = this.viewDate.getFullYear(), m = this.viewDate.getMonth();
      const first = new Date(y, m, 1).getDay(), count = new Date(y, m + 1, 0).getDate();
      const byDay = {};
      for (const t of this.trips) (byDay[t.date] ??= []).push(t.direction);
      const hol = holidayMap(this.settings.holidays);
      const cells = [];
      for (let i = 0; i < first; i++) cells.push({ key: 'e' + i, num: '', date: null, cls: '', dirs: [], hol: '' });
      const tday = today();
      for (let d = 1; d <= count; d++) {
        const ds = `${y}-${pad(m + 1)}-${pad(d)}`;
        const dirs = byDay[ds] || [];
        const legs = dirs.reduce((s, dd) => s + (dd === 'both' ? 2 : 1), 0);
        const dow = new Date(y, m, d).getDay();
        let cls = this.settings.weekend.includes(dow) ? 'wk ' : '';
        if (hol[ds]) cls += 'hol ';
        cls += legs === 0 ? '' : legs === 1 ? 'lv1 ' : legs === 2 ? 'lv2 ' : 'lv3 ';
        if (ds === tday) cls += 'today ';
        if (ds === this.selDay) cls += 'sel ';
        cells.push({ key: ds, num: d, date: ds, cls, dirs: dirs.slice(0, 3), hol: hol[ds] || '' });
      }
      this.cal = cells;
    },
    get selTrips() { return this.trips.filter(t => t.date === this.selDay).sort((a, b) => (a.time || '').localeCompare(b.time || '')); },
    get selTotal() { return this.selTrips.reduce((s, t) => s + this.tripCost(t), 0); },

    /* ---------- التنبيهات ---------- */
    get alerts() {
      const list = [];
      if (!isDate(this.sub.startDate)) list.push({ type: 'info', icon: 'bi-calendar-plus', text: 'حدد تاريخ بداية الاشتراك لحساب موعد الانتهاء' });
      if (this.expired) {
        list.push({ type: 'danger', icon: 'bi-x-octagon', text: 'انتهى الاشتراك، جدّده لمتابعة الرحلات', action: 'renew' });
      } else {
        if (this.daysLeft <= 3) {
          const carryNote = this.remainingUnits > 0 ? `، وسيُنقل رصيد ${this.remainingUnits} رحلة إن اخترت ذلك` : '';
          list.push({ type: 'warning', icon: 'bi-arrow-repeat', action: 'renew',
            text: `الاشتراك ينتهي خلال ${this.daysLeft} يوم، جهّز التجديد من ${this.formatDate(addDays(this.endDate, 1))}${carryNote}` });
        }
        if (this.remainingUnits <= this.settings.lowTrips)
          list.push({ type: 'warning', icon: 'bi-ticket-perforated', text: `تبقّت ${this.remainingUnits} رحلة فقط في الاشتراك` });
      }
      if (this.sub.price > 0 && this.dueAmount > 0)
        list.push({ type: 'warning', icon: 'bi-wallet2', text: `متبقٍ للدفع ${money(this.dueAmount)}` });
      if (this.conflicts.length)
        list.push({ type: 'danger', icon: 'bi-calendar-x', text: `${this.conflicts.length} رحلة مسجلة في أيام إجازة رسمية` });
      return list;
    },

    /* ---------- التقرير والمشاركة ---------- */
    get reportSpan() { return monthSpan(this.reportOffset); },
    get reportRows() {
      const r = this.reportSpan;
      return this.trips
        .filter(t => t.date >= r.from && t.date <= r.to)
        .sort((a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || ''))
        .map(t => ({
          id: t.id, date: t.date, time: t.time, vehicle: this.vehicle(t.vehicle).name,
          dir: DIRS[t.direction]?.label || '', cat: CATS[this.catOf(t)].label,
          catKey: this.catOf(t), cost: this.tripCost(t)
        }));
    },
    get reportTotals() {
      const o = { count: 0, total: 0, work: 0, personal: 0, family: 0 };
      for (const r of this.reportRows) { o.count++; o.total += r.cost; o[r.catKey] += r.cost; }
      return o;
    },
    printReport() { window.print(); },
    async shareReport() {
      const r = this.reportSpan, rows = this.reportRows, tot = this.reportTotals;
      const text = `تقرير مواصلات - ${r.label}\nالعمل: ${money(tot.work)}\nشخصي: ${money(tot.personal)}\n` +
                   `عائلي: ${money(tot.family)}\nالإجمالي: ${money(tot.total)} (${tot.count} رحلة)`;
      const esc = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const csv = '\uFEFF' + ['التاريخ', 'الوقت', 'الوسيلة', 'الاتجاه', 'الفئة', 'القيمة'].join(',') + '\n' +
        rows.map(x => [x.date, x.time, x.vehicle, x.dir, x.cat, x.cost].map(esc).join(',')).join('\n');
      const file = new File([csv], `mwasalati-${r.from}.csv`, { type: 'text/csv' });
      try {
        if (navigator.canShare && navigator.canShare({ files: [file] }))
          await navigator.share({ title: 'تقرير مواصلات', text, files: [file] });
        else if (navigator.share)
          await navigator.share({ title: 'تقرير مواصلات', text });
        else {
          await navigator.clipboard.writeText(text);
          this.toast('تم نسخ ملخص التقرير', 'success');
        }
      } catch (e) {
        if (e && e.name !== 'AbortError') this.toast('تعذرت المشاركة', 'error');
      }
    },

    /* ---------- التصدير والاستيراد ---------- */
    formatDate(d) {
      if (!isDate(d)) return '—';
      return parse(d).toLocaleDateString(LOC, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    },
    download(obj, filename) {
      const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
    exportData() {
      this.download({ app: 'mwasalati', version: VERSION, exportedAt: new Date().toISOString(), data: this.snapshot() },
                    `mwasalati-${today()}.json`);
      this.toast('تم تصدير البيانات في ملف واحد', 'success');
    },
    importData(ev) {
      const file = ev.target.files?.[0];
      ev.target.value = '';
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) return this.toast('الملف كبير جداً', 'error');
      const reader = new FileReader();
      reader.onload = () => {
        let obj;
        try { obj = JSON.parse(reader.result); }
        catch (e) { return this.toast('الملف ليس بصيغة JSON صالحة', 'error'); }
        const d = obj.data || obj;
        if (!d || typeof d !== 'object' || !d.sub || !Array.isArray(d.trips) || !Array.isArray(d.vehicles))
          return this.toast('ملف النسخة الاحتياطية غير صالح', 'error');
        if (obj.version && Number(obj.version) > VERSION)
          this.toast('الملف من إصدار أحدث، قد لا تُستورد بعض البيانات', 'warning');

        const vehicles = Array.isArray(d.vehicles) && d.vehicles.length ? d.vehicles : DEFAULT_VEHICLES;
        const vIds = new Map(vehicles.map(v => [v.id, v]));
        const kinds = Array.isArray(d.kinds) && d.kinds.length ? d.kinds : DEFAULT_KINDS;
        const kIds = new Set(kinds.map(k => k.id));
        let bad = 0;
        const trips = [];
        for (const t of d.trips) {
          const v = vIds.get(t && t.vehicle);
          const price = Number(t && t.price);
          if (!t || !isDate(t.date) || !v || !DIRS[t.direction] || (!v.subscription && (isNaN(price) || price < 0))) { bad++; continue; }
          trips.push({
            id: String(t.id || uid()), date: t.date,
            time: /^\d{2}:\d{2}$/.test(t.time || '') ? t.time : '',
            vehicle: t.vehicle, direction: t.direction,
            kind: kIds.has(t.kind) ? t.kind : 'other',
            price: v.subscription ? 0 : price, note: String(t.note || '')
          });
        }
        const cleaned = { ...d, vehicles, kinds, trips };
        this.ask(`استيراد ${trips.length} رحلة${bad ? ` وتخطي ${bad} غير صالحة` : ''} سيستبدل البيانات الحالية. متابعة؟`, () => {
          Object.assign(this, this.sanitize(cleaned));
          this.filters = { ...this.settings.lastFilters };
          this.newTrip = this.blankTrip();
          this.applyTheme();
          this.applyLang();
          this.save();
          this.toast('تم الاستيراد بنجاح', 'success');
        }, true);
      };
      reader.onerror = () => this.toast('تعذر قراءة الملف', 'error');
      reader.readAsText(file);
    },
    resetAll() {
      Object.assign(this, freshState());
      this.filters = { vehicles: [], dirs: [], kinds: [] };
      this.newTrip = this.blankTrip();
      this.cancelEdit();
      this.applyTheme();
      this.applyLang();
      this.save();
      this.toast('تمت إعادة الضبط', 'info');
    }
  };
}