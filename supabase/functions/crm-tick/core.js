// All Aspects CRM: server-side automation runner.
// Runs the CRM's own automation code (the same app.js the browser uses) once, without a screen.
// No imports: the caller supplies the app source, the database rows and the save/remove functions.

const TZ = 'Australia/Sydney';

/* ---------- Sydney clock: the CRM code reads "local" time, the server runs in UTC ---------- */
function makeClock(nowFn) {
  const RD = Date;
  const fmt = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
  const cache = new Map();
  const offMin = (t) => {
    if (!(t === t)) return 0;
    const k = Math.floor(t / 900000);
    let o = cache.get(k);
    if (o === undefined) {
      const p = {};
      for (const x of fmt.formatToParts(new RD(k * 900000))) p[x.type] = +x.value;
      o = Math.round((RD.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - k * 900000) / 60000);
      if (cache.size > 5000) cache.clear();
      cache.set(k, o);
    }
    return o;
  };
  const wallToUtc = (y, m, d, h, mi, s, ms) => {
    const w = RD.UTC(y, m, d, h, mi, s, ms);
    if (!(w === w)) return NaN;
    const o1 = offMin(w - 86400000), o2 = offMin(w + 86400000);
    if (o1 === o2) return w - o1 * 60000;
    const t1 = w - o1 * 60000, t2 = w - o2 * 60000;
    const v1 = offMin(t1) === o1, v2 = offMin(t2) === o2;
    if (v1 && v2) return Math.min(t1, t2);
    if (v1) return t1;
    if (v2) return t2;
    return t1;
  };
  const LOCAL = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)(?::(\d\d)(?:\.(\d{1,3}))?)?$/;
  const num = (v) => (v === undefined ? undefined : Number(v));
  class SD extends RD {
    constructor(...a) {
      if (a.length === 0) super(nowFn ? nowFn() : RD.now());
      else if (a.length === 1) {
        const v = a[0];
        const m = typeof v === 'string' ? v.match(LOCAL) : null;
        if (m) super(wallToUtc(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0), +((m[7] || '0') + '00').slice(0, 3)));
        else super(v instanceof RD ? v.getTime() : v);
      } else {
        let y = Number(a[0]);
        if (y >= 0 && y <= 99) y += 1900;
        super(wallToUtc(y, Number(a[1]), a[2] === undefined ? 1 : Number(a[2]), num(a[3]) || 0, num(a[4]) || 0, num(a[5]) || 0, num(a[6]) || 0));
      }
    }
    _w() { const t = super.getTime(); return new RD(t + offMin(t) * 60000); }
    getFullYear() { return this._w().getUTCFullYear(); }
    getMonth() { return this._w().getUTCMonth(); }
    getDate() { return this._w().getUTCDate(); }
    getDay() { return this._w().getUTCDay(); }
    getHours() { return this._w().getUTCHours(); }
    getMinutes() { return this._w().getUTCMinutes(); }
    getSeconds() { return this._w().getUTCSeconds(); }
    getMilliseconds() { return this._w().getUTCMilliseconds(); }
    getTimezoneOffset() { const t = super.getTime(); return t === t ? -offMin(t) : NaN; }
    _set(fn) {
      const t0 = super.getTime();
      if (!(t0 === t0)) return NaN;
      const w = this._w();
      fn(w);
      const t = wallToUtc(w.getUTCFullYear(), w.getUTCMonth(), w.getUTCDate(), w.getUTCHours(), w.getUTCMinutes(), w.getUTCSeconds(), w.getUTCMilliseconds());
      super.setTime(t);
      return t;
    }
    setFullYear(...a) { return this._set((w) => w.setUTCFullYear(...a)); }
    setMonth(...a) { return this._set((w) => w.setUTCMonth(...a)); }
    setDate(...a) { return this._set((w) => w.setUTCDate(...a)); }
    setHours(...a) { return this._set((w) => w.setUTCHours(...a)); }
    setMinutes(...a) { return this._set((w) => w.setUTCMinutes(...a)); }
    setSeconds(...a) { return this._set((w) => w.setUTCSeconds(...a)); }
    setMilliseconds(...a) { return this._set((w) => w.setUTCMilliseconds(...a)); }
    toLocaleDateString(l, o) { return super.toLocaleDateString(l, { timeZone: TZ, ...(o || {}) }); }
    toLocaleTimeString(l, o) { return super.toLocaleTimeString(l, { timeZone: TZ, ...(o || {}) }); }
    toLocaleString(l, o) { return super.toLocaleString(l, { timeZone: TZ, ...(o || {}) }); }
  }
  SD.now = () => (nowFn ? nowFn() : RD.now());
  SD.UTC = RD.UTC;
  SD.parse = (v) => new SD(v).getTime();
  const RI = Intl;
  const I2 = Object.create(RI);
  I2.DateTimeFormat = function (l, o) { return new RI.DateTimeFormat(l, { timeZone: TZ, ...(o || {}) }); };
  I2.DateTimeFormat.supportedLocalesOf = RI.DateTimeFormat.supportedLocalesOf;
  return { Date: SD, Intl: I2 };
}

/* ---------- a screen that isn't there: every element quietly accepts whatever the page does to it ---------- */
function makeEl() {
  const FALSE = new Set(['hidden', 'open', 'checked', 'disabled', 'isConnected', 'indeterminate', 'selected', 'paused', 'onLine']);
  const TEXT = new Set(['value', 'textContent', 'innerHTML', 'innerText', 'className', 'id', 'src', 'href', 'name', 'type', 'tagName', 'placeholder', 'title']);
  const NULLS = new Set(['parentElement', 'parentNode', 'nextElementSibling', 'previousElementSibling', 'firstChild', 'lastChild', 'firstElementChild', 'lastElementChild', 'offsetParent', 'activeElement', 'then', 'selectedOptions']);
  const classList = { add() {}, remove() {}, toggle() { return false; }, contains() { return false; }, replace() {} };
  const rect = { top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0, x: 0, y: 0 };
  const make = () => {
    const own = {};
    const f = function () {};
    const p = new Proxy(f, {
      get(_t, k) {
        if (k in own) return own[k];
        if (typeof k === 'symbol') { if (k === Symbol.toPrimitive) return () => ''; if (k === Symbol.iterator) return function* () {}; return undefined; }
        if (FALSE.has(k)) return false;
        if (TEXT.has(k)) return '';
        if (NULLS.has(k)) return k === 'selectedOptions' ? [] : null;
        if (k === 'dataset' || k === 'style') return (own[k] = {});
        if (k === 'classList') return classList;
        if (k === 'children' || k === 'options' || k === 'files' || k === 'childNodes' || k === 'elements') return [];
        if (k === 'length' || k === 'selectedIndex' || /^(scroll|client|offset)(Top|Left|Width|Height)$/.test(k)) return 0;
        if (k === 'querySelectorAll' || k === 'getElementsByTagName' || k === 'getElementsByClassName') return () => [];
        if (k === 'getBoundingClientRect') return () => rect;
        if (k === 'getAttribute') return () => null;
        if (k === 'hasAttribute' || k === 'matches' || k === 'contains' || k === 'reportValidity' || k === 'checkValidity') return () => false;
        if (k === 'querySelector' || k === 'closest' || k === 'getElementById' || k === 'createElement' || k === 'cloneNode' || k === 'appendChild' || k === 'insertBefore' || k === 'createTextNode') return () => make();
        return (own[k] = make());
      },
      set(_t, k, v) { own[k] = v; return true; },
      has() { return true; },
      apply() { return undefined; },
    });
    return p;
  };
  return make;
}

const clone = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));

/**
 * Run one pass of the CRM's automations.
 * src: the CRM's app.js text. rows: [{col,id,data}] every row of the docs table.
 * save(col,id,data) and remove(col,id): write-through to the database (may be async).
 */
export async function runTick({ src, rows, save, remove, origin, now, log }) {
  const t0 = Date.now();
  const say = log || (() => {});
  if (typeof src !== 'string' || src.indexOf('window.__crm=') < 0 || src.indexOf('window.__SERVER') < 0) throw new Error('This copy of the CRM does not have the server hooks. Upload the latest CRM update first.');
  const clock = makeClock(now ? () => now : null);
  const make = makeEl();
  const store = new Map();
  const colMap = (c) => { let m = store.get(c); if (!m) { m = new Map(); store.set(c, m); } return m; };
  for (const r of rows) colMap(r.col).set(r.id, r.data || {});
  const subs = new Map(), docSubs = new Map();
  const snapCol = (c) => ({ docs: [...colMap(c)].map(([id, data]) => ({ id, data: () => data })) });
  const snapDoc = (c, id) => { const d = colMap(c).get(id); return { exists: d !== undefined, id, data: () => d }; };
  const emit = (c, id) => {
    if (!(c === 'settings' && id !== 'main')) for (const f of subs.get(c) || []) { try { f(snapCol(c)); } catch (e) { say('sub ' + c + ': ' + (e && e.message)); } }
    for (const f of docSubs.get(c + '/' + id) || []) { try { f(snapDoc(c, id)); } catch (e) { say('docsub: ' + (e && e.message)); } }
  };
  const pending = new Set();
  const stats = { saved: 0, removed: 0, byCol: {}, errors: [] };
  const track = (p) => { pending.add(p); p.then(() => pending.delete(p), () => pending.delete(p)); return p; };
  const bump = (c) => { stats.byCol[c] = (stats.byCol[c] || 0) + 1; };
  const split = (path) => { const i = path.indexOf('/'); return [path.slice(0, i), path.slice(i + 1)]; };
  const db = {
    doc(path) {
      const [c, id] = split(String(path));
      return {
        async get() { return snapDoc(c, id); },
        set(v) { const d = clone(v) || {}; colMap(c).set(id, d); emit(c, id); stats.saved++; bump(c); return track(Promise.resolve().then(() => save(c, id, d)).catch((e) => { stats.errors.push('save ' + c + '/' + id + ': ' + (e && e.message)); throw e; })); },
        update(v) { const old = colMap(c).get(id); if (old === undefined) return Promise.reject(new Error('missing ' + path)); const d = { ...old, ...clone(v) }; colMap(c).set(id, d); emit(c, id); stats.saved++; bump(c); return track(Promise.resolve().then(() => save(c, id, d)).catch((e) => { stats.errors.push('save ' + c + '/' + id + ': ' + (e && e.message)); throw e; })); },
        delete() { const had = colMap(c).delete(id); if (had) emit(c, id); stats.removed++; return track(Promise.resolve().then(() => remove(c, id)).catch((e) => { stats.errors.push('remove ' + c + '/' + id + ': ' + (e && e.message)); throw e; })); },
        onSnapshot(ok) { const k = c + '/' + id; if (!docSubs.has(k)) docSubs.set(k, []); docSubs.get(k).push(ok); Promise.resolve().then(() => ok(snapDoc(c, id))); return () => {}; },
      };
    },
    collection(c) {
      return {
        onSnapshot(ok) { if (!subs.has(c)) subs.set(c, []); subs.get(c).push(ok); Promise.resolve().then(() => ok(snapCol(c))); return () => {}; },
        doc(id) { return db.doc(c + '/' + id); },
        async get() { return snapCol(c); },
      };
    },
  };
  const timers = new Set();
  const sT = (f, ms, ...a) => { const h = setTimeout(() => { timers.delete(h); try { f(...a); } catch (e) { say('timer: ' + (e && e.message)); } }, ms); timers.add(h); return h; };
  const cT = (h) => { timers.delete(h); clearTimeout(h); };
  const site = origin || 'https://crm.allaspectslandscape.com.au';
  const location = { hash: '#home', href: site + '/', origin: site, pathname: '/', search: '', reload() {}, replace() {}, assign() {} };
  const localStorage = { getItem: (k) => (k === 'aal_dev' ? 'server' : null), setItem() {}, removeItem() {} };
  const navigator = { userAgent: 'crm-server', onLine: true, clipboard: { writeText: async () => {} } };
  const document = make();
  const claude = { use: async (what) => { if (what === 'db') return db; throw new Error('not available on the server: ' + what); } };
  const window = {
    __SERVER: true, claude, aalHost: { role: 'owner', server: true }, location, localStorage, navigator, document,
    addEventListener() {}, removeEventListener() {}, scrollTo() {}, scrollY: 0, innerWidth: 1280, innerHeight: 800,
    matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }), getComputedStyle: () => make(), requestAnimationFrame: () => 0, open() {}, print() {},
  };
  const cons = { log() {}, info() {}, debug() {}, warn: (...a) => say('warn: ' + a.map((x) => (x && x.message) || String(x)).join(' ')), error: (...a) => say('error: ' + a.map((x) => (x && x.message) || String(x)).join(' ')) };
  const noFetch = () => Promise.reject(new Error('no network on the server runner'));
  const names = ['Date', 'Intl', 'document', 'window', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'location', 'localStorage', 'navigator', 'addEventListener', 'claude', 'console', 'Option', 'qrcode', 'fetch', 'FileReader', 'File', 'confirm', 'alert', 'prompt', 'self'];
  const vals = [clock.Date, clock.Intl, document, window, sT, cT, () => 0, () => {}, location, localStorage, navigator, () => {}, claude, cons, function () {}, undefined, noFetch, function () {}, function () {}, () => false, () => {}, () => null, window];
  try {
    new Function(...names, src)(...vals);
    const crm = window.__crm;
    if (!crm) throw new Error('CRM hooks did not load');
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    for (let i = 0; i < 200 && !crm.ready(); i++) await wait(10);
    if (!crm.ready()) throw new Error('CRM data did not finish loading');
    const settle = async () => { for (let quiet = 0, i = 0; quiet < 2 && i < 400; i++) { if (pending.size) { quiet = 0; await Promise.allSettled([...pending]); } else { quiet++; await wait(5); } } };
    try { crm.sweep(); } catch (e) { stats.errors.push('sweep: ' + (e && e.message)); }
    await settle();
    await crm.runAutos();
    try { await crm.tsRemind(); } catch (e) { stats.errors.push('tsRemind: ' + (e && e.message)); }
    for (let quiet = 0, i = 0; quiet < 3 && i < 400; i++) { if (pending.size) { quiet = 0; await Promise.allSettled([...pending]); } else { quiet++; await wait(25); } }
  } finally {
    for (const h of timers) clearTimeout(h);
    timers.clear();
  }
  return { ok: true, ms: Date.now() - t0, rows: rows.length, saved: stats.saved, removed: stats.removed, byCol: stats.byCol, errors: stats.errors };
}

export const _test = { makeClock };
