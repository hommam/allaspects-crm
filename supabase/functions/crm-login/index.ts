// @ts-nocheck
// All Aspects CRM: staff login invites and password reset emails.
// "invite" can only be used by the signed-in owner. "forgot" is open, but only ever emails an existing staff login.
import { createClient } from 'npm:@supabase/supabase-js@2';

const SITE = (Deno.env.get('CRM_SITE_URL') || 'https://crm.allaspectslandscape.com.au').replace(/\/+$/, '');
const CORS = { 'Access-Control-Allow-Origin': SITE, 'Vary': 'Origin', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Max-Age': '86400' };
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const ROLES = { tech: 'tech', crew: 'crew', trial: 'trial', sales: 'sales', va: 'va' };
const ROLE_L = { tech: 'Technician', crew: 'Crew member', trial: 'Paid trial employee', sales: 'Sales rep', va: 'VA' };
const cleanAddr = (a) => { const m = String(a || '').trim().toLowerCase(); return m.length <= 200 && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(m) ? m : ''; };
const like = (s) => s.replace(/[\\%_]/g, '\\$&');
const escH = (t) => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function adminKey() {
  try { const k = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}'); if (k && k.default) return k.default; } catch (_e) { /* not set */ }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
}
async function getDoc(sb, col, id) { const { data } = await sb.from('docs').select('data').eq('col', col).eq('id', id).maybeSingle(); return (data && data.data) || null; }

async function sendLink(sb, to, kind, hashed, name, role, welcome) {
  const key = Deno.env.get('RESEND_API_KEY') || '';
  if (!key) return 'The email service key (RESEND_API_KEY) is missing from this function’s secrets.';
  const main = (await getDoc(sb, 'settings', 'main')) || {}; const mail = (await getDoc(sb, 'settings', 'mail')) || {};
  const biz = String(main.biz || 'All Aspects Landscapes').replace(/[<>"\r\n]/g, '');
  const from = cleanAddr(mail.from) || cleanAddr(main.email);
  if (!from) return 'No “send from” email address is set in the CRM’s Email sending box.';
  const link = SITE + '/?k=' + kind + '&t=' + encodeURIComponent(hashed);
  const hi = name ? 'Hi ' + String(name).split(/\s+/)[0] + ',' : 'Hi,';
  const subject = welcome ? 'Your login for the ' + biz + ' CRM' : 'Reset your ' + biz + ' CRM password';
  const text = welcome
    ? hi + '\n\nYou’ve been given a login for the ' + biz + ' CRM' + (role ? ' as ' + role : '') + '.\n\nOpen this link to choose your password:\n' + link + '\n\nThe link works once. If it has expired, ask Harry to send a new one.\n\nAfter that, sign in any time at ' + SITE + ' with this email address and your password.'
    : hi + '\n\nOpen this link to choose a new password for the ' + biz + ' CRM:\n' + link + '\n\nThe link works once and expires soon. If you didn’t ask for this, you can ignore this email and your password stays the same.';
  const html = '<!doctype html><html><body style="margin:0;padding:0;background:#ffffff"><div style="max-width:600px;margin:0 auto;padding:24px 20px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;color:#17241a;background:#ffffff">' +
    escH(text).replace(escH(link), '<a href="' + escH(link) + '" style="display:inline-block;background:#12411c;color:#ffffff;font-weight:bold;text-decoration:none;padding:12px 18px;border-radius:10px;margin:6px 0">' + (welcome ? 'Choose your password' : 'Choose a new password') + '</a><br><span style="font-size:13px;color:#3a463d">Or copy this link: ' + escH(link) + '</span>').replace(/\r?\n/g, '<br>') + '</div></body></html>';
  try {
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: biz + ' <' + from + '>', to: [to], subject, text, html }) });
    if (r.ok) return '';
    let j = {}; try { j = await r.json(); } catch (_e) { /* no body */ }
    return 'The email service refused it: ' + String(j.message || j.error || r.status).slice(0, 200);
  } catch (e) { return 'Could not reach the email service: ' + String((e && e.message) || e).slice(0, 160); }
}

async function invite(sb, req, body) {
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token) return json({ ok: false, error: 'Please sign in again.' }, 401);
  const { data: who, error: we } = await sb.auth.getUser(token);
  if (we || !who || !who.user) return json({ ok: false, error: 'Please sign in again.' }, 401);
  const { data: mine } = await sb.from('staff').select('role,active').eq('user_id', who.user.id).maybeSingle();
  if (!mine || !mine.active || mine.role !== 'owner') return json({ ok: false, error: 'Only the owner can invite staff.' }, 403);
  const email = cleanAddr(body.email); const memberId = String(body.memberId || '').slice(0, 60);
  if (!email) return json({ ok: false, error: 'That email address doesn’t look right.' }, 400);
  const m = memberId ? await getDoc(sb, 'team', memberId) : null;
  if (!m) return json({ ok: false, error: 'That employee record no longer exists.' }, 400);
  if (m.archived) return json({ ok: false, error: 'This employee is archived. Restore them first.' }, 400);
  const role = ROLES[m.role] || 'tech';
  let { data: row } = await sb.from('staff').select('user_id,email,role,member_id').ilike('email', like(email)).maybeSingle();
  if (row && row.role === 'owner') return json({ ok: false, error: 'That is the owner’s login. Use a different email address for this employee.' }, 400);
  if (row && row.member_id && row.member_id !== memberId && row.role !== 'pending') {
    const other = await getDoc(sb, 'team', row.member_id);
    if (other && !other.archived) return json({ ok: false, error: 'That email is already the login for ' + (other.name || 'another employee') + '. Remove their access first, or use a different email.' }, 400);
  }
  let kind = row ? 'recovery' : 'invite';
  let { data: gl, error: ge } = await sb.auth.admin.generateLink({ type: kind, email });
  if (ge && kind === 'invite' && /already|registered|exists/i.test(ge.message || '')) { kind = 'recovery'; ({ data: gl, error: ge } = await sb.auth.admin.generateLink({ type: kind, email })); }
  if (ge || !gl || !gl.properties || !gl.properties.hashed_token || !gl.user) return json({ ok: false, error: 'Couldn’t create the login: ' + String((ge && ge.message) || 'no link returned').slice(0, 200) }, 500);
  const uid = gl.user.id;
  let r = await sb.from('staff').update({ member_id: null, role: 'pending' }).eq('member_id', memberId).neq('user_id', uid).neq('role', 'owner');
  if (r.error) return json({ ok: false, error: 'Couldn’t update logins: ' + r.error.message }, 500);
  r = await sb.from('staff').upsert({ user_id: uid, email, role, member_id: memberId, active: true }, { onConflict: 'user_id' });
  if (r.error) return json({ ok: false, error: 'Couldn’t link the login: ' + r.error.message }, 500);
  const problem = await sendLink(sb, email, kind, gl.properties.hashed_token, m.name, ROLE_L[m.role] || 'Technician', kind === 'invite' || !gl.user.last_sign_in_at);
  if (problem) return json({ ok: false, linked: true, error: 'The login was created, but the email didn’t send. ' + problem });
  return json({ ok: true, email, role, existing: kind === 'recovery' });
}

async function forgot(sb, body) {
  const done = json({ ok: true });
  const email = cleanAddr(body.email); if (!email) return done;
  const { data: row } = await sb.from('staff').select('user_id,role,active,member_id').ilike('email', like(email)).maybeSingle();
  if (!row || !row.active || row.role === 'pending') return done;
  const { data: u } = await sb.auth.admin.getUserById(row.user_id);
  const meta = (u && u.user && u.user.app_metadata) || {};
  if (meta.crm_reset_at && Date.now() - meta.crm_reset_at < 5 * 60 * 1000) return done;
  const { data: gl, error: ge } = await sb.auth.admin.generateLink({ type: 'recovery', email });
  if (ge || !gl || !gl.properties || !gl.properties.hashed_token) return done;
  await sb.auth.admin.updateUserById(row.user_id, { app_metadata: { ...meta, crm_reset_at: Date.now() } });
  const m = row.member_id ? await getDoc(sb, 'team', row.member_id) : null;
  await sendLink(sb, email, 'recovery', gl.properties.hashed_token, m && m.name, '', false);
  return done;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ ok: false, error: 'not allowed' }, 405);
  const key = adminKey();
  if (!key) return json({ ok: false, error: 'no database key available to the function' }, 500);
  const sb = createClient(Deno.env.get('SUPABASE_URL'), key, { auth: { persistSession: false, autoRefreshToken: false } });
  let body = {}; try { body = (await req.json()) || {}; } catch (_e) { /* empty */ }
  try {
    if (body.action === 'invite') return await invite(sb, req, body);
    if (body.action === 'forgot') return await forgot(sb, body);
    return json({ ok: false, error: 'unknown action' }, 400);
  } catch (e) { return json({ ok: false, error: String((e && e.message) || e).slice(0, 200) }, 500); }
});
