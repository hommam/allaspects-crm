// Sends a short file link to the right Supabase storage: the live database for the live address,
// the staging database for every other address.
const LIVE = 'https://orlrhlsvsnstbabqwsmg.supabase.co';
const STAGING = 'https://rnzjxndyoshheijjkire.supabase.co';
export function fileRedirect({ request, params }) {
  const host = new URL(request.url).hostname.toLowerCase();
  const base = host === 'crm.allaspectslandscape.com.au' ? LIVE : STAGING;
  const parts = [].concat(params.path || []).map((p) => encodeURIComponent(decodeURIComponent(p)));
  if (!parts.length) return new Response('Not found', { status: 404 });
  return Response.redirect(base + '/storage/v1/object/public/crm-files/' + parts.join('/'), 302);
}
