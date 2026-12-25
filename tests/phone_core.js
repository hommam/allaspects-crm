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
