/* ---------- client email replies -> CRM Inbox ---------- */
const mi_clean = (a) => { const m = String(a || '').trim().toLowerCase().replace(/^.*<([^>]+)>.*$/, '$1'); return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(m) ? m : ''; };
const mi_uid = () => [...crypto.getRandomValues(new Uint8Array(14))].map((b) => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
function mi_htmlToText(h) {
  return String(h || '').replace(/<(style|script|head)[\s\S]*?<\/\1>/gi, '').replace(/<blockquote[\s\S]*?<\/blockquote>/gi, '').replace(/<div class="gmail_quote[\s\S]*$/i, '')
    .replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|tr|li|h[1-6])>/gi, '\n').replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&#(\d+);/g, (_m, n) => String.fromCodePoint(+n));
}
/* keeps what the client wrote and drops the copy of our email underneath */
function mi_newText(t) {
  const lines = String(t || '').replace(/\r\n?/g, '\n').split('\n'), out = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i], two = (l + ' ' + (lines[i + 1] || '')).trim();
    if (/^On .{6,200} wrote:\s*$/i.test(l.trim()) || /^On .{6,300} wrote:\s*$/i.test(two)) break;
    if (/^-{2,}\s*(Original Message|Forwarded message)\s*-{2,}/i.test(l.trim())) break;
    if (/^(From|Sent|Von|De):\s.+/i.test(l.trim()) && /^(Sent|To|Date|Subject):\s/i.test((lines[i + 1] || '').trim())) break;
    if (/^_{10,}$/.test(l.trim())) break;
    if (/^>/.test(l)) continue;
    out.push(l);
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, 6000);
}
async function mailIn(db, ev, fetchEmail, forward, now) {
  if (!ev || ev.type !== 'email.received' || !ev.data || !ev.data.email_id) return { status: 200, body: { ok: true, skipped: 'not a received email' } };
  const eid = String(ev.data.email_id), actId = 'in' + eid.replace(/[^A-Za-z0-9]/g, '').slice(0, 36);
  if (await db.get('acts', actId) || await db.get('alerts', actId)) return { status: 200, body: { ok: true, already: true } };
  const em = await fetchEmail(eid);
  if (!em) return { status: 502, body: { ok: false, error: 'could not read the email from the email service' } };
  const from = mi_clean(em.from) || mi_clean(ev.data.from), subject = String(em.subject || ev.data.subject || '').replace(/[\r\n]+/g, ' ').slice(0, 240);
  const main = (await db.get('settings', 'main')) || {}, cfg = (await db.get('settings', 'mail')) || {};
  const own = [mi_clean(main.email), mi_clean(cfg.from)].filter(Boolean);
  const auto = em.headers && (/auto-(replied|generated)/i.test(String(em.headers['auto-submitted'] || '')) || em.headers['x-autoreply'] || /^(bulk|junk|list)$/i.test(String(em.headers.precedence || '')));
  const text = mi_newText(em.text || mi_htmlToText(em.html)) || '(no text in the email)';
  const files = (em.attachments || []).filter((x) => x && x.filename && x.content_disposition !== 'inline').map((x) => String(x.filename).slice(0, 120)).slice(0, 10);
  const rcpts = [].concat(em.to || [], em.received_for || [], ev.data.to || [], ev.data.received_for || []).map(mi_clean).filter(Boolean);
  let cid = ''; for (const r of rcpts) { const m = /\+c([A-Za-z0-9_-]{1,40})@/.exec(r); if (m) { cid = m[1]; break; } }
  let c = cid ? await db.get('contacts', cid) : null; if (!c) cid = '';
  if (!c && from) { const hit = (await db.all('contacts')).filter((x) => mi_clean(x.data.email) === from).sort((a, b) => (b.data.stageAt || b.data.created || 0) - (a.data.stageAt || a.data.created || 0))[0]; if (hit) { cid = hit.id; c = hit.data; } }
  const stat = (await db.get('settings', 'mailstat')) || {};
  if (own.includes(from) || auto) { await db.put('settings', 'mailstat', { ...stat, lastIn: { at: now, from, kept: false, why: auto ? 'automatic reply' : 'from your own address' } }); return { status: 200, body: { ok: true, skipped: auto ? 'auto reply' : 'own address' } }; }
  let fwd = '';
  try { if (forward && mi_clean(main.email)) fwd = await forward({ to: mi_clean(main.email), replyTo: from, subject: (c ? (c.name || 'Client') + ' replied: ' : 'Email to your CRM reply address: ') + (subject || '(no subject)'), text: (c ? '' : 'This sender is not a client in your CRM, so it was not added to the Inbox.\n\n') + 'From: ' + from + '\n\n' + text + (files.length ? '\n\nAttachments (open the original in Resend to download): ' + files.join(', ') : '') }); } catch (e) { fwd = String((e && e.message) || e).slice(0, 160); }
  if (!c) {
    await db.put('alerts', actId, { ts: now, read: false, text: 'An email came to your CRM reply address from ' + (from || 'an unknown sender') + ' (' + (subject || 'no subject') + '). They are not a client in the CRM, so it was not added to the Inbox' + (fwd ? '' : '. A copy was sent to your email') + '.' });
    await db.put('settings', 'mailstat', { ...stat, lastIn: { at: now, from, kept: false, why: 'not a client' } });
    return { status: 200, body: { ok: true, matched: false } };
  }
  await db.put('acts', actId, { type: 'email', contactId: cid, subject, text: text + (files.length ? '\n\n📎 ' + files.join(', ') : ''), ts: now, dir: 'in', mailIn: { id: eid, from, files } });
  await db.put('alerts', mi_uid(), { ts: now, read: false, contactId: cid, text: (c.name || 'A client') + ' replied by email' + (subject ? ': ' + subject : '') });
  await db.put('settings', 'mailstat', { ...stat, lastIn: { at: now, from, kept: true, name: c.name || '' }, fwdError: fwd || null });
  return { status: 200, body: { ok: true, matched: true, contact: cid } };
}
