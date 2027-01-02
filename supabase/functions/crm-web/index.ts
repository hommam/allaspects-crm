// @ts-nocheck
// All Aspects CRM: takes new leads and quote bookings from the website.
// Paste this whole file as the code of an Edge Function named crm-web. Verify JWT must be OFF.
import { createClient } from 'npm:@supabase/supabase-js@2';

/* ---------- website -> CRM: new leads, free quote times, self-booking ---------- */
const HEIGHTS = { '3-or-under': '3 metres or under', '3-4': '3–4 metres', '4plus': '4+ metres' };
const TIMEFRAMES = { 'asap': 'as soon as possible', '2-4-weeks': 'in the next 2–4 weeks', 'price-shopping': 'just price shopping' };
const SLOT = 50, DAYS_SHOWN = 6, LOOK_AHEAD = 28, LEAD_MINS = 60;
const mins = (t) => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || '')); return m ? +m[1] * 60 + +m[2] : NaN; };
const hm = (x) => String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0');
const uid = () => [...crypto.getRandomValues(new Uint8Array(14))].map((b) => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
const digits = (p) => String(p || '').replace(/\D/g, '');
const phoneKey = (p) => digits(p).slice(-9);
const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
function sydney(now) {
  const p = {}; new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Sydney', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date(now)).forEach((x) => p[x.type] = x.value);
  return { ymd: p.year + '-' + p.month + '-' + p.day, mins: (+p.hour % 24) * 60 + +p.minute };
}
const addDays = (ymd, n) => { const d = new Date(ymd + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const weekday = (ymd) => (new Date(ymd + 'T00:00:00Z').getUTCDay() + 6) % 7; // 0 = Monday
const t12 = (t) => { const x = mins(t), h = Math.floor(x / 60), m = x % 60; return (h % 12 || 12) + (m ? ':' + String(m).padStart(2, '0') : '') + (h < 12 ? 'am' : 'pm'); };
const dayLabel = (ymd) => new Intl.DateTimeFormat('en-AU', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(ymd + 'T00:00:00Z'));
const activeB = (b) => b && b.date && b.time && b.status !== 'cancelled' && b.status !== 'noshow';
const colourOf = (h, t) => (h === '3-or-under' && t === 'price-shopping') ? 'red' : (h === '3-or-under' || t === 'price-shopping') ? 'yellow' : 'green';

/* how the lead found the website. The website sends what it saw (`track`); this turns it into the CRM's own source list.
   An older copy of the website only sends `leadSource` (Google (SEO), Meta or Other). */
const CH_SOURCE = { meta_ad: 'facebook', meta: 'social', google: 'google', google_ad: 'gads', search: 'search', flyer: 'flyers', site: 'other', direct: 'website' };
function webVisit(v) {
  if (!v || typeof v !== 'object' || !Object.hasOwn(CH_SOURCE, String(v.ch))) return null;
  const out = { ch: String(v.ch) };
  for (const [k, n] of [['on', 60], ['campaign', 120], ['adset', 120], ['ad', 120], ['page', 120]]) { const x = typeof v[k] === 'string' ? clean(v[k], n) : ''; if (x) out[k] = x; }
  const at = +v.at; if (at > 1.6e12 && at < 1e13) out.at = Math.round(at);
  return out;
}
function webSource(b) {
  const first = webVisit(b.track && b.track.first), last = first && webVisit(b.track.last);
  if (first) return { source: CH_SOURCE[first.ch], info: last ? { first, last } : { first } };
  const old = clean(b.leadSource, 40), ch = old === 'Meta' ? 'meta' : old === 'Google (SEO)' ? 'google' : 'direct';
  return { source: CH_SOURCE[ch], info: { first: { ch } } };
}
/* leads from Facebook or Instagram: the two numbers Meta's own website pixel saved in their browser, so a good lead or a won job
   can be matched back to the ad later (crm-tick, "results to Meta"). Only kept when they came from Facebook or Instagram. */
const fbNum = (v) => (/^fb\.\d\.\d{10,13}\.[A-Za-z0-9_.-]{1,500}$/.test(typeof v === 'string' ? v : '') ? v : '');
function webMeta(b, info) {
  if (![info.first, info.last].some((v) => v && (v.ch === 'meta' || v.ch === 'meta_ad'))) return {};
  const m = b.meta && typeof b.meta === 'object' ? b.meta : {}, fbc = fbNum(m.fbc), fbp = fbNum(m.fbp);
  return { meta: true, ...(fbc ? { fbc } : {}), ...(fbp ? { fbp } : {}) };
}
const SOURCE_WORDS = { facebook: 'a Meta ad', social: 'Facebook or Instagram', google: 'Google (SEO)', gads: 'a Google ad', search: 'another search engine', flyers: 'a flyer', other: 'another website' };
const sourceNote = (w) => SOURCE_WORDS[w.source] ? '. Came from ' + SOURCE_WORDS[w.source] + (w.info.first.ad ? ': "' + w.info.first.ad + '"' : w.source === 'other' && w.info.first.on ? ': ' + w.info.first.on : '') : '';

/* free quote times: exactly the sales reps' availability (weekends only if a rep ticked them), 50-minute visits, never inside the next hour */
function freeSlots(team, bookings, now) {
  const out = [], n = sydney(now), reps = team.filter((t) => t.role === 'sales' && !t.archived && !/^alex\b/i.test(t.name || ''));
  for (let i = 0; i < LOOK_AHEAD && out.length < DAYS_SHOWN; i++) {
    const k = addDays(n.ymd, i), wd = weekday(k), taken = new Map();
    for (const r of reps) {
      const a = (r.avail || [])[wd]; if (a && !a.on) continue;
      if (wd > 4 && !(a && a.on)) continue; /* a weekend day is offered only when that rep has ticked it in their availability */
      if ((r.timeOff || []).some((x) => k >= x.from && k <= (x.to || x.from))) continue;
      const st0 = a && !isNaN(mins(a.from)) ? mins(a.from) : 480, en0 = a && !isNaN(mins(a.to)) ? mins(a.to) : 1020;
      const busy = bookings.filter((b) => b.date === k && activeB(b) && (b.techs || []).includes(r.id)).map((b) => [mins(b.time), mins(b.time) + (+b.dur || 60)]);
      for (let s = st0; s + SLOT <= en0; s += SLOT) {
        if (i === 0 && s < n.mins + LEAD_MINS) continue;
        if (busy.some(([x, y]) => x < s + SLOT && y > s)) continue;
        if (!taken.has(s)) taken.set(s, r.id);
      }
    }
    const slots = [...taken.keys()].sort((a, b) => a - b).map((s) => ({ time: hm(s), label: t12(hm(s)), rep: taken.get(s) }));
    if (slots.length) out.push({ date: k, label: dayLabel(k), slots });
  }
  return out;
}
const publicDays = (days) => days.map((d) => ({ date: d.date, label: d.label, slots: d.slots.map((s) => ({ time: s.time, label: s.label })) }));

async function webLead(db, b, now) {
  if (clean(b.website, 50)) return { status: 200, body: { ok: true, colour: 'yellow' } }; // hidden trap field: bots fill it in
  const name = clean(b.name, 80), phone = clean(b.phone, 30), email = clean(b.email, 120).toLowerCase(), address = clean(b.address || b.suburb, 200);
  const h = String(b.hedgeHeight || ''), t = String(b.timeframe || '');
  const bad = name.length < 2 ? 'name' : (digits(phone).length < 8 || digits(phone).length > 15) ? 'phone' : !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) ? 'email' : address.length < 4 ? 'address' : !HEIGHTS[h] ? 'hedgeHeight' : !TIMEFRAMES[t] ? 'timeframe' : '';
  if (bad) return { status: 400, body: { ok: false, error: 'missing or invalid: ' + bad } };
  const colour = colourOf(h, t);
  if (colour === 'red') return { status: 200, body: { ok: true, colour: 'red' } }; // not for us: nothing is saved
  const need = 'Website form: hedge ' + HEIGHTS[h] + ', wants it ' + TIMEFRAMES[t];
  const lq = { height: h, time: t, suburb: clean(b.serviceSuburb, 60) }; /* the same two answers the CRM's own qualifying boxes use */
  const found = webSource(b);
  const web = { height: h, timeframe: t, leadSource: clean(b.leadSource, 40) || 'Other', page: clean(b.source, 80), suburb: clean(b.serviceSuburb, 60), at: now, ...webMeta(b, found.info) };
  const contacts = await db.all('contacts'), key = phoneKey(phone);
  const old = contacts.find((c) => phoneKey(c.data.phone) === key) || contacts.find((c) => String(c.data.email || '').toLowerCase() === email);
  if (old) {
    const c = old.data, parked = !!(c.dnd || ['lost', 'outside'].includes(c.stage));
    const up = { ...c, need, web, lq: { ...(c.lq || {}), ...lq } }; if (!c.email) up.email = email; if (!c.address) up.address = address;
    if (!parked && (c.stage === 'new' || !c.stage)) { up.score = colour; up.scoreBy = 'web'; }
    /* keep how they first found us. Only fill it in when the CRM didn't know */
    if (found.source !== 'website' && (!c.source || (c.source === 'website' && !c.srcHand && (!c.srcInfo || c.srcInfo.first.ch === 'direct')))) { up.source = found.source; up.srcInfo = found.info; }
    await db.put('contacts', old.id, up);
    await db.put('acts', uid(), { type: 'note', contactId: old.id, text: need + ' (filled in the website form again)' + sourceNote(found), ts: now });
    await db.put('alerts', uid(), { ts: now, text: (c.name || name) + ' filled in the website form again' + (parked ? ' (currently ' + (c.stage === 'outside' ? 'Outside service area' : c.stage === 'lost' ? 'Lost' : 'Do not disturb') + '). Call them if you want the job' : ''), contactId: old.id, read: false });
    return { status: 200, body: { ok: true, colour: parked ? 'yellow' : colour, lead: old.id, existing: true } };
  }
  const id = uid();
  await db.put('contacts', id, { name, phone, email, address, status: 'lead', source: found.source, srcInfo: found.info, created: now, stage: 'new', stageAt: now, score: colour, scoreBy: 'web', need, web, lq });
  await db.put('acts', uid(), { type: 'note', contactId: id, text: need + sourceNote(found), ts: now }); /* a note, not a reply from the client: a reply would switch off the instant new-lead message */
  await db.put('alerts', uid(), { ts: now, text: colour === 'yellow' ? name + ' needs a call before booking: ' + (h === '3-or-under' ? 'hedge 3 metres or under' : 'just price shopping') : name + ' came in from the website and can book a quote time online', contactId: id, read: false });
  return { status: 200, body: { ok: true, colour, lead: id } };
}

async function webSlots(db, now) {
  const [team, bookings] = await Promise.all([db.all('team'), db.all('bookings')]);
  return { status: 200, body: { ok: true, days: publicDays(freeSlots(team.map((t) => ({ id: t.id, ...t.data })), bookings.map((x) => x.data), now)) } };
}

async function webBook(db, b, now) {
  const lead = clean(b.lead, 40), date = String(b.date || ''), time = String(b.time || '');
  if (!/^[a-z0-9]{8,40}$/i.test(lead) || !/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(mins(time))) return { status: 400, body: { ok: false, error: 'missing or invalid booking details' } };
  const c = await db.get('contacts', lead);
  if (!c) return { status: 404, body: { ok: false, error: 'unknown lead' } };
  if (c.dnd || ['lost', 'outside'].includes(c.stage)) return { status: 200, body: { ok: false, call: true } };
  const [team, bk] = await Promise.all([db.all('team'), db.all('bookings')]);
  const n = sydney(now), mine = bk.find((x) => x.data.contactId === lead && x.data.visit && activeB(x.data) && (x.data.date > n.ymd || (x.data.date === n.ymd && mins(x.data.time) >= n.mins)));
  if (mine) return { status: 200, body: { ok: true, already: true, date: mine.data.date, time: mine.data.time, when: dayLabel(mine.data.date) + ' at ' + t12(mine.data.time) } };
  const days = freeSlots(team.map((t) => ({ id: t.id, ...t.data })), bk.map((x) => x.data), now);
  const slot = (days.find((d) => d.date === date) || { slots: [] }).slots.find((s) => s.time === time);
  if (!slot) return { status: 200, body: { ok: false, taken: true, days: publicDays(days) } };
  const id = uid(), nm = c.name || 'Client', when = dayLabel(date) + ' at ' + t12(time);
  const num = bk.reduce((m, x) => Math.max(m, +x.data.num || 0), 0) + 1;
  await db.put('bookings', id, { created: now, num, contactId: lead, visit: true, service: 'Quote for ' + nm, address: c.address || '', date, time, dur: SLOT, status: 'booked', techs: [slot.rep], notes: c.need || '', selfBooked: true });
  // two people can press Book at the same moment: the later one gives the time back
  const after = await db.all('bookings');
  const clash = after.find((x) => x.id !== id && x.data.date === date && activeB(x.data) && (x.data.techs || []).includes(slot.rep) && mins(x.data.time) < mins(time) + SLOT && mins(x.data.time) + (+x.data.dur || 60) > mins(time) && ((x.data.created || 0) < now || ((x.data.created || 0) === now && x.id < id)));
  if (clash) { await db.del('bookings', id); const d2 = freeSlots(team.map((t) => ({ id: t.id, ...t.data })), after.filter((x) => x.id !== id).map((x) => x.data), now); return { status: 200, body: { ok: false, taken: true, days: publicDays(d2) } }; }
  await db.put('contacts', lead, { ...c, stage: 'qbooked', stageAt: now });
  await db.put('acts', uid(), { type: 'job', contactId: lead, text: 'Booked a quote visit online: ' + when, ts: now, dir: 'in' });
  await db.put('alerts', uid(), { ts: now, text: nm + ' booked a quote online for ' + when, contactId: lead, read: false });
  return { status: 200, body: { ok: true, date, time, when } };
}

/* ---------- maintenance plan: the client's signing page ---------- */
const planId = (v) => { const id = String(v || ''); return /^[A-Za-z0-9_-]{6,40}$/.test(id) ? id : ''; };
const planOpts = (pl) => (Array.isArray(pl.options) ? pl.options : []).filter((o) => o && [1, 2, 3].includes(+o.visits) && +o.price > 0).slice(0, 3)
  .map((o) => ({ visits: +o.visits, price: +o.price, months: clean(o.months, 80), first: /^\d{4}-\d{2}-\d{2}$/.test(o.first || '') ? o.first : '', rec: !!o.rec }));
async function planView(db, id, pl) {
  const c = (await db.get('contacts', String(pl.contactId || ''))) || {}, st = (await db.get('settings', 'main')) || {}, ag = pl.agree || {};
  const signed = ag.status === 'signed';
  let dates = [];
  if (signed) dates = (await db.all('bookings')).map((x) => x.data).filter((b) => b && b.planId === id && b.status !== 'cancelled' && b.date).map((b) => b.date).sort().slice(0, 12);
  return { client: clean(c.name, 80), address: clean(c.address, 160), work: clean(pl.notes || pl.name, 300), options: planOpts(pl), option: signed ? +ag.option : null,
    biz: clean(st.biz, 80), abn: clean(st.abn, 20), fee: 300, signedAt: signed ? +ag.signedAt || 0 : 0, signedBy: signed ? clean(ag.signedBy, 80) : '', sig: signed ? String(ag.sig || '') : '', dates, card: clean(pl.card && pl.card.label, 40), cardUrl: '' };
}
async function webPlan(db, b) {
  const id = planId(b.id); if (!id) return { status: 400, body: { ok: false, error: 'bad link' } };
  const pl = await db.get('plans', id), ag = (pl && pl.agree) || {};
  if (!pl || !['ready', 'sent', 'signed'].includes(ag.status) || !planOpts(pl).length) return { status: 404, body: { ok: false, error: 'not found' } };
  return { status: 200, body: { ok: true, plan: await planView(db, id, pl) } };
}
async function webPlanSign(db, b, now) {
  const id = planId(b.id); if (!id) return { status: 400, body: { ok: false, error: 'bad link' } };
  const name = clean(b.name, 80), sig = String(b.sig || ''), oi = typeof b.option === 'number' ? b.option : NaN;
  if (name.length < 2) return { status: 400, body: { ok: false, error: 'Please type your full name.' } };
  if (!/^data:image\/png;base64,[A-Za-z0-9+/=]{200,90000}$/.test(sig)) return { status: 400, body: { ok: false, error: 'Please add your signature.' } };
  const pl = await db.get('plans', id), ag = (pl && pl.agree) || {};
  if (!pl || !['ready', 'sent', 'signed'].includes(ag.status)) return { status: 404, body: { ok: false, error: 'not found' } };
  if (ag.status === 'signed') return { status: 200, body: { ok: true, already: true, signedAt: +ag.signedAt || now, plan: await planView(db, id, pl) } };
  const opts = planOpts(pl), o = Number.isInteger(oi) ? opts[oi] : null;
  if (!o) return { status: 400, body: { ok: false, error: 'Please choose your plan.' } };
  const next = { ...pl, agree: { ...ag, status: 'signed', signedAt: now, signedBy: name, sig, option: oi, visits: o.visits, price: o.price, via: 'online', terms: 1 } };
  await db.put('plans', id, next);
  const c = (await db.get('contacts', String(pl.contactId || ''))) || {};
  const txt = `${clean(c.name, 80) || 'A client'} signed their maintenance plan: ${o.visits} visit${o.visits === 1 ? '' : 's'} a year at $${o.price.toFixed(2)} a visit`;
  await db.put('alerts', 'p' + uid(), { ts: now, text: txt + '. Open the CRM to book their visits.', contactId: pl.contactId, planId: id, read: false, kind: 'plan' });
  await db.put('acts', 'p' + uid(), { type: 'note', contactId: pl.contactId, text: 'Signed the maintenance plan agreement online (' + o.visits + ' visit' + (o.visits === 1 ? '' : 's') + ' a year), signed by ' + name, ts: now, dir: 'in' });
  return { status: 200, body: { ok: true, signedAt: now, plan: await planView(db, id, next) } };
}
async function webHandle(db, body, now) {
  const a = String((body && body.action) || '');
  if (a === 'lead') return webLead(db, body, now);
  if (a === 'slots') return webSlots(db, now);
  if (a === 'book') return webBook(db, body, now);
  if (a === 'plan') return webPlan(db, body);
  if (a === 'plansign') return webPlanSign(db, body, now);
  return { status: 400, body: { ok: false, error: 'unknown action' } };
}

/* ---------- Supabase Edge Function wrapper ---------- */
const ALLOWED = ['https://www.allaspectslandscape.com.au', 'https://allaspectslandscape.com.au', 'https://crm.allaspectslandscape.com.au', (Deno.env.get('CRM_SITE_URL') || '').trim().replace(/\/+$/, '')].filter(Boolean).concat((Deno.env.get('CRM_WEB_ORIGINS') || '').split(',').map((s) => s.trim().replace(/\/+$/, '')).filter(Boolean)).concat(/staging/.test(Deno.env.get('CRM_SITE_URL') || '') ? ['http://localhost:5199'] : []); // the test copy also accepts a local test website
/* Vercel's private preview copies of the website (used to check changes before they go live) */
const PREVIEW = /^https:\/\/aa-?landscape[a-z0-9-]*\.vercel\.app$/i;
const okOrigin = (o) => ALLOWED.includes(o) || PREVIEW.test(o);
const cors = (req) => { const o = req.headers.get('origin') || ''; return { 'Access-Control-Allow-Origin': okOrigin(o) ? o : ALLOWED[0], 'Vary': 'Origin', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'content-type', 'Access-Control-Max-Age': '86400' }; };
function adminKey() {
  try { const k = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}'); if (k && k.default) return k.default; } catch (_e) { /* not set */ }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
}
const dbOf = (sb) => ({
  async all(col) { const out = []; for (let from = 0; ; from += 1000) { const { data, error } = await sb.from('docs').select('id,data').eq('col', col).order('id').range(from, from + 999); if (error) throw new Error(error.message); out.push(...(data || [])); if (!data || data.length < 1000) break; } return out; },
  async get(col, id) { const { data, error } = await sb.from('docs').select('data').eq('col', col).eq('id', id).maybeSingle(); if (error) throw new Error(error.message); return (data && data.data) || null; },
  async put(col, id, data) { const { error } = await sb.from('docs').upsert({ col, id, data, updated_at: new Date().toISOString() }, { onConflict: 'col,id' }); if (error) throw new Error(error.message); },
  async del(col, id) { const { error } = await sb.from('docs').delete().eq('col', col).eq('id', id); if (error) throw new Error(error.message); },
});
Deno.serve(async (req) => {
  const H = { ...cors(req), 'Content-Type': 'application/json' };
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== 'POST') return new Response(JSON.stringify({ ok: false, error: 'POST only' }), { status: 405, headers: H });
  const o = req.headers.get('origin') || '';
  if (o && !okOrigin(o)) return new Response(JSON.stringify({ ok: false, error: 'not allowed from this site' }), { status: 403, headers: H });
  let body = null;
  try { const raw = await req.text(); if (raw.length > 100000) throw new Error('too big'); body = JSON.parse(raw); if (raw.length > 8000 && !(body && body.action === 'plansign')) throw new Error('too big'); } catch (_e) { return new Response(JSON.stringify({ ok: false, error: 'bad request' }), { status: 400, headers: H }); }
  const key = adminKey();
  if (!key) return new Response(JSON.stringify({ ok: false, error: 'not set up' }), { status: 500, headers: H });
  try {
    const sb = createClient(Deno.env.get('SUPABASE_URL'), key, { auth: { persistSession: false, autoRefreshToken: false } });
    const r = await webHandle(dbOf(sb), body, Date.now());
    return new Response(JSON.stringify(r.body), { status: r.status, headers: H });
  } catch (e) {
    console.error('crm-web', e);
    return new Response(JSON.stringify({ ok: false, error: 'server problem' }), { status: 500, headers: H });
  }
});
