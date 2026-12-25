// @ts-nocheck
// All Aspects CRM: the business phone number (Twilio): calls in and out, voicemail, texts in and out. Published automatically from GitHub.
// Verify JWT must be OFF (set in supabase/config.toml). Needs secrets TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_API_KEY_SID, TWILIO_API_KEY_SECRET, TWILIO_APP_SID.
import { createClient } from 'npm:@supabase/supabase-js@2';

/* ---------- business phone number (Twilio): calls in, voicemail, texts in and out ---------- */
const ph_digits = (n) => String(n || '').replace(/\D/g, '');
/* any way an Australian number is written -> +61... */
const phNorm = (n) => { const raw = String(n || '').trim(), d = ph_digits(raw); if (!d) return ''; if (raw.startsWith('+')) return '+' + d; if (d.startsWith('61') && d.length >= 11) return '+' + d; if (d.startsWith('0') && d.length === 10) return '+61' + d.slice(1); if (d.length === 9 && /^[2-478]/.test(d)) return '+61' + d; return d.length >= 8 ? '+' + d : ''; };
const phKey = (n) => ph_digits(phNorm(n)).slice(-9);
const phShow = (n) => { const e = phNorm(n); if (!/^\+61\d{9}$/.test(e)) return e || String(n || ''); const l = '0' + e.slice(3); return l[1] === '4' ? l.slice(0, 4) + ' ' + l.slice(4, 7) + ' ' + l.slice(7) : '(' + l.slice(0, 2) + ') ' + l.slice(2, 6) + ' ' + l.slice(6); };
const ph_x = (t) => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ph_twiml = (inner) => '<?xml version="1.0" encoding="UTF-8"?><Response>' + (inner || '') + '</Response>';
const ph_id = (p, sid) => p + String(sid || '').replace(/[^A-Za-z0-9]/g, '').slice(-34);
const ph_syd = (ms) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Sydney', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(ms)).map((x) => [x.type, x.value])); return { wd: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(p.weekday), mins: (+p.hour) * 60 + (+p.minute) }; };
const ph_mmss = (s) => Math.floor((+s || 0) / 60) + ':' + String(Math.floor(+s || 0) % 60).padStart(2, '0');
const PH_GREETING = 'You have reached All Aspects Landscapes. We can not take your call right now. Please leave your name, your address and a short message after the tone, and we will call you back.';
/* who the call rings: the VA in her shift (Monday to Friday, 1pm to 5pm Sydney), the owner the rest of the time */
function phWho(cfg, now) { const s = ph_syd(now), f = cfg && cfg.vaFrom != null ? +cfg.vaFrom : 780, t = cfg && cfg.vaTo != null ? +cfg.vaTo : 1020; return s.wd >= 0 && s.wd <= 4 && s.mins >= f && s.mins < t ? 'va' : 'owner'; }
const phBlocked = (cfg, num) => { const k = phKey(num); return !!k && ((cfg && cfg.blocked) || []).some((b) => phKey(b.num || b) === k); };
async function phFind(db, num) { const k = phKey(num); if (!k) return null; const hit = (await db.all('contacts')).filter((c) => phKey(c.data.phone) === k).sort((a, b) => (b.data.stageAt || b.data.created || 0) - (a.data.stageAt || a.data.created || 0))[0]; return hit || null; }
/* a number we don't know: saved as a new contact, flagged so staff can keep it, mark it do-not-disturb, or block and delete it */
async function phUnknown(db, num, now, how) { const id = 'ph' + ph_digits(phNorm(num)).slice(-12) + String(now).slice(-5); await db.put('contacts', id, { name: 'Unknown ' + (how === 'sms' ? 'number' : 'caller') + ' ' + phShow(num), phone: phShow(num), status: 'lead', source: 'phone', via: how === 'sms' ? 'text' : 'call', stage: 'new', stageAt: now, created: now, unknownCaller: true }); return { id, data: await db.get('contacts', id) }; }

/* a call arrives on the business number */
async function phIncoming(db, f, base, now) {
  const cfg = (await db.get('settings', 'phone')) || {}, from = phNorm(f.From), sid = String(f.CallSid || '');
  if (!sid) return ph_twiml('<Reject/>');
  if (phBlocked(cfg, from)) { await db.put('settings', 'phone', { ...cfg, blockedHits: (cfg.blockedHits || 0) + 1, lastBlockedAt: now }); return ph_twiml('<Reject reason="rejected"/>'); }
  const c = from ? await phFind(db, from) : null, who = phWho(cfg, now);
  await db.put('calls', ph_id('c', sid), { sid, dir: 'in', from, contactId: c ? c.id : '', name: c ? c.data.name || '' : '', ts: now, status: 'ringing', who });
  return ph_twiml('<Dial timeout="' + (Math.max(8, Math.min(40, +cfg.ringSecs || 20))) + '" answerOnBridge="true" action="' + ph_x(base + '?step=done') + '" method="POST"><Client><Identity>' + who + '</Identity><Parameter name="name" value="' + ph_x(c ? c.data.name || '' : '') + '"/><Parameter name="contact" value="' + ph_x(c ? c.id : '') + '"/></Client></Dial>');
}
/* the ringing finished: answered, or missed and sent to voicemail */
async function phDone(db, f, base, now) {
  const cfg = (await db.get('settings', 'phone')) || {}, sid = String(f.CallSid || ''), id = ph_id('c', sid), call = (await db.get('calls', id)) || { sid, dir: 'in', from: phNorm(f.From), ts: now };
  const st = String(f.DialCallStatus || ''), dur = +f.DialCallDuration || 0;
  if (st === 'completed' || st === 'answered') {
    await db.put('calls', id, { ...call, status: 'answered', dur, endAt: now });
    if (call.contactId) await db.put('acts', ph_id('a', sid), { type: 'call', dir: 'in', contactId: call.contactId, text: 'Incoming call, answered (' + ph_mmss(dur) + ')', res: 'Spoke with them', ts: call.ts || now, callSid: sid });
    return ph_twiml('<Hangup/>');
  }
  let cid = call.contactId, name = call.name;
  if (!cid && call.from) { const again = await phFind(db, call.from); const c = again || await phUnknown(db, call.from, now, 'call'); cid = c.id; name = c.data.name; }
  await db.put('calls', id, { ...call, contactId: cid || '', name: name || '', status: 'missed', endAt: now });
  if (cid) await db.put('acts', ph_id('a', sid), { type: 'call', dir: 'in', contactId: cid, text: 'Missed call', res: 'missed', ts: call.ts || now, callSid: sid });
  await db.put('alerts', ph_id('m', sid), { ts: now, read: false, kind: 'call', contactId: cid || '', text: 'Missed call from ' + (name || phShow(call.from) || 'a hidden number') + (call.contactId ? '' : cid ? '. Not a number in the CRM, so it was added as a new contact.' : '') });
  if (cfg.voicemail === false) return ph_twiml('<Hangup/>');
  return ph_twiml('<Say voice="alice" language="en-AU">' + ph_x(String(cfg.greeting || PH_GREETING).slice(0, 600)) + '</Say><Record maxLength="120" playBeep="true" timeout="5" action="' + ph_x(base + '?step=vm') + '" method="POST"/><Hangup/>');
}
/* a voicemail was left */
async function phVm(db, f, now) {
  const sid = String(f.CallSid || ''), rec = String(f.RecordingSid || ''), dur = +f.RecordingDuration || 0, id = ph_id('c', sid), call = await db.get('calls', id);
  if (!rec || dur < 2) return ph_twiml('<Hangup/>');
  if (call) await db.put('calls', id, { ...call, status: 'voicemail', vm: { rec, dur } });
  const aid = ph_id('a', sid), a = await db.get('acts', aid);
  if (a) await db.put('acts', aid, { ...a, text: 'Missed call, left a voicemail (' + ph_mmss(dur) + ')', res: 'voicemail', vm: { rec, dur } });
  const al = await db.get('alerts', ph_id('m', sid)); if (al) await db.put('alerts', ph_id('m', sid), { ...al, read: false, text: al.text.replace(/^Missed call from/, 'Voicemail from') });
  return ph_twiml('<Hangup/>');
}
/* a text arrives on the business number */
async function phSmsIn(db, f, now) {
  const cfg = (await db.get('settings', 'phone')) || {}, from = phNorm(f.From), sid = String(f.MessageSid || f.SmsSid || ''), body = String(f.Body || '').slice(0, 1600), aid = ph_id('s', sid);
  if (!sid || !from || phBlocked(cfg, from)) return ph_twiml('');
  if (await db.get('acts', aid)) return ph_twiml('');
  let c = await phFind(db, from), fresh = false; if (!c) { c = await phUnknown(db, from, now, 'sms'); fresh = true; }
  const media = Math.min(10, +f.NumMedia || 0), stop = /^\s*(stop|stopall|unsubscribe|cancel|end|quit)\s*[.!]*\s*$/i.test(body);
  await db.put('acts', aid, { type: 'sms', dir: 'in', contactId: c.id, text: body + (media ? (body ? '\n' : '') + '(' + media + ' photo' + (media === 1 ? '' : 's') + ' attached; photos by text are not saved)' : ''), ts: now, smsSid: sid });
  if (stop && !c.data.dnd) { await db.put('contacts', c.id, { ...c.data, dnd: true, dndAt: now, dndWhy: 'Replied STOP' }); await db.put('acts', ph_id('n', sid), { type: 'note', contactId: c.id, text: 'Replied STOP: do not disturb switched on', ts: now + 1 }); }
  else if (!stop) await db.put('contacts', c.id, { ...(await db.get('contacts', c.id)), lastIn: now });
  await db.put('alerts', ph_id('t', sid), { ts: now, read: false, kind: 'sms', contactId: c.id, text: (stop ? (c.data.name || phShow(from)) + ' replied STOP. Do not disturb is now on for them.' : 'Text from ' + (c.data.name || phShow(from)) + ': ' + body.slice(0, 120)) + (fresh ? ' (not a number in the CRM, added as a new contact)' : '') });
  return ph_twiml('');
}
/* a staff member calls out from the CRM: the client sees the business number */
async function phOut(db, f, base, now) {
  const cfg = (await db.get('settings', 'phone')) || {}, to = phNorm(f.To), num = phNorm(cfg.number), sid = String(f.CallSid || '');
  if (!num) return ph_twiml('<Say voice="alice" language="en-AU">The business number is not set up in the C R M yet.</Say>');
  if (!/^\+\d{8,15}$/.test(to)) return ph_twiml('<Say voice="alice" language="en-AU">That number does not look right.</Say>');
  const c = await phFind(db, to);
  if (c && c.data.dnd) return ph_twiml('<Say voice="alice" language="en-AU">This client is marked do not disturb.</Say>');
  if (sid) await db.put('calls', ph_id('c', sid), { sid, dir: 'out', to, contactId: c ? c.id : '', name: c ? c.data.name || '' : '', ts: now, status: 'calling', by: String(f.staff || '').slice(0, 40) });
  return ph_twiml('<Dial callerId="' + ph_x(num) + '" answerOnBridge="true" timeout="30" action="' + ph_x(base + '?step=outdone') + '" method="POST"><Number>' + ph_x(to) + '</Number></Dial>');
}
async function phOutDone(db, f, now) { const id = ph_id('c', f.CallSid), call = await db.get('calls', id); if (call) await db.put('calls', id, { ...call, status: String(f.DialCallStatus || '') === 'completed' ? 'answered' : 'no answer', dur: +f.DialCallDuration || 0, endAt: now }); return ph_twiml('<Hangup/>'); }
/* spam or telemarketer: block the number and remove the contact with everything on it */
async function phSpam(db, cid, now, by) {
  const c = await db.get('contacts', cid); if (!c) return { ok: false, error: 'That contact no longer exists.' };
  const keep = ['bookings', 'quotes', 'invoices', 'plans']; for (const col of keep) if ((await db.all(col)).some((x) => x.data.contactId === cid)) return { ok: false, error: 'This contact has ' + (col === 'bookings' ? 'a booking' : col === 'quotes' ? 'a quote' : col === 'invoices' ? 'an invoice' : 'a maintenance plan') + ', so it was not deleted. Use Do not disturb instead.' };
  const cfg = (await db.get('settings', 'phone')) || {}, num = phNorm(c.phone), list = (cfg.blocked || []).filter((b) => phKey(b.num || b) !== phKey(num));
  if (num) list.push({ num, at: now, name: String(c.name || '').slice(0, 60), by: by || '' });
  await db.put('settings', 'phone', { ...cfg, blocked: list.slice(-500) });
  for (const col of ['acts', 'alerts', 'calls']) for (const x of await db.all(col)) if (x.data.contactId === cid) await db.del(col, x.id);
  await db.del('contacts', cid);
  return { ok: true, blocked: num };
}
async function phUnblock(db, num) { const cfg = (await db.get('settings', 'phone')) || {}; await db.put('settings', 'phone', { ...cfg, blocked: (cfg.blocked || []).filter((b) => phKey(b.num || b) !== phKey(num)) }); return { ok: true }; }
/* texts written in the CRM go out through the business number */
async function phSendDue(db, send, now, limit) {
  const cfg = (await db.get('settings', 'phone')) || {}, out = { sent: 0, failed: 0, waiting: 0 };
  if (!cfg.on || !phNorm(cfg.number)) return { ...out, skipped: 'off' };
  const since = +cfg.since || now, due = (await db.all('acts')).filter((r) => { const a = r.data, m = a.sms; return a.type === 'sms' && a.dir === 'out' && a.ts >= since && now - a.ts < 36 * 3600e3 && (!m || (m.status === 'retry' && now - (m.at || 0) > 55000)); }).sort((x, y) => x.data.ts - y.data.ts);
  out.waiting = Math.max(0, due.length - (limit || 20));
  for (const row of due.slice(0, limit || 20)) {
    const a = row.data, c = a.contactId ? await db.get('contacts', a.contactId) : null, to = phNorm(c && c.phone), tries = ((a.sms && a.sms.tries) || 0) + 1;
    let r;
    if (!c) r = { ok: false, error: 'the client record no longer exists' };
    else if (!/^\+\d{8,15}$/.test(to)) r = { ok: false, error: 'the client has no valid mobile number' };
    else if (c.dnd) r = { ok: false, error: 'the client is marked do not disturb' };
    else if (!String(a.text || '').trim()) r = { ok: false, error: 'the text was empty' };
    else r = await send({ to, from: phNorm(cfg.number), body: String(a.text).slice(0, 1500) });
    const sms = r.ok ? { status: 'sent', sid: r.sid, at: now, to, tries } : r.retry && tries < 3 ? { status: 'retry', at: now, tries, error: r.error } : { status: 'failed', at: now, tries, error: r.error };
    const fresh = await db.get('acts', row.id); if (fresh) await db.put('acts', row.id, { ...fresh, sms });
    if (r.ok) out.sent++; else if (sms.status === 'failed') { out.failed++; await db.put('alerts', 'sf' + row.id, { ts: now, read: false, kind: 'sms', contactId: a.contactId || '', text: 'A text to ' + ((c && c.name) || 'a client') + ' could not be sent: ' + r.error + '.' }); } else out.waiting++;
  }
  await db.put('settings', 'phonestat', { ...((await db.get('settings', 'phonestat')) || {}), at: now, ...(out.sent ? { lastSentAt: now } : {}), lastRun: out });
  return out;
}
/* ---------- Supabase Edge Function wrapper ---------- */
const SITE = (Deno.env.get('CRM_SITE_URL') || 'https://crm.allaspectslandscape.com.au').replace(/\/+$/, '');
const CORS = { 'Access-Control-Allow-Origin': SITE, 'Vary': 'Origin', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };
const J = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { ...CORS, 'Content-Type': 'application/json' } });
const XML = (t) => new Response(t, { status: 200, headers: { 'Content-Type': 'text/xml; charset=utf-8', 'Cache-Control': 'no-store' } });
const BASE = (Deno.env.get('SUPABASE_URL') || '').replace(/\/+$/, '') + '/functions/v1/crm-phone';
const TW = { sid: Deno.env.get('TWILIO_ACCOUNT_SID') || '', token: Deno.env.get('TWILIO_AUTH_TOKEN') || '', keySid: Deno.env.get('TWILIO_API_KEY_SID') || '', keySecret: Deno.env.get('TWILIO_API_KEY_SECRET') || '', app: Deno.env.get('TWILIO_APP_SID') || '' };
const MISSING = () => [['TWILIO_ACCOUNT_SID', TW.sid], ['TWILIO_AUTH_TOKEN', TW.token], ['TWILIO_API_KEY_SID', TW.keySid], ['TWILIO_API_KEY_SECRET', TW.keySecret], ['TWILIO_APP_SID', TW.app]].filter((x) => !x[1]).map((x) => x[0]);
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
const b64 = (buf) => { let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); };
const b64url = (s) => s.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function hmac(alg, key, msg) { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), { name: 'HMAC', hash: alg }, false, ['sign']); return await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(msg)); }
/* proves a webhook really came from our own Twilio account */
async function fromTwilio(req, url, form) {
  const sig = req.headers.get('x-twilio-signature') || ''; if (!sig || !TW.token) return false;
  const want = b64(await hmac('SHA-1', TW.token, url + Object.keys(form).sort().map((k) => k + form[k]).join('')));
  if (want.length !== sig.length) return false; let d = 0; for (let i = 0; i < want.length; i++) d |= want.charCodeAt(i) ^ sig.charCodeAt(i);
  return d === 0 && (!form.AccountSid || form.AccountSid === TW.sid);
}
/* short-lived pass that lets one signed-in staff member's browser make and take calls */
async function voiceToken(identity, incoming) {
  const now = Math.floor(Date.now() / 1000), head = { typ: 'JWT', alg: 'HS256', cty: 'twilio-fpa;v=1' };
  const body = { jti: TW.keySid + '-' + now + '-' + Math.random().toString(36).slice(2, 8), iss: TW.keySid, sub: TW.sid, iat: now, exp: now + 3600, grants: { identity, voice: { incoming: { allow: !!incoming }, outgoing: { application_sid: TW.app } } } };
  const enc = (o) => b64url(btoa(unescape(encodeURIComponent(JSON.stringify(o))))), data = enc(head) + '.' + enc(body);
  return data + '.' + b64url(b64(await hmac('SHA-256', TW.keySecret, data)));
}
async function staffOf(sb, req) {
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, ''); if (!token) return null;
  const { data: who, error } = await sb.auth.getUser(token); if (error || !who || !who.user) return null;
  const { data: mine } = await sb.from('staff').select('role,active').eq('user_id', who.user.id).maybeSingle();
  return mine && mine.active ? { id: who.user.id, role: mine.role } : null;
}
async function twSend(m) {
  try {
    const r = await fetch('https://api.twilio.com/2010-04-01/Accounts/' + TW.sid + '/Messages.json', { method: 'POST', headers: { Authorization: 'Basic ' + btoa(TW.sid + ':' + TW.token), 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ To: m.to, From: m.from, Body: m.body }).toString() });
    let j = null; try { j = await r.json(); } catch (_e) { /* no body */ }
    if (r.status === 201 || r.status === 200) return { ok: true, sid: (j && j.sid) || '' };
    return { ok: false, retry: r.status === 429 || r.status >= 500, error: String((j && j.message) || 'the phone service answered ' + r.status).slice(0, 200) };
  } catch (_e) { return { ok: false, retry: true, error: 'could not reach the phone service' }; }
}
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (req.method !== 'POST') return J({ ok: false, error: 'POST only' }, 405);
  const key = adminKey(); if (!key) return J({ ok: false, error: 'not set up' }, 500);
  const sb = createClient(Deno.env.get('SUPABASE_URL'), key, { auth: { persistSession: false, autoRefreshToken: false } });
  const db = dbOf(sb), now = Date.now(), u = new URL(req.url), step = u.searchParams.get('step') || '';
  try {
    if (step) { /* Twilio calling us */
      const raw = await req.text(); if (raw.length > 20000) return new Response('too big', { status: 413 });
      const form = Object.fromEntries(new URLSearchParams(raw));
      if (!(await fromTwilio(req, BASE + '?step=' + step, form))) return new Response('not allowed', { status: 403 });
      if (step === 'in') return XML(await phIncoming(db, form, BASE, now));
      if (step === 'done') return XML(await phDone(db, form, BASE, now));
      if (step === 'vm') return XML(await phVm(db, form, now));
      if (step === 'sms') return XML(await phSmsIn(db, form, now));
      if (step === 'out') { if (!String(form.From || form.Caller || '').startsWith('client:')) return new Response('not allowed', { status: 403 }); return XML(await phOut(db, form, BASE, now)); }
      if (step === 'outdone') return XML(await phOutDone(db, form, now));
      return new Response('unknown step', { status: 404 });
    }
    let b = {}; try { const raw = await req.text(); if (raw.length > 8000) throw new Error('too big'); b = JSON.parse(raw || '{}'); } catch (_e) { return J({ ok: false, error: 'bad request' }, 400); }
    if (b.action === 'tick') {
      const tk = Deno.env.get('CRM_TICK_KEY') || ''; if (!tk || req.headers.get('x-crm-key') !== tk) return J({ ok: false, error: 'not allowed' }, 401);
      if (MISSING().length) return J({ ok: true, skipped: 'not set up' });
      return J({ ok: true, ...(await phSendDue(db, twSend, now, 20)) });
    }
    const me = await staffOf(sb, req); if (!me) return J({ ok: false, error: 'Sign in to the CRM first.' }, 403);
    const miss = MISSING();
    if (b.action === 'status') { if (me.role !== 'owner') return J({ ok: false, error: 'Only the owner can see the phone setup.' }, 403); return J({ ok: true, ready: !miss.length, missing: miss, hooks: { voice: BASE + '?step=in', sms: BASE + '?step=sms', app: BASE + '?step=out' } }); }
    if (b.action === 'token') {
      const cfg = (await db.get('settings', 'phone')) || {};
      if (miss.length || !cfg.on) return J({ ok: false, off: true, error: 'The business phone number is not connected yet.' });
      const takes = me.role === 'owner' || me.role === 'va';
      return J({ ok: true, token: await voiceToken(takes ? me.role : 'staff_' + me.id.replace(/[^A-Za-z0-9]/g, '').slice(0, 24), takes), takesCalls: takes, number: phShow(cfg.number) });
    }
    if (b.action === 'spam') { if (me.role !== 'owner' && me.role !== 'va') return J({ ok: false, error: 'Only the owner or the VA can block a number.' }, 403); return J(await phSpam(db, String(b.contactId || ''), now, me.role)); }
    if (b.action === 'unblock') { if (me.role !== 'owner') return J({ ok: false, error: 'Only the owner can unblock a number.' }, 403); return J(await phUnblock(db, String(b.num || ''))); }
    if (b.action === 'recording') {
      const rec = String(b.rec || ''); if (!/^RE[0-9a-f]{32}$/i.test(rec) || miss.length) return J({ ok: false, error: 'That voicemail could not be found.' }, 404);
      const r = await fetch('https://api.twilio.com/2010-04-01/Accounts/' + TW.sid + '/Recordings/' + rec + '.mp3', { headers: { Authorization: 'Basic ' + btoa(TW.sid + ':' + TW.token) } });
      if (!r.ok) return J({ ok: false, error: 'That voicemail could not be played.' }, 404);
      return new Response(r.body, { status: 200, headers: { ...CORS, 'Content-Type': 'audio/mpeg', 'Cache-Control': 'private, max-age=3600' } });
    }
    return J({ ok: false, error: 'unknown action' }, 400);
  } catch (e) { console.error('crm-phone', e); return step ? XML('<?xml version="1.0" encoding="UTF-8"?><Response><Say voice="alice" language="en-AU">Sorry, something went wrong. Please try again shortly.</Say></Response>') : J({ ok: false, error: 'Something went wrong on the server.' }, 500); }
});
