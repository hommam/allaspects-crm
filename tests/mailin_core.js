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
/* Google's "X left a review" notification, forwarded from the owner's Gmail: reviewer, stars, text and the review's own id */
function mi_review(subject, raw) {
  const t = String(raw || ''), sm = /(\d)-star review/i.exec(t), lm = /https:\/\/business\.google\.com\/n\/\d+\/reviews\/([A-Za-z0-9_-]{10,})/.exec(t);
  if (!/left a review for/i.test(subject) || !sm || !lm) return null;
  const lines = t.replace(/<https?:[^>]*>/g, '').split(/\r?\n/).map((x) => x.trim());
  let i = lines.findIndex((x) => /^read review$/i.test(x)), name = '', body = [];
  if (i >= 0) { i++; while (i < lines.length && !lines[i]) i++; name = lines[i] || ''; i++; for (; i < lines.length && !/^reply to review$/i.test(lines[i]); i++) body.push(lines[i]); }
  if (!name) name = (/^(?:fwd?:\s*)?(.*?) left a review for/i.exec(subject) || [])[1] || 'Google review';
  return { rid: lm[1], stars: Math.max(1, Math.min(5, +sm[1])), name: name.slice(0, 80), text: body.join('\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, 2000), link: lm[0] };
}
/* team whose members' first names appear most in the review; a tie or no name means the owner picks */
function mi_reviewTeam(text, team) {
  const x = ' ' + String(text || '').toLowerCase().replace(/[^a-z]+/g, ' ') + ' ', score = {};
  for (const m of team) { const crew = String(m.crew || '').trim(), fn = String(m.name || '').trim().split(/\s+/)[0].toLowerCase().replace(/[^a-z]/g, ''); if (!crew || m.archived || fn.length < 2) continue; if (x.includes(' ' + fn + ' ') || x.includes(' ' + fn + 's ')) score[crew] = (score[crew] || 0) + 1; else score[crew] = score[crew] || 0; }
  const top = Object.entries(score).filter((e) => e[1] > 0).sort((a, b) => b[1] - a[1]);
  return top.length && (top.length === 1 || top[0][1] > top[1][1]) ? top[0][0] : '';
}
const mi_sydDay = (ms) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Sydney', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms));
async function mailIn(db, ev, fetchEmail, forward, now) {
  if (!ev || ev.type !== 'email.received' || !ev.data || !ev.data.email_id) return { status: 200, body: { ok: true, skipped: 'not a received email' } };
  const eid = String(ev.data.email_id), actId = 'in' + eid.replace(/[^A-Za-z0-9]/g, '').slice(0, 36);
  if (await db.get('acts', actId) || await db.get('alerts', actId)) return { status: 200, body: { ok: true, already: true } };
  const em = await fetchEmail(eid);
  if (!em) return { status: 502, body: { ok: false, error: 'could not read the email from the email service' } };
  const from = mi_clean(em.from) || mi_clean(ev.data.from), subject = String(em.subject || ev.data.subject || '').replace(/[\r\n]+/g, ' ').slice(0, 240);
  const main = (await db.get('settings', 'main')) || {}, cfg = (await db.get('settings', 'mail')) || {};
  const rawText = String(em.text || mi_htmlToText(em.html) || '');
  if (from === 'businessprofile-noreply@google.com') {
    const rv = mi_review(subject, rawText);
    if (rv) {
      const rid = 'g' + rv.rid.replace(/[^A-Za-z0-9]/g, '').slice(-40);
      if (await db.get('reviews', rid)) return { status: 200, body: { ok: true, already: true, review: rid } };
      const team = mi_reviewTeam(rv.text, (await db.all('team')).map((x) => x.data));
      await db.put('reviews', rid, { date: mi_sydDay(now), stars: rv.stars, name: rv.name, text: rv.text, team, link: rv.link, src: 'google', created: now });
      await db.put('alerts', actId, { ts: now, read: false, kind: 'review', text: 'New ' + rv.stars + '-star Google review from ' + rv.name + (rv.stars === 5 ? (team ? ', credited to ' + team + '.' : '. No team could be matched from the names in it: pick the team in Employees.') : '. Only 5-star reviews count for the bonus.') });
      const st0 = (await db.get('settings', 'mailstat')) || {}; await db.put('settings', 'mailstat', { ...st0, lastReview: { at: now, name: rv.name, stars: rv.stars, team } });
      return { status: 200, body: { ok: true, review: rid, team } };
    }
  }
  const gfwd = from === 'forwarding-noreply@google.com'; /* Gmail's "confirm forwarding" email must reach the owner */
  const own = [mi_clean(main.email), mi_clean(cfg.from)].filter(Boolean);
  const auto = !gfwd && em.headers && (/auto-(replied|generated)/i.test(String(em.headers['auto-submitted'] || '')) || em.headers['x-autoreply'] || /^(bulk|junk|list)$/i.test(String(em.headers.precedence || '')));
  const text = (gfwd ? rawText.trim().slice(0, 6000) : mi_newText(em.text || mi_htmlToText(em.html))) || '(no text in the email)';
  const files = (em.attachments || []).filter((x) => x && x.filename && x.content_disposition !== 'inline').map((x) => String(x.filename).slice(0, 120)).slice(0, 10);
  const rcpts = [].concat(em.to || [], em.received_for || [], ev.data.to || [], ev.data.received_for || []).map(mi_clean).filter(Boolean);
  let cid = ''; for (const r of rcpts) { const m = /\+c([A-Za-z0-9_-]{1,40})@/.exec(r); if (m) { cid = m[1]; break; } }
  let c = cid ? await db.get('contacts', cid) : null; if (!c) cid = '';
  if (!c && from) { const hit = (await db.all('contacts')).filter((x) => mi_clean(x.data.email) === from).sort((a, b) => (b.data.stageAt || b.data.created || 0) - (a.data.stageAt || a.data.created || 0))[0]; if (hit) { cid = hit.id; c = hit.data; } }
  const stat = (await db.get('settings', 'mailstat')) || {};
  if (own.includes(from) || auto) { await db.put('settings', 'mailstat', { ...stat, lastIn: { at: now, from, kept: false, why: auto ? 'automatic reply' : 'from your own address' } }); return { status: 200, body: { ok: true, skipped: auto ? 'auto reply' : 'own address' } }; }
  let fwd = '';
  try { if (!c && forward && mi_clean(main.email)) fwd = await forward({ to: mi_clean(main.email), replyTo: from, subject: (c ? (c.name || 'Client') + ' replied: ' : 'Email to your CRM reply address: ') + (subject || '(no subject)'), text: (c ? '' : 'This sender is not a client in your CRM, so it was not added to the Inbox.\n\n') + 'From: ' + from + '\n\n' + text + (files.length ? '\n\nAttachments (open the original in Resend to download): ' + files.join(', ') : '') }); } catch (e) { fwd = String((e && e.message) || e).slice(0, 160); }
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
