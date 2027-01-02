/**
 * Lead source tracking: works out how a visitor found the website (a Meta ad,
 * Google search, another site...), remembers it, and sends it with the quote
 * form so the CRM can show it on the lead.
 *
 * Two visits are remembered: the first one we could recognise (how they found
 * us) and the latest one (what brought them back). Nothing that identifies the
 * person or their ad click is stored here: only the kind of visit, the names of
 * the campaign and ad, and the page they landed on. (Meta's own Pixel keeps a
 * click number of its own, see metaIds.ts.)
 *
 * To see which ad a lead came from, the ad needs these URL parameters in Meta
 * Ads Manager (Meta fills in the names by itself):
 *   utm_source={{site_source_name}}&utm_medium=paid&utm_campaign={{campaign.name}}&utm_term={{adset.name}}&utm_content={{ad.name}}
 * Without them the visit still shows as Facebook or Instagram, but not which ad,
 * or whether it was an ad at all.
 */
const STORAGE_KEY = "aal_lead_track";
const OLD_KEY = "aal_lead_source"; // what this site stored before, kept working for returning visitors
const MAX_AGE = 90 * 24 * 60 * 60 * 1000;
const PAID = /^(paid|cpc|ppc|cpm|ads?|paid[-_ ]?social|social[-_ ]?paid|paid[-_ ]?search)$/;
const META_TAG = /^(fb|ig|an|msg|th|meta|facebook|instagram|messenger|threads|audience_network)([._-]|$)/;
const SEARCH_SITE = /(^|\.)(bing|duckduckgo|ecosia|yandex|startpage|qwant|search\.brave)\.[a-z.]{2,6}$|(^|\.)search\.yahoo\.com$|(^|\.)yahoo\.com$/;
const OWN_SITE = /(^|\.)allaspectslandscape\.com\.au$/;
/** Trims a tag's text. Drops placeholders that Meta or Google never filled in. */
function tag(params, name) {
    const text = (params.get(name) ?? "").replace(/\s+/g, " ").trim().slice(0, 120);
    return /\{.*\}/.test(text) ? "" : text;
}
function metaName(text) {
    if (/^(ig|instagram)/.test(text) || /(^|\.)instagram\.com$/.test(text))
        return "Instagram";
    if (/^(fb|facebook)/.test(text) || /(^|\.)(facebook|fb)\.com$/.test(text))
        return "Facebook";
    if (/^(msg|messenger)/.test(text) || /(^|\.)messenger\.com$/.test(text))
        return "Messenger";
    if (/^(th$|threads)/.test(text) || /(^|\.)threads\.(net|com)$/.test(text))
        return "Threads";
    return undefined;
}
/** Works out where a single visit came from, using its page URL and referrer. */
export function readVisit(pageUrl, referrer, now = Date.now()) {
    let params = new URLSearchParams();
    let page = "";
    let here = "";
    try {
        const url = new URL(pageUrl);
        params = url.searchParams;
        page = url.pathname.slice(0, 120);
        here = url.hostname.toLowerCase();
    }
    catch {
        /* no usable address */
    }
    let from = "";
    try {
        from = new URL(referrer).hostname.toLowerCase();
    }
    catch {
        /* no referrer */
    }
    // Moving around our own site isn't a new visit from somewhere.
    if (from === here || OWN_SITE.test(from))
        from = "";
    const source = tag(params, "utm_source").toLowerCase();
    const medium = tag(params, "utm_medium").toLowerCase();
    const visit = (ch, on) => {
        const found = { ch, page, at: now };
        if (on)
            found.on = on.slice(0, 60);
        const campaign = tag(params, "utm_campaign");
        const adset = tag(params, "utm_term");
        const ad = tag(params, "utm_content");
        if (campaign)
            found.campaign = campaign;
        if (adset && ch === "meta_ad")
            found.adset = adset;
        if (ad)
            found.ad = ad;
        return found;
    };
    const metaTagged = META_TAG.test(source);
    const fromMeta = /(^|\.)(facebook|instagram|fb|messenger|threads)\.(com|net)$/.test(from);
    if (metaTagged && PAID.test(medium))
        return visit("meta_ad", metaName(source) ?? metaName(from));
    // A tag for somewhere else wins over fbclid: it says what the link really was.
    if (metaTagged || (!source && (params.has("fbclid") || fromMeta))) {
        return visit("meta", metaName(source) ?? metaName(from));
    }
    const googleClick = ["gclid", "gbraid", "wbraid"].some((name) => params.has(name));
    const googleTagged = /^(google|gmb|gbp)/.test(source);
    if (googleClick || (googleTagged && PAID.test(medium)))
        return visit("google_ad");
    if (googleTagged)
        return visit("google");
    if (/^(flyer|flyers|leaflet|letterbox|qr)/.test(source))
        return visit("flyer");
    if (source)
        return visit("site", source);
    // google.com, google.com.au, the Google app on Android
    if (/(^|\.)google\.[a-z]{2,3}(\.[a-z]{2})?$/.test(from) || from === "com.google.android.googlequicksearchbox") {
        // Gmail, Docs and so on are someone passing the link on, not a search.
        return /^(mail|docs|drive|calendar|meet|chat|sites|accounts)\./.test(from) ? visit("site", from) : visit("google");
    }
    if (SEARCH_SITE.test(from) && !/^mail\./.test(from))
        return visit("search", from.replace(/^www\./, ""));
    if (from)
        return visit("site", from.replace(/^www\./, ""));
    return visit("direct");
}
const sameSource = (a, b) => a.ch === b.ch && a.ad === b.ad && a.campaign === b.campaign && a.on === b.on;
/** Adds a visit to what we already know about this person. */
export function addVisit(known, visit) {
    if (!known)
        return { first: visit };
    // "No idea" never replaces something we do know.
    if (visit.ch === "direct")
        return known;
    if (known.first.ch === "direct")
        return { first: visit };
    // Same platform, but now we can tell which ad: that's the better answer.
    if (known.first.ch === "meta" && visit.ch === "meta_ad" && !known.last)
        return { first: visit };
    if (sameSource(known.last ?? known.first, visit))
        return known;
    return sameSource(known.first, visit) ? { first: known.first } : { first: known.first, last: visit };
}
function readStored() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
        if (saved?.first?.ch && Date.now() - saved.first.at <= MAX_AGE)
            return saved;
        const old = JSON.parse(localStorage.getItem(OLD_KEY) ?? "null");
        if (old && Date.now() - old.at <= MAX_AGE) {
            if (old.source === "Meta")
                return { first: { ch: "meta", at: old.at } };
            if (old.source === "Google (SEO)")
                return { first: { ch: "google", at: old.at } };
        }
    }
    catch {
        /* storage blocked or unreadable: treat as a new visitor */
    }
    return null;
}
// Kept in memory too, so it still works when the browser blocks storage.
let current = null;
/** Call once when the site loads. Remembered for 90 days on this device. */
export function captureLeadSource() {
    if (typeof window === "undefined")
        return;
    try {
        current = addVisit(readStored(), readVisit(window.location.href, document.referrer));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    }
    catch {
        /* storage blocked (e.g. private mode): this visit's own source is still sent */
    }
}
/** Everything we know, for the CRM. */
export function getSourceTrack() {
    return current ?? readStored() ?? { first: { ch: "direct", at: Date.now() } };
}
/** The short lead source to send with a quote form. */
export function getLeadSource() {
    const { ch } = getSourceTrack().first;
    return ch === "meta" || ch === "meta_ad" ? "Meta" : ch === "google" ? "Google (SEO)" : "Other";
}
