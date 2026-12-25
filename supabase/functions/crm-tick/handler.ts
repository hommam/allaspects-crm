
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
function mailHtml(text, biz) {
  const body = escH(text).replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"])/g, '<a href="$1" style="color:#1f6b2a">$1</a>').replace(/\r?\n/g, '<br>');
  return '<!doctype html><html><body style="margin:0;padding:0;background:#ffffff">' +
    '<div style="max-width:600px;margin:0 auto;padding:24px 20px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;color:#17241a;background:#ffffff">' +
    body + '</div></body></html>';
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
      r = await resendPost(key, { from: biz + ' <' + from + '>', to: [testTo], reply_to: replyTo, subject: 'Test email from your CRM', text, html: mailHtml(text, biz) }, 'crm-test-' + req.at);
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
          const payload = { from: biz + ' <' + from + '>', to: [to], reply_to: replyTo, subject: (mode === 'test' ? '[TEST] ' : '') + subject, text, html: mailHtml(text, biz) };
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
    return { status: 200, body: out };
  } catch (e) {
    const msg = String((e && e.message) || e).slice(0, 300);
    await stamp({ ...prev, running: 0, ok: false, lastError: msg, lastErrorAt: Date.now() });
    return { status: 500, body: { ok: false, error: msg } };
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
  const t = only === 'send' ? { status: 200, body: { ok: true } } : await tick(sb);
  let mail;
  try { mail = await sendMail(sb); } catch (e) { mail = { error: String((e && e.message) || e).slice(0, 200) }; }
  return json({ ...t.body, mail }, t.status);
});
