// Store links for campaign traffic: one URL (e.g. /get?s=tiktok&c=weekend_1204)
// sends iPhone users to the App Store and Android users to Google Play, each
// with a campaign tag the store reports on (App Store Connect: ct=<s>_<c>;
// Play / Firebase: utm_source=<s>, utm_medium=<m> (default paid), utm_campaign=<c>).

export type Platform = "ios" | "android" | "other";

export interface StoreLinks {
  appStore: string;
  googlePlay: string;
}

const APP_STORE_ID = "6785264376";
const APP_STORE_PROVIDER_TOKEN = "128482616";
const PLAY_PACKAGE = "com.craftapp.tripletalk";
// App Store Connect campaign tokens (ct) are limited to 40 characters.
const MAX_CT_LENGTH = 40;

/** Detects the phone platform; iPadOS 13+ reports a Mac user agent but has touch points. */
export function platformFromUserAgent(
  userAgent: string,
  maxTouchPoints = 0,
): Platform {
  if (/android/i.test(userAgent)) return "android";
  if (/iphone|ipad|ipod/i.test(userAgent)) return "ios";
  if (/macintosh/i.test(userAgent) && maxTouchPoints > 1) return "ios";
  return "other";
}

/** Keeps only a short lowercase token, so the URL parameter cannot inject anything into the store links. */
export function sanitizeToken(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const token = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 30);
  return token || null;
}

export const DEFAULT_SOURCE = "link";
export const DEFAULT_MEDIUM = "paid";

export function storeLinks(
  source: string,
  medium: string,
  campaign: string | null,
  content: string | null = null,
): StoreLinks {
  const ct = [source, campaign, content]
    .filter(Boolean)
    .join("_")
    .slice(0, MAX_CT_LENGTH);
  const appStore = `https://apps.apple.com/app/apple-store/id${APP_STORE_ID}?pt=${APP_STORE_PROVIDER_TOKEN}&ct=${encodeURIComponent(ct)}&mt=8`;
  const referrer = new URLSearchParams({
    utm_source: source,
    utm_medium: medium,
    utm_campaign: campaign ?? source,
    ...(content ? { utm_content: content } : {}),
  }).toString();
  const googlePlay = `https://play.google.com/store/apps/details?id=${PLAY_PACKAGE}&referrer=${encodeURIComponent(referrer)}`;
  return { appStore, googlePlay };
}

/** Where to send the visitor right away; null means stay and show both store buttons. */
export function redirectTarget(
  platform: Platform,
  links: StoreLinks,
): string | null {
  if (platform === "ios") return links.appStore;
  if (platform === "android") return links.googlePlay;
  return null;
}

export interface Campaign {
  source: string;
  medium: string;
  campaign: string | null;
}

/**
 * Reads utm_source / utm_medium / utm_campaign from an ad's landing URL
 * (e.g. /?utm_source=meta&utm_medium=paid&utm_campaign=web_2026-12).
 * Without utm_source there is no campaign and the site keeps its own store links.
 */
export function campaignFromSearch(search: string): Campaign | null {
  const params = new URLSearchParams(search);
  const source = sanitizeToken(params.get("utm_source"));
  if (!source) return null;
  return {
    source,
    medium: sanitizeToken(params.get("utm_medium")) ?? DEFAULT_MEDIUM,
    campaign: sanitizeToken(params.get("utm_campaign")),
  };
}
