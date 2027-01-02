const SHAPE = /^fb\.\d\.\d{10,13}\.[A-Za-z0-9_.-]{1,500}$/;
function readCookie(cookies, name) {
    const found = cookies.split(/;\s*/).find((part) => part.startsWith(`${name}=`));
    if (!found)
        return undefined;
    const value = found.slice(name.length + 1);
    return SHAPE.test(value) ? value : undefined;
}
/** Some browsers refuse to hand over cookies. That must never lose a lead. */
function allCookies() {
    try {
        return document.cookie;
    }
    catch {
        return "";
    }
}
/** Undefined unless they came from Facebook or Instagram and the Pixel ran. */
export function getMetaIds(track, cookies = allCookies()) {
    const fromMeta = [track.first, track.last].some((visit) => visit?.ch === "meta" || visit?.ch === "meta_ad");
    if (!fromMeta)
        return undefined;
    const fbc = readCookie(cookies, "_fbc");
    const fbp = readCookie(cookies, "_fbp");
    if (!fbc && !fbp)
        return undefined;
    return { ...(fbc ? { fbc } : {}), ...(fbp ? { fbp } : {}) };
}
