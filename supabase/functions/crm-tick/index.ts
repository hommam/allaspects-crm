// @ts-nocheck
// All Aspects CRM: runs the CRM's automations on the server every minute.
// Paste this whole file as the code of an Edge Function named crm-tick.
import { createClient } from 'npm:@supabase/supabase-js@2';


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
async function runTick({ src, rows, save, remove, origin, now, log }) {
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


/* ---------- Supabase Edge Function wrapper ---------- */
const SITE = (Deno.env.get('CRM_SITE_URL') || 'https://crm.allaspectslandscape.com.au').replace(/\/+$/, '');
let appCache = { src: '', at: 0 };
async function appSrc() {
  if (appCache.src && Date.now() - appCache.at < 5 * 60000) return appCache.src;
  const r = await fetch(SITE + '/app.js?server=' + Math.floor(Date.now() / 300000));
  if (!r.ok) throw new Error('Could not read the CRM code from ' + SITE + '/app.js (' + r.status + ')');
  appCache = { src: await r.text(), at: Date.now() };
  return appCache.src;
}
function adminKey() {
  try {
    const k = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}');
    const pick = (v) => (typeof v === 'string' ? v : v && (v.api_key || v.key || v.value || v.secret));
    const d = pick(k.default) || pick(Object.values(k)[0]);
    if (d) return d;
  } catch (_e) { /* fall through */ }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
}
const json = (o, status) => new Response(JSON.stringify(o), { status: status || 200, headers: { 'content-type': 'application/json' } });


/* ---------- real email sending (Resend) ---------- */
const escH = (t) => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function mailHtml(text, biz, main) {
  main = main || {};
  const F = 'font-family:Arial,Helvetica,sans-serif';
  const site = String((typeof Deno !== 'undefined' && Deno.env.get('CRM_SITE_URL')) || 'https://crm.allaspectslandscape.com.au').replace(/\/+$/, '');
  const link = (u, label) => '<a href="' + u + '" style="color:#12411c">' + (label || u) + '</a>';
  const button = (u, label) => '<a class="aal-btn" href="' + u + '" style="display:inline-block;background:#12411c;color:#ffffff;font-weight:bold;text-decoration:none;padding:12px 20px;border-radius:8px;' + F + ';font-size:16px">' + label + '</a>';
  const btnLabel = (u) => /\/q\?[A-Za-z0-9_-]+$/.test(u) ? 'View and accept your estimate' : /\/b\?[A-Za-z0-9_-]+$/.test(u) ? 'Book your quote visit' : /\/(f|_blob)\/[A-Za-z0-9_-]+$/.test(u) ? 'Open the PDF' : '';
  const URL_RE = /(https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"])/g;
  let raw = String(text == null ? '' : text).replace(/\r\n?/g, '\n').replace(/\s+$/, '');
  let signoff = '', name = '';
  const m = raw.match(/(?:^|[\s.!?])((Cheers|Thanks|Thank you|Kind regards|Regards|Warm regards),?)[ \t]*\n?[ \t]*([A-Z][a-z]+)\.?$/);
  if (m) { signoff = m[2] + ','; name = m[3]; raw = raw.slice(0, raw.length - m[0].length + (/^[\s.!?]/.test(m[0]) ? 1 : 0)).replace(/\s+$/, ''); }
  if (!m) {
    const parts = raw.split(/\n{2,}/), last = (parts[parts.length - 1] || '').split('\n').map((x) => x.trim());
    const bizL = String(biz || '').toLowerCase();
    if (parts.length > 1 && /^(Cheers|Thanks|Thank you|Kind regards|Regards|Warm regards),?$/i.test(last[0]) && last.length <= 4 &&
      last.slice(1).every((x) => x.toLowerCase() === bizL || /^[+\d][\d\s()+-]{6,}$/.test(x) || /^[A-Z][a-z]+$/.test(x))) {
      signoff = 'Cheers,'; parts.pop(); raw = parts.join('\n\n');
    }
  }
  if (!name) name = String(main.owner || 'Harry');
  const para = (h, mb) => '<p style="margin:0 0 ' + (mb || 16) + 'px">' + h + '</p>';
  const blocks = raw.split(/\n{2,}/).map((blk) => blk.split('\n').map((line) => {
    const urls = line.match(URL_RE) || [];
    if (urls.length === 1 && btnLabel(urls[0])) {
      const lead = line.replace(urls[0], '').trim();
      if (!lead || (lead.length <= 70 && /[:\-–]$/.test(lead))) { const ctx = (lead + ' ' + raw).toLowerCase(); const lab = btnLabel(urls[0]); return { btn: button(escH(urls[0]), lab !== 'Open the PDF' ? lab : /invoice/.test(ctx) ? 'View your invoice' : /estimate|quote/.test(ctx) ? 'View your estimate' : lab) }; }
    }
    return { txt: escH(line).replace(URL_RE, (u) => link(u)) };
  }));
  let body = '';
  for (const lines of blocks) {
    let buf = [];
    const flush = () => { if (buf.length) { body += para(buf.join('<br>')); buf = []; } };
    for (const l of lines) { if (l.btn) { flush(); body += para(l.btn, 18); } else if (l.txt.trim()) buf.push(l.txt); }
    flush();
  }
  if (signoff) body += para(escH(signoff), 4);
  const phone = String(main.phone || '').trim(), email = cleanAddr(main.email), abn = String(main.abn || '').replace(/\D/g, '');
  const abnTxt = abn.length === 11 ? abn.replace(/^(\d\d)(\d{3})(\d{3})(\d{3})$/, '$1 $2 $3 $4') : abn;
  const web = String(main.website || 'allaspectslandscape.com.au').replace(/^https?:\/\//, '').replace(/\/+$/, '');
  const row = (h) => '<div>' + h + '</div>';
  const a2 = (href, label) => '<a href="' + escH(href) + '" style="color:#12411c;text-decoration:none">' + escH(label) + '</a>';
  const sig = '<table class="aal-rule" role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:14px;border-top:2px solid #4fb849"><tr>' +
    '<td style="padding:14px 16px 0 0;vertical-align:top"><img src="' + site + '/logo.png" alt="' + escH(biz) + '" width="92" style="display:block;border:0"></td>' +
    '<td style="padding:14px 0 0 0;vertical-align:top;' + F + ';font-size:14px;line-height:1.5;color:#17241a">' +
    '<div style="font-size:16px;font-weight:bold;color:#17241a">' + escH(name) + '</div>' + '<div style="color:#17241a"><span style="color:#17241a">' + escH(biz) + '</span></div>' +
    (phone ? row(a2('tel:' + phone.replace(/[^\d+]/g, ''), phone)) : '') + (email ? row(a2('mailto:' + email, email)) : '') + (web ? row(a2('https://' + web, web)) : '') +
    (abnTxt ? '<div class="aal-sub" style="font-size:12px;color:#3a463d;margin-top:4px">ABN ' + escH(abnTxt) + '</div>' : '') + '</td></tr></table>';
  // Dark mode: phones and mail apps set to dark get a dark background with light text instead of a white block.
  // Apps that ignore this (some Gmail and Outlook versions) recolour the light version themselves, which also reads fine.
  const dark = '.aal-bg{background:#101510!important}.aal-t,.aal-t p,.aal-t td,.aal-t div,.aal-t span{color:#e8efe6!important}.aal-t a{color:#8fdc8a!important}.aal-t a.aal-btn{background:#4fb849!important;color:#0b1f0e!important}.aal-sub{color:#b7c4b3!important}.aal-rule{border-top-color:#4fb849!important}';
  const css = ':root{color-scheme:light dark;supported-color-schemes:light dark}@media (prefers-color-scheme:dark){' + dark + '}' + dark.replace(/\.aal-/g, '[data-ogsc] .aal-').replace(/\[data-ogsc\] \.aal-bg\{/, '[data-ogsb] .aal-bg{');
  return '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><style>' + css + '</style></head><body class="aal-bg" style="margin:0;padding:0;background:#ffffff">' +
    '<div class="aal-bg aal-t" style="max-width:640px;margin:0;padding:20px 16px;' + F + ';font-size:16px;line-height:1.55;color:#17241a;background:#ffffff;text-align:left">' +
    body + sig + '</div></body></html>';
}
const cleanAddr = (a) => { const m = String(a || '').trim(); return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(m) ? m : ''; };
async function getDoc(sb, col, id) { const { data } = await sb.from('docs').select('data').eq('col', col).eq('id', id).maybeSingle(); return (data && data.data) || null; }
async function putDoc(sb, col, id, data) { const { error } = await sb.from('docs').upsert({ col, id, data, updated_at: new Date().toISOString() }, { onConflict: 'col,id' }); if (error) throw new Error(error.message); }
async function resendPost(key, payload, idem) {
  try {
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', 'Idempotency-Key': idem }, body: JSON.stringify(payload) });
    let j = {}; try { j = await r.json(); } catch (_e) { /* no body */ }
    if (r.ok && j.id) return { ok: true, id: j.id };
    return { ok: false, retry: r.status === 429 || r.status >= 500, error: String(j.message || j.error || j.name || ('email service replied ' + r.status)).slice(0, 220) };
  } catch (e) { return { ok: false, retry: true, error: 'could not reach the email service: ' + String((e && e.message) || e).slice(0, 160) }; }
}
// when replies are set to come into the CRM, each email's reply address carries the client's id (reply+c<id>@...) so the answer lands on the right record
const tagReply = (addr, cid) => { const id = String(cid || ''); if (!id || !/^[A-Za-z0-9_-]{1,40}$/.test(id) || !addr.includes('@') || addr.split('@')[0].includes('+')) return addr; const i = addr.lastIndexOf('@'); return addr.slice(0, i) + '+c' + id + addr.slice(i); };
async function sendMail(sb) {
  const out = { sent: 0, test: 0, failed: 0, waiting: 0 };
  const cfg = (await getDoc(sb, 'settings', 'mail')) || {};
  const mode = cfg.mode === 'live' || cfg.mode === 'test' ? cfg.mode : 'off';
  const req = await getDoc(sb, 'settings', 'mailtest');
  const stat = (await getDoc(sb, 'settings', 'mailstat')) || {};
  const wantTest = !!(req && req.at && (!stat.lastTest || stat.lastTest.reqAt !== req.at));
  if (mode === 'off' && !wantTest) return { ...out, mode };
  const main = (await getDoc(sb, 'settings', 'main')) || {};
  const biz = String(main.biz || 'All Aspects Landscapes').replace(/[<>"\r\n]/g, '');
  const from = cleanAddr(cfg.from) || cleanAddr(main.email);
  const replyTo = cleanAddr(cfg.replyTo) || cleanAddr(main.email) || from;
  const testTo = cleanAddr(cfg.testTo) || cleanAddr(main.email);
  const key = Deno.env.get('RESEND_API_KEY') || '';
  const now = Date.now();
  let dirty = false;
  const problem = (m) => { stat.lastError = m; stat.lastErrorAt = Date.now(); dirty = true; };
  const setup = !key ? 'The email service key (RESEND_API_KEY) has not been added to the function yet.' : !from ? 'No "send from" email address is set.' : '';
  if (wantTest) {
    let r = { ok: false, error: setup || (!testTo ? 'No test address is set.' : '') };
    if (!r.error) {
      const text = 'This is a test email from your CRM.\n\nIf you are reading this, real email sending works.\n\nSent ' + new Date().toLocaleString('en-AU', { timeZone: 'Australia/Sydney' }) + ' Sydney time.';
      r = await resendPost(key, { from: biz + ' <' + from + '>', to: [testTo], reply_to: replyTo, subject: 'Test email from your CRM', text, html: mailHtml(text, biz, main) }, 'crm-test-' + req.at);
    }
    stat.lastTest = { reqAt: req.at, at: Date.now(), ok: !!r.ok, to: testTo, from, error: r.ok ? '' : r.error };
    dirty = true;
  }
  if (mode !== 'off') {
    if (setup) problem(setup);
    else if (mode === 'test' && !testTo) problem('Test mode is on but no test address is set.');
    else {
      const since = Number(cfg.since) || now;
      const { data, error } = await sb.from('docs').select('col,id,data').eq('col', 'acts').gte('updated_at', new Date(now - 36 * 3600e3).toISOString());
      if (error) throw new Error('reading emails to send: ' + error.message);
      const due = (data || []).filter((r) => { const a = r.data || {}; const m = a.mail;
        if (a.type !== 'email' || a.dir !== 'out' || !(a.ts >= since) || now - a.ts > 36 * 3600e3) return false;
        return !m || (m.status === 'retry' && now - (m.at || 0) > 55000); }).sort((x, y) => x.data.ts - y.data.ts);
      out.waiting = Math.max(0, due.length - 15);
      for (const row of due.slice(0, 15)) {
        const a = row.data; const tries = ((a.mail && a.mail.tries) || 0) + 1;
        const c = a.contactId ? await getDoc(sb, 'contacts', a.contactId) : null;
        const real = cleanAddr(c && c.email);
        let res; let to = mode === 'test' ? testTo : real; const missing = [];
        if (!c) res = { ok: false, error: 'the client record no longer exists' };
        else if (!real) res = { ok: false, error: 'the client has no valid email address' };
        else if (c.dnd) res = { ok: false, error: 'the client is marked do not contact' };
        else {
          const want = (a.attachments || (a.attachment ? [a.attachment] : [])).filter((x) => x && x.id).slice(0, 8);
          const atts = []; let bytes = 0;
          for (const x of want) {
            const nm = String(x.name || 'attachment').replace(/[\\/:*?"<>|\r\n]/g, ' ').slice(0, 120);
            try {
              const { data: blob, error: de } = await sb.storage.from('crm-files').download(String(x.id));
              if (de || !blob) throw new Error('missing');
              const buf = new Uint8Array(await blob.arrayBuffer()); bytes += buf.length;
              if (!buf.length || bytes > 18 * 1024 * 1024) throw new Error('too big');
              let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
              atts.push({ filename: nm, content: btoa(bin) });
            } catch (_e) { missing.push(nm); }
          }
          const subject = String(a.subject || ('Message from ' + biz)).replace(/[\r\n]+/g, ' ').slice(0, 240);
          const text = String(a.text || '') + (mode === 'test' ? '\n\n(Test mode: this email was meant for ' + real + ' and was sent to you instead.)' : '');
          const payload = { from: biz + ' <' + from + '>', to: [to], reply_to: tagReply(replyTo, cleanAddr(cfg.replyTo) ? a.contactId : ''), subject: (mode === 'test' ? '[TEST] ' : '') + subject, text, html: mailHtml(text, biz, main) };
          if (atts.length) payload.attachments = atts;
          res = await resendPost(key, payload, 'crm-' + row.id + '-' + mode);
        }
        const mail = res.ok ? { status: mode === 'test' ? 'test' : 'sent', id: res.id, at: Date.now(), to, tries, ...(missing.length ? { missing } : {}) }
          : res.retry && tries < 3 ? { status: 'retry', at: Date.now(), tries, error: res.error }
          : { status: 'failed', at: Date.now(), tries, error: res.error };
        const fresh = await getDoc(sb, 'acts', row.id);
        if (fresh) await putDoc(sb, 'acts', row.id, { ...fresh, mail });
        if (res.ok) { if (mode === 'test') out.test++; else out.sent++; if (missing.length) problem('An email went without these files because they are not stored on the live CRM: ' + missing.join(', ')); } else if (mail.status === 'failed') { out.failed++; problem(res.error); } else out.waiting++;
      }
      if (out.sent || out.test) { stat.lastSentAt = Date.now(); dirty = true;  }
    }
  }
  if (dirty) await putDoc(sb, 'settings', 'mailstat', { ...stat, at: Date.now() });
  return { ...out, mode };
}

/* ---------- results to Meta: tells Meta which Facebook and Instagram leads were good and which became jobs ----------
   Settings > Results sent to Meta: off, practice (writes down what would be sent, sends nothing) or live.
   Only people who filled in the website form after it was switched on, and came from Facebook or Instagram. Never anyone
   moved in from older records, never anyone on Do not disturb, and never anyone who asked to be left out (noMeta).
   Needs the function secret META_CAPI_TOKEN. Nothing leaves unless this is the live CRM with the key added and live chosen.
   Meta's own "test events" still count in the ad account, so practice mode never contacts Meta at all. */
const META_PIXEL = '24892850520304906', META_URL = 'https://graph.facebook.com/v26.0/' + META_PIXEL + '/events', META_LIVE_DB = 'orlrhlsvsnstbabqwsmg';
const META_HOLD = 30 * 60000, META_TEST_HOLD = 2 * 60000, META_MAX_AGE = 6.5 * 864e5; // half an hour to fix a slip (2 minutes on the test CRM); Meta refuses anything over 7 days old
const fbNum = (v) => (/^fb\.\d\.\d{10,13}\.[A-Za-z0-9_.-]{1,500}$/.test(String(v || '')) ? String(v) : '');
function metaPhone(p) { let d = String(p || '').replace(/\D/g, '').replace(/^0011/, ''); if (/^0\d{9}$/.test(d)) d = '61' + d.slice(1); else if (/^4\d{8}$/.test(d)) d = '61' + d; d = d.replace(/^610/, '61').replace(/^0+/, ''); return d.length >= 10 && d.length <= 15 ? d : ''; }
const sha = async (t) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, '0')).join('');
const metaTotal = (r) => { const it = r && Array.isArray(r.items) && r.items.length ? r.items : r && r.price ? [{ qty: 1, price: r.price }] : []; return Math.round(it.reduce((s, x) => s + (+x.qty || 0) * (+x.price || 0), 0) * 100) / 100; };
/* what there is to tell Meta right now: one "good" and one "won" at most for each lead */
function metaFacts(rows, since, now) {
  const people = new Map(), jobs = new Map(), quotes = new Map(), out = [], add = (m, r) => { const k = r.data && r.data.contactId; if (!people.has(k)) return; const a = m.get(k); if (a) a.push({ id: r.id, ...r.data }); else m.set(k, [{ id: r.id, ...r.data }]); };
  for (const r of rows) { const c = r.data || {}; if (r.col === 'contacts' && since > 0 && c.created >= since && c.web && c.web.meta === true && c.web.at >= since && !c.imported && !c.dnd && !c.noMeta && !['lost', 'outside'].includes(c.stage)) people.set(r.id, c); }
  if (!people.size) return out;
  for (const r of rows) { if (r.col === 'bookings') add(jobs, r); else if (r.col === 'quotes') add(quotes, r); }
  for (const [cid, c] of people) {
    const live = (jobs.get(cid) || []).filter((b) => !b.visit && !b.planId && b.status !== 'cancelled' && b.status !== 'noshow').sort((a, b) => (a.created || 0) - (b.created || 0));
    const yes = (quotes.get(cid) || []).filter((q) => q.status === 'approved' || (q.status === 'converted' && live.length)).sort((a, b) => (b.approvedAt || b.sentAt || b.created || 0) - (a.approvedAt || a.sentAt || a.created || 0));
    const won = live.length > 0 || yes.length > 0;
    if (c.score === 'green') out.push({ id: cid + '_good', kind: 'good', cid, c, at: c.scoreBy === 'web' ? c.web.at : 0 });
    if (won) {
      const q = (live[0] && yes.find((x) => x.id === live[0].quoteId)) || yes[0], times = [live[0] && live[0].created, q && q.approvedAt].filter((t) => t >= c.web.at && t <= now);
      out.push({ id: cid + '_won', kind: 'won', cid, c, at: times.length ? Math.min(...times) : 0, value: metaTotal(q) || Math.round(live.reduce((s, b) => s + metaTotal(b), 0) * 100) / 100 });
    }
  }
  return out;
}
async function metaEvent(f, at) {
  const em = cleanAddr(f.c.email).toLowerCase(), ph = metaPhone(f.c.phone), w = f.c.web, fbc = fbNum(w.fbc), fbp = fbNum(w.fbp), u = {}, shared = [];
  if (em) { u.em = [await sha(em)]; shared.push('email'); } if (ph) { u.ph = [await sha(ph)]; shared.push('mobile'); } if (fbc) { u.fbc = fbc; shared.push('click'); } if (fbp) { u.fbp = fbp; shared.push('browser'); }
  const e = { event_name: f.kind === 'won' ? 'Purchase' : 'QualifiedLead', event_time: Math.floor(at / 1000), event_id: 'crm-' + f.id, action_source: f.kind === 'won' ? 'other' : 'system_generated', user_data: u, original_event_data: { event_name: 'Lead', event_time: Math.floor(w.at / 1000) } };
  if (f.kind === 'won') e.custom_data = { currency: 'AUD', value: f.value };
  return { e, shared };
}
async function metaPost(token, e) {
  const safe = (t) => String(t || '').split(token).join('(key)').slice(0, 220);
  try {
    const r = await fetch(META_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: [e], access_token: token }) });
    let j = {}; try { j = await r.json(); } catch (_e) { /* no body */ }
    if (r.ok && +j.events_received === 1) return { ok: true };
    return { ok: false, error: safe((j.error && (j.error.error_user_msg || j.error.message)) || 'Meta replied ' + r.status) };
  } catch (x) { return { ok: false, error: 'could not reach Meta: ' + safe((x && x.message) || x) }; }
}
async function sendMeta(sb, rows, now = Date.now()) {
  const doc = (col, id) => { const r = rows.find((x) => x.col === col && x.id === id); return (r && r.data) || null; };
  const cfg = doc('settings', 'meta') || {}, mode = cfg.mode === 'live' || cfg.mode === 'test' ? cfg.mode : 'off';
  const out = { mode, sent: 0, practice: 0, waiting: 0, failed: 0 };
  if (mode === 'off') return out;
  const liveDb = String(Deno.env.get('SUPABASE_URL') || '').includes(META_LIVE_DB), real = mode === 'live' && liveDb, hold = liveDb ? META_HOLD : META_TEST_HOLD, token = Deno.env.get('META_CAPI_TOKEN') || '';
  const log = new Map(rows.filter((r) => r.col === 'metalog').map((r) => [r.id, r.data || {}])), facts = metaFacts(rows, +cfg.since || 0, now), have = new Set(facts.map((f) => f.id));
  let problem = '';
  if (real && !token) problem = 'The Meta key (META_CAPI_TOKEN) has not been added to the server yet, so nothing is being sent.';
  // it stopped being true before it went (the job was cancelled, the lead was marked not a fit): drop it
  for (const [id, l] of log) if ((l.status === 'hold' || l.status === 'retry') && !have.has(id)) await sb.from('docs').delete().eq('col', 'metalog').eq('id', id);
  const open = facts.filter((f) => { const l = log.get(f.id); return !l || l.status === 'hold' || l.status === 'retry'; });
  for (const f of open.slice(0, 200)) {
    const l = log.get(f.id);
    const at = (l && l.at) || f.at || now, seen = (l && l.seen) || now, base = { contactId: f.cid, kind: f.kind, at, seen, ...(f.kind === 'won' ? { value: f.value } : {}) };
    const save = (x) => putDoc(sb, 'metalog', f.id, { ...base, ...x });
    if (now - at > META_MAX_AGE) { out.failed++; await save({ status: 'skipped', done: now, why: f.kind === 'won' && !(f.value > 0) ? 'no price was saved on the job' : 'too old for Meta to accept' + (l && l.why ? ' (' + l.why + ')' : '') }); continue; }
    const noPrice = f.kind === 'won' && !(f.value > 0);
    if (!l || now - seen < hold || noPrice) { out.waiting++; const why = noPrice ? 'waiting for a price on the job' : ''; if (!l || (l.why || '') !== why || l.value !== base.value) await save({ status: 'hold', due: seen + hold, ...(why ? { why } : {}) }); continue; }
    if (l.status === 'retry' && now < (l.next || 0)) { out.waiting++; continue; }
    const { e, shared } = await metaEvent(f, at);
    if (!shared.length) { out.failed++; await save({ status: 'skipped', done: now, why: 'no email or mobile to match' }); continue; }
    if (!real) { out.practice++; await save({ status: 'practice', done: now, shared }); continue; }
    if (!token) { out.waiting++; continue; }
    const r = await metaPost(token, e), tries = (l.tries || 0) + 1;
    if (r.ok) { out.sent++; await save({ status: 'sent', done: now, shared }); }
    else { out.failed++; problem = r.error; await save({ status: 'retry', tries, next: now + Math.min(6 * 3600e3, 5 * 60000 * 2 ** Math.min(tries - 1, 7)), why: r.error }); }
  }
  const st = doc('settings', 'metastat') || {};
  if (problem) { if (problem !== st.lastError) await putDoc(sb, 'settings', 'metastat', { lastError: problem, lastErrorAt: now }); }
  else if (st.lastError && (out.sent || (token && /META_CAPI_TOKEN/.test(st.lastError)))) await putDoc(sb, 'settings', 'metastat', { okAt: now });
  return out;
}

async function tick(sb) {
  const stamp = async (o) => { try { await sb.from('docs').upsert({ col: 'settings', id: 'server', data: o, updated_at: new Date().toISOString() }, { onConflict: 'col,id' }); } catch (_e) { /* status only */ } };
  const started = Date.now();
  let prev = {};
  try {
    const { data: st } = await sb.from('docs').select('data').eq('col', 'settings').eq('id', 'server').maybeSingle();
    prev = (st && st.data) || {};
    if (prev.running && started - prev.running < 100000) return { status: 200, body: { ok: true, skipped: 'the previous run is still going' } };
    await stamp({ ...prev, running: started });
    const rows = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await sb.from('docs').select('col,id,data').order('col').order('id').range(from, from + 999);
      if (error) throw new Error('reading data: ' + error.message);
      rows.push(...data);
      if (data.length < 1000) break;
    }
    const logs = [];
    const res = await runTick({
      src: await appSrc(),
      rows: rows.filter((r) => !(r.col === 'settings' && r.id === 'server')),
      origin: SITE,
      log: (m) => { if (logs.length < 20) logs.push(String(m).slice(0, 200)); },
      save: async (col, id, data) => { const { error } = await sb.from('docs').upsert({ col, id, data, updated_at: new Date().toISOString() }, { onConflict: 'col,id' }); if (error) throw new Error(error.message); },
      remove: async (col, id) => { const { error } = await sb.from('docs').delete().eq('col', col).eq('id', id); if (error) throw new Error(error.message); },
    });
    const out = { ok: true, at: Date.now(), ms: Date.now() - started, rows: res.rows, saved: res.saved, removed: res.removed, byCol: res.byCol, errors: res.errors.slice(0, 10), logs };
    await stamp({ ...out, running: 0, lastError: res.errors.length ? prev.lastError || null : null, lastErrorAt: prev.lastErrorAt || 0 });
    return { status: 200, body: out, rows };
  } catch (e) {
    const msg = String((e && e.message) || e).slice(0, 300);
    await stamp({ ...prev, running: 0, ok: false, lastError: msg, lastErrorAt: Date.now() });
    return { status: 500, body: { ok: false, error: msg } };
  }
}

/* ---------- nightly backup: every record saved to a private storage folder, last 30 nights kept ---------- */
const BACKUP_BUCKET = 'crm-backups', BACKUP_KEEP = 30;
async function gz(text) { const cs = new Blob([text]).stream().pipeThrough(new CompressionStream('gzip')); const buf = new Uint8Array(await new Response(cs).arrayBuffer()); let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000)); return { b64: btoa(bin), bytes: buf.length }; }
async function mailBackup(sb, day, body, rows) {
  const key = Deno.env.get('RESEND_API_KEY') || ''; if (!key) return 'weekly email copy not sent: no email service key';
  const main = (await getDoc(sb, 'settings', 'main')) || {}, cfg = (await getDoc(sb, 'settings', 'mail')) || {};
  const to = cleanAddr(main.email), from = cleanAddr(cfg.from) || to; if (!to) return 'weekly email copy not sent: no business email address in Settings';
  const z = await gz(body); if (z.bytes > 20 * 1024 * 1024) return 'weekly email copy not sent: the backup is too big to email (' + Math.round(z.bytes / 1048576) + ' MB)';
  const biz = String(main.biz || 'CRM').replace(/[<>"\r\n]/g, '');
  const text = 'This is the weekly copy of your CRM backup, kept outside the database in case it is ever needed.\n\nDate: ' + day + '\nRecords: ' + rows + '\n\nYou do not need to do anything with it. Keep this email. The attached file holds every client, job, quote and invoice record. Uploaded photos, videos and PDFs are not included.';
  const r = await resendPost(key, { from: biz + ' CRM <' + from + '>', to: [to], subject: 'CRM backup ' + day + ' (' + rows + ' records)', text, attachments: [{ filename: 'crm-backup-' + day + '.json.gz', content: z.b64 }] }, 'crm-backup-' + day);
  return r.ok ? '' : 'weekly email copy not sent: ' + (r.error || 'email service problem');
}
async function nightlyBackup(sb, force, forceMail) {
  const p = {}; new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Sydney', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hour12: false }).formatToParts(new Date()).forEach((x) => p[x.type] = x.value);
  const today = p.year + '-' + p.month + '-' + p.day, hour = +p.hour % 24;
  const st = (await getDoc(sb, 'settings', 'backup')) || {};
  if (!force && (st.last === today || hour < 2 || (st.triedAt && Date.now() - st.triedAt < 30 * 60000))) return null;
  await putDoc(sb, 'settings', 'backup', { ...st, triedAt: Date.now() });
  try {
    const docs = [];
    for (let from = 0; ; from += 1000) { const { data, error } = await sb.from('docs').select('col,id,data,updated_at').order('col').order('id').range(from, from + 999); if (error) throw new Error(error.message); docs.push(...(data || [])); if (!data || data.length < 1000) break; }
    const { data: staff, error: e2 } = await sb.from('staff').select('user_id,email,role,member_id,active'); if (e2) throw new Error('could not read the staff logins list (' + e2.message + ')');
    const body = JSON.stringify({ made: new Date().toISOString(), day: today, docs, staff: staff || [] });
    const mk = await sb.storage.createBucket(BACKUP_BUCKET, { public: false });
    if (mk.error && !/exist/i.test(mk.error.message || '')) throw new Error('could not make the backup folder: ' + mk.error.message);
    const up = await sb.storage.from(BACKUP_BUCKET).upload(today + '.json', new Blob([body], { type: 'application/json' }), { upsert: true, contentType: 'application/json' });
    if (up.error) throw new Error('could not save the backup: ' + up.error.message);
    const chk = await sb.storage.from(BACKUP_BUCKET).download(today + '.json');
    if (chk.error) throw new Error('saved, but could not read it back: ' + chk.error.message);
    const back = JSON.parse(await chk.data.text());
    if (!back || !Array.isArray(back.docs) || back.docs.length !== docs.length) throw new Error('saved, but the copy read back does not match');
    const ls = await sb.storage.from(BACKUP_BUCKET).list('', { limit: 1000 });
    const old = ((ls.data || []).map((f) => f.name).filter((n) => /^\d{4}-\d{2}-\d{2}\.json$/.test(n)).sort().reverse()).slice(BACKUP_KEEP);
    if (old.length) await sb.storage.from(BACKUP_BUCKET).remove(old);
    const kept = Math.min(BACKUP_KEEP, (ls.data || []).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f.name)).length);
    const out = { last: today, at: Date.now(), rows: docs.length, bytes: body.length, kept, ok: true, mailedAt: st.mailedAt || 0, mailNote: st.mailNote || '' };
    // once a week a copy also goes to the owner's own email, so a backup exists outside this database
    if (forceMail || Date.now() - (st.mailedAt || 0) > 6.5 * 86400000) {
      try { const m = await mailBackup(sb, today, body, docs.length); if (m) out.mailNote = m; else { out.mailedAt = Date.now(); out.mailNote = ''; } }
      catch (e) { out.mailNote = String((e && e.message) || e).slice(0, 160); }
    }
    await putDoc(sb, 'settings', 'backup', out);
    return out;
  } catch (e) {
    const msg = String((e && e.message) || e).slice(0, 200);
    await putDoc(sb, 'settings', 'backup', { ...st, triedAt: Date.now(), ok: false, error: msg, errorAt: Date.now() });
    return { ok: false, error: msg };
  }
}
Deno.serve(async (req) => {
  const want = Deno.env.get('CRM_TICK_KEY') || '';
  if (!want || req.headers.get('x-crm-key') !== want) return json({ ok: false, error: 'not allowed' }, 401);
  const key = adminKey();
  if (!key) return json({ ok: false, error: 'no database key available to the function' }, 500);
  const sb = createClient(Deno.env.get('SUPABASE_URL'), key, { auth: { persistSession: false, autoRefreshToken: false } });
  let only = '';
  try { only = String(((await req.json()) || {}).only || ''); } catch (_e) { /* empty body */ }
  const t = only === 'send' || only === 'backup' || only === 'backupmail' ? { status: 200, body: { ok: true } } : await tick(sb);
  let mail;
  try { mail = await sendMail(sb); } catch (e) { mail = { error: String((e && e.message) || e).slice(0, 200) }; }
  let backup = null;
  try { backup = await nightlyBackup(sb, only === 'backup' || only === 'backupmail', only === 'backupmail'); } catch (e) { backup = { ok: false, error: String((e && e.message) || e).slice(0, 200) }; }
  // Xero: when it is connected, ask the Xero function to copy across anything that is waiting
  let xero = null;
  try { const xs = await getDoc(sb, 'settings', 'xero'); if (xs && xs.connected && !xs.needsReconnect && only !== 'send') { const r = await fetch((Deno.env.get('SUPABASE_URL') || '').replace(/\/+$/, '') + '/functions/v1/crm-xero', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-crm-key': want }, body: JSON.stringify({ action: 'tick' }) }); xero = r.status; } } catch (_e) { xero = 'failed'; }
  let phone = null; /* texts written in the CRM go out through the business number */
  try { const ps = await getDoc(sb, 'settings', 'phone'); if (ps && ps.on) { const r = await fetch((Deno.env.get('SUPABASE_URL') || '').replace(/\/+$/, '') + '/functions/v1/crm-phone', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-crm-key': want }, body: JSON.stringify({ action: 'tick' }) }); phone = r.status; } } catch (_e) { phone = 'failed'; }
  let meta = null; // good leads and won jobs, told to Meta
  if (t.rows) { try { meta = await sendMeta(sb, t.rows); } catch (e) { meta = { error: String((e && e.message) || e).slice(0, 200) }; } }
  return json({ ...t.body, mail, backup, xero, meta }, t.status);
});
