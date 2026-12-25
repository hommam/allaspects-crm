/* ---------- Xero: copy clients and invoices across, record payments ---------- */
const X_AUTH = 'https://login.xero.com/identity/connect/authorize', X_TOKEN = 'https://identity.xero.com/connect/token', X_CONN = 'https://api.xero.com/connections', X_API = 'https://api.xero.com/api.xro/2.0';
const X_SCOPES = 'offline_access accounting.invoices accounting.payments accounting.contacts accounting.settings.read';
const x_uid = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
const x_ymd = (t) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Sydney', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(t));
const x_items = (r) => (r && r.items && r.items.length ? r.items : (r && r.price ? [{ desc: r.service || 'Service', qty: 1, price: +r.price }] : []));
const x_total = (r) => Math.round(x_items(r).reduce((s, x) => s + (+x.qty || 0) * (+x.price || 0), 0) * 100) / 100;
const x_err = (j, status) => { try { const v = [].concat(...((j && j.Elements) || []).map((e) => (e.ValidationErrors || []).map((m) => m.Message))); if (v.length) return v.join(' ').slice(0, 220); } catch (_e) { /* fall through */ } return String((j && (j.Message || j.Detail || j.error_description || j.error || j.Title)) || ('Xero replied ' + status)).slice(0, 220); };
const x_q = (s) => String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"');

async function xStatus(db, patch) { const cur = (await db.get('settings', 'xero')) || {}; const nx = { ...cur, ...patch }; await db.put('settings', 'xero', nx); return nx; }

/* a working access token, refreshing it when needed. Refresh tokens are single-use, so the new one is saved before anything else. */
async function xToken(io, now) {
  const tok = await io.secret.get();
  if (!tok || !tok.refresh) return null;
  if (tok.access && tok.exp - 90000 > now) return tok;
  const r = await io.http('POST', X_TOKEN, { form: { grant_type: 'refresh_token', refresh_token: tok.refresh }, basic: true });
  if (r.status === 200 && r.json && r.json.access_token) {
    const nx = { ...tok, access: r.json.access_token, refresh: r.json.refresh_token || tok.refresh, exp: now + (r.json.expires_in || 1800) * 1000 };
    await io.secret.put(nx); return nx;
  }
  if (r.status === 400 || r.status === 401) { await xStatus(io.db, { needsReconnect: true, lastError: 'Xero needs to be connected again (the approval expired or was removed).', lastErrorAt: now }); return null; }
  await xStatus(io.db, { lastError: 'Could not reach Xero to renew the connection (' + r.status + ').', lastErrorAt: now }); return null;
}
const xCall = (io, tok, method, path, body, idem) => io.http(method, X_API + path, { bearer: tok.access, tenant: tok.tenantId, json: body, idem });

function xStart(io, state) { return X_AUTH + '?response_type=code&client_id=' + encodeURIComponent(io.env.clientId) + '&redirect_uri=' + encodeURIComponent(io.env.redirect) + '&scope=' + encodeURIComponent(X_SCOPES) + '&state=' + encodeURIComponent(state); }

async function xCallback(io, q, now) {
  const st = await io.state.get();
  if (!q.state || !st || st.state !== q.state || now - st.at > 15 * 60000) return { ok: false, error: 'This approval link has expired. Go back to the CRM and press Connect to Xero again.' };
  await io.state.put(null);
  if (q.error || !q.code) return { ok: false, error: 'Xero was not connected' + (q.error ? ' (' + String(q.error).slice(0, 60) + ')' : '') + '.' };
  const r = await io.http('POST', X_TOKEN, { form: { grant_type: 'authorization_code', code: q.code, redirect_uri: io.env.redirect }, basic: true });
  if (r.status !== 200 || !r.json || !r.json.access_token || !r.json.refresh_token) return { ok: false, error: 'Xero did not accept the approval: ' + x_err(r.json, r.status) };
  const c = await io.http('GET', X_CONN, { bearer: r.json.access_token });
  const orgs = (c.status === 200 && Array.isArray(c.json) ? c.json : []).filter((o) => o.tenantType === 'ORGANISATION');
  if (!orgs.length) return { ok: false, error: 'No Xero organisation was approved. Press Connect to Xero again and choose your organisation.' };
  const org = orgs.sort((a, b) => String(b.updatedDateUtc || '').localeCompare(String(a.updatedDateUtc || '')))[0];
  await io.secret.put({ access: r.json.access_token, refresh: r.json.refresh_token, exp: now + (r.json.expires_in || 1800) * 1000, tenantId: org.tenantId, connectionId: org.id });
  const cur = (await io.db.get('settings', 'xero')) || {};
  const sameOrg = cur.tenantId === org.tenantId;
  await io.db.put('settings', 'xero', { connected: true, org: org.tenantName || 'your Xero organisation', tenantId: org.tenantId, since: sameOrg && cur.since ? cur.since : now, connectedAt: now, map: sameOrg ? (cur.map || {}) : {}, mapNames: sameOrg ? (cur.mapNames || {}) : {}, needsReconnect: false, lastError: '', lastSync: sameOrg ? (cur.lastSync || 0) : 0, pushed: sameOrg ? (cur.pushed || 0) : 0 });
  return { ok: true, org: org.tenantName };
}

async function xAccounts(io, now) {
  const tok = await xToken(io, now); if (!tok) return { ok: false, error: 'Xero is not connected.' };
  const r = await xCall(io, tok, 'GET', '/Accounts?where=' + encodeURIComponent('Status=="ACTIVE"'));
  if (r.status !== 200) return { ok: false, error: 'Could not read your Xero accounts: ' + x_err(r.json, r.status) };
  const A = (r.json.Accounts || []).map((a) => ({ id: a.AccountID, code: a.Code || '', name: a.Name, type: a.Type, pay: !!a.EnablePaymentsToAccount, tax: a.TaxType || '' }));
  const lab = (a) => (a.code ? a.code + ' · ' : '') + a.name;
  return { ok: true, sales: A.filter((a) => (a.type === 'REVENUE' || a.type === 'SALES') && a.code).map((a) => ({ id: a.code, label: lab(a) })), money: A.filter((a) => a.type === 'BANK' || a.pay).map((a) => ({ id: a.id, label: lab(a) + (a.type === 'BANK' ? ' (bank account)' : '') })) };
}
async function xSaveMap(io, body) {
  const m = body.map || {}, n = body.names || {}, cl = (v) => String(v || '').slice(0, 80);
  const map = { sales: cl(m.sales), transfer: cl(m.transfer), cash: cl(m.cash) }, mapNames = { sales: cl(n.sales), transfer: cl(n.transfer), cash: cl(n.cash) };
  if (!map.sales || !map.transfer || !map.cash) return { ok: false, error: 'Choose all three accounts first.' };
  await xStatus(io.db, { map, mapNames }); return { ok: true };
}
async function xDisconnect(io, now) {
  const tok = await io.secret.get();
  if (tok && tok.connectionId) { const t = await xToken(io, now); if (t) await io.http('DELETE', X_CONN + '/' + tok.connectionId, { bearer: t.access }); }
  await io.secret.put(null);
  await xStatus(io.db, { connected: false, needsReconnect: false, lastError: '' }); return { ok: true };
}

async function xContact(io, tok, cid, c) {
  if (c.xeroId) return { id: c.xeroId };
  const name = String(c.name || '').trim() || 'CRM client ' + cid, email = String(c.email || '').trim();
  const find = async (where) => { const r = await xCall(io, tok, 'GET', '/Contacts?where=' + encodeURIComponent(where)); if (r.status === 429) return { rate: true }; const hit = r.status === 200 && (r.json.Contacts || []).find((k) => k.ContactStatus !== 'ARCHIVED'); return hit ? { id: hit.ContactID } : {}; };
  let f = email ? await find('EmailAddress=="' + x_q(email) + '"') : {}; if (f.rate) return f;
  if (!f.id) { f = await find('Name=="' + x_q(name) + '"'); if (f.rate) return f; }
  if (!f.id) {
    const body = { Contacts: [{ Name: name, ...(email ? { EmailAddress: email } : {}), ...(c.phone ? { Phones: [{ PhoneType: 'MOBILE', PhoneNumber: String(c.phone).slice(0, 50) }] } : {}), ...(c.address ? { Addresses: ['POBOX', 'STREET'].map((t) => ({ AddressType: t, AddressLine1: String(c.address).slice(0, 500) })) } : {}) }] };
    const r = await xCall(io, tok, 'POST', '/Contacts', body, 'crm-contact-' + cid);
    if (r.status === 429) return { rate: true };
    if (r.status !== 200 || !r.json.Contacts || !r.json.Contacts[0] || !r.json.Contacts[0].ContactID) return { error: 'client not copied: ' + x_err(r.json, r.status) };
    f = { id: r.json.Contacts[0].ContactID };
  }
  const fresh = await io.db.get('contacts', cid); if (fresh) await io.db.put('contacts', cid, { ...fresh, xeroId: f.id });
  return f;
}

/* pushes whatever is waiting: new sent invoices, then payments. Safe to run again and again. */
async function xSync(io, now, limit) {
  const st = (await io.db.get('settings', 'xero')) || {};
  if (!st.connected || st.needsReconnect) return { ok: true, skipped: 'not connected' };
  const map = st.map || {}; if (!map.sales || !map.transfer || !map.cash) return { ok: true, skipped: 'accounts not chosen' };
  const main = (await io.db.get('settings', 'main')) || {}, gst = main.gst !== false;
  const invs = (await io.db.all('invoices')).filter((r) => r.id[0] !== '_');
  const due = (x) => !x || !x.error || now - (x.errorAt || 0) > (Math.min(x.tries || 1, 6)) * 15 * 60000;
  const wantInv = invs.filter((r) => { const d = r.data, x = d.xero || {}; return !x.id && (d.status === 'sent' || d.status === 'paid') && ((d.sentAt || d.created || 0) >= (st.since || 0) || x.want) && due(x); });
  const wantPay = invs.filter((r) => { const d = r.data, x = d.xero || {}; return x.id && !x.payId && d.status === 'paid' && due(x.pay); });
  const wantFlag = invs.filter((r) => { const d = r.data, x = d.xero || {}; return x.payId && d.status !== 'paid' && !x.unpaidFlag; });
  const out = { ok: true, invoices: 0, payments: 0, problems: 0, waiting: 0 };
  if (!wantInv.length && !wantPay.length && !wantFlag.length) return out;
  const tok = await xToken(io, now); if (!tok) return { ok: false, error: 'not connected' };
  const save = async (id, fn) => { const fresh = await io.db.get('invoices', id); if (!fresh) return; await io.db.put('invoices', id, { ...fresh, xero: fn(fresh.xero || {}) }); };
  let budget = limit || 8, rate = false;
  const num = (d) => (d.num ? 'INV-' + String(d.num).padStart(6, '0') : ''); /* same shape as Xero's own numbers, e.g. INV-000562 */
  for (const r of wantInv.sort((a, b) => (a.data.sentAt || 0) - (b.data.sentAt || 0))) {
    if (budget <= 0 || rate) { out.waiting++; continue; } budget--;
    const d = r.data, c = await io.db.get('contacts', d.contactId);
    const fail = async (m) => { out.problems++; await save(r.id, (x) => ({ ...x, error: m, errorAt: now, tries: (x.tries || 0) + 1 })); };
    if (!c) { await fail('the client record no longer exists'); continue; }
    const items = x_items(d); if (!items.length || !(x_total(d) > 0)) { await fail('the invoice has no amount'); continue; }
    const k = await xContact(io, tok, d.contactId, c); if (k.rate) { rate = true; out.waiting++; continue; } if (!k.id) { await fail(k.error || 'client not copied'); continue; }
    const body = { Invoices: [{ Type: 'ACCREC', Contact: { ContactID: k.id }, Date: d.issued || x_ymd(d.sentAt || now), DueDate: d.due || d.issued || x_ymd(now), LineAmountTypes: gst ? 'Inclusive' : 'NoTax', InvoiceNumber: num(d) || undefined, Reference: 'CRM ' + (num(d) || r.id), Status: 'AUTHORISED', SentToContact: true, LineItems: items.map((it) => ({ Description: String(it.desc || it.name || 'Service').slice(0, 3900), Quantity: +it.qty || 1, UnitAmount: Math.round((+it.price || 0) * 100) / 100, AccountCode: map.sales })) }] };
    const p = await xCall(io, tok, 'PUT', '/Invoices', body, 'crm-inv-' + r.id);
    if (p.status === 429) { rate = true; out.waiting++; continue; }
    const xi = p.status === 200 && p.json.Invoices && p.json.Invoices[0];
    if (!xi || !xi.InvoiceID || (xi.HasErrors)) {
      // already in Xero from an earlier run whose result was lost? adopt it instead of reporting a duplicate number
      const msg = x_err(p.json, p.status);
      if (/unique/i.test(msg) && num(d)) { const g = await xCall(io, tok, 'GET', '/Invoices?InvoiceNumbers=' + encodeURIComponent(num(d))); const ex = g.status === 200 && (g.json.Invoices || []).find((v) => v.Reference === 'CRM ' + num(d) && v.Status !== 'DELETED' && v.Status !== 'VOIDED'); if (ex) { await save(r.id, () => ({ id: ex.InvoiceID, number: ex.InvoiceNumber, at: now, total: ex.Total })); out.invoices++; continue; } }
      await fail(msg); continue;
    }
    await save(r.id, () => ({ id: xi.InvoiceID, number: xi.InvoiceNumber || num(d), at: now, total: xi.Total })); out.invoices++;
  }
  for (const r of wantPay) {
    if (budget <= 0 || rate) { out.waiting++; continue; } budget--;
    const d = r.data, acct = d.paidBy === 'cash' ? map.cash : d.paidBy === 'transfer' ? map.transfer : '';
    const fail = async (m) => { out.problems++; await save(r.id, (x) => ({ ...x, pay: { error: m, errorAt: now, tries: ((x.pay || {}).tries || 0) + 1 } })); };
    if (!acct) { await fail('payment not copied: mark it paid again and choose cash or direct transfer'); continue; }
    const p = await xCall(io, tok, 'PUT', '/Payments', { Invoice: { InvoiceID: d.xero.id }, Account: { AccountID: acct }, Date: x_ymd(d.paidAt || now), Amount: x_total(d), Reference: d.paidBy === 'cash' ? 'Cash' : 'Direct transfer' }, 'crm-pay-' + r.id + '-' + (d.paidAt || 0));
    if (p.status === 429) { rate = true; out.waiting++; continue; }
    const xp = p.status === 200 && p.json.Payments && p.json.Payments[0];
    if (!xp || !xp.PaymentID) { await fail('payment not copied: ' + x_err(p.json, p.status)); continue; }
    await save(r.id, (x) => { const n = { ...x, payId: xp.PaymentID, payAt: now, payBy: d.paidBy }; delete n.pay; delete n.unpaidFlag; return n; }); out.payments++;
  }
  for (const r of wantFlag) {
    await save(r.id, (x) => ({ ...x, unpaidFlag: now }));
    await io.db.put('alerts', 'xu' + r.id.replace(/[^A-Za-z0-9]/g, '').slice(0, 30) + String(now).slice(-5), { ts: now, read: false, contactId: r.data.contactId, text: 'Invoice ' + num(r.data) + ' was marked unpaid in the CRM, but Xero still shows it paid. Remove the payment in Xero if it was a mistake.' });
  }
  const probs = (await io.db.all('invoices')).filter((r) => r.id[0] !== '_' && r.data.xero && (r.data.xero.error || (r.data.xero.pay && r.data.xero.pay.error)));
  await xStatus(io.db, { lastSync: now, pushed: (st.pushed || 0) + out.invoices, paid: (st.paid || 0) + out.payments, problems: probs.length, waiting: out.waiting, lastError: rate ? 'Xero asked the CRM to slow down. The rest will be copied shortly.' : '', lastErrorAt: rate ? now : 0 });
  return out;
}
