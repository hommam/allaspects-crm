/**
 * Connection to the CRM: sends new leads, reads free quote times and saves
 * bookings.
 *
 * While CRM_WEB_ENDPOINT is empty nothing here runs, and the site behaves
 * exactly as it did before.
 */
import { getSourceTrack } from "./leadSource.js";
import { getMetaIds } from "./metaIds.js";
// The CRM's public address for website leads and bookings. VITE_CRM_WEB_ENDPOINT overrides it (set it to "off" to disconnect).
const CRM_WEB_DEFAULT = "https://orlrhlsvsnstbabqwsmg.supabase.co/functions/v1/crm-web";
const CRM_WEB_ENV = "https://rnzjxndyoshheijjkire.supabase.co/functions/v1/crm-web" ?? CRM_WEB_DEFAULT;
export const CRM_WEB_ENDPOINT = CRM_WEB_ENV === "off" ? "" : CRM_WEB_ENV;
export const CRM_ENABLED = CRM_WEB_ENDPOINT !== "";
const PENDING_KEY = "aal_pending_leads";
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
/** Posts to the CRM, trying up to three times. Throws if every try fails. */
async function post(body, tries = 3) {
    let lastError;
    for (let attempt = 0; attempt < tries; attempt++) {
        if (attempt > 0)
            await wait(600 * attempt);
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 8000);
        try {
            const response = await fetch(CRM_WEB_ENDPOINT, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
                signal: controller.signal,
            });
            // A 4xx reply means the CRM read it and said no, so trying again won't help.
            if (response.ok || (response.status >= 400 && response.status < 500)) {
                const data = (await response.json());
                if (!response.ok)
                    throw Object.assign(new Error(data.error ?? `CRM said ${response.status}`), { final: true });
                return data;
            }
            lastError = new Error(`CRM said ${response.status}`);
        }
        catch (err) {
            if (err.final)
                throw err;
            lastError = err;
        }
        finally {
            clearTimeout(timer);
        }
    }
    throw lastError;
}
function readPending() {
    try {
        const list = JSON.parse(localStorage.getItem(PENDING_KEY) ?? "[]");
        return Array.isArray(list) ? list : [];
    }
    catch {
        return [];
    }
}
function writePending(list) {
    try {
        if (list.length)
            localStorage.setItem(PENDING_KEY, JSON.stringify(list.slice(-5)));
        else
            localStorage.removeItem(PENDING_KEY);
    }
    catch {
        // Storage is unavailable (private browsing): nothing more we can do here.
    }
}
/**
 * Sends a lead to the CRM. Returns the CRM's lead id, or null if it couldn't be
 * sent. A lead that couldn't be sent is kept on this device and sent again on
 * the next page load, so it isn't lost.
 */
export async function sendLeadToCrm(details) {
    if (!CRM_ENABLED)
        return null;
    const track = getSourceTrack();
    const lead = { ...details, track, meta: getMetaIds(track) };
    try {
        const reply = await post({ action: "lead", ...lead });
        return reply.lead ?? null;
    }
    catch (err) {
        if (!err.final)
            writePending([...readPending(), lead]);
        console.error("CRM lead error:", err);
        return null;
    }
}
/** Sends any leads that failed earlier. Called once when the site loads. */
export async function retryPendingLeads() {
    if (!CRM_ENABLED)
        return;
    const pending = readPending();
    if (!pending.length)
        return;
    writePending([]);
    const stillPending = [];
    for (const lead of pending) {
        try {
            await post({ action: "lead", ...lead }, 1);
        }
        catch (err) {
            if (!err.final)
                stillPending.push(lead);
        }
    }
    if (stillPending.length)
        writePending([...stillPending, ...readPending()]);
}
/** Free quote times, straight from the CRM calendar. */
export async function fetchFreeDays() {
    const reply = await post({ action: "slots" });
    return reply.days ?? [];
}
export function bookInCrm(lead, date, time) {
    return post({ action: "book", lead, date, time });
}
