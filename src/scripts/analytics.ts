// Google Analytics 4 and the Meta pixel behind a cookie consent banner. gtag.js and fbevents.js
// are only loaded after the visitor accepts, so nothing is sent to Google or Meta and no cookies
// are set before that (GDPR / ePrivacy). The Privacy Policy (section 14) describes both.

export type AnalyticsConsent = "granted" | "denied";
type BannerLanguage = "pl" | "en" | "de";

const consentKey = "tripletalk-analytics-consent-v1";

const bannerCopy: Record<BannerLanguage, Record<string, string>> = {
  pl: {
    text: "Używamy Google Analytics i piksela Meta, żeby sprawdzać, jak odwiedzający korzystają ze strony i które reklamy działają. Pliki cookie zapiszemy tylko za Twoją zgodą.",
    privacy: "Polityka prywatności",
    accept: "Akceptuję",
    decline: "Odrzucam",
    settings: "Cookies",
  },
  en: {
    text: "We use Google Analytics and the Meta pixel to understand how visitors use this site and which ads work. Cookies are only stored if you agree.",
    privacy: "Privacy Policy",
    accept: "Accept",
    decline: "Decline",
    settings: "Cookies",
  },
  de: {
    text: "Wir nutzen Google Analytics und das Meta-Pixel, um zu verstehen, wie Besucher diese Website nutzen und welche Anzeigen wirken. Cookies speichern wir nur mit deiner Einwilligung.",
    privacy: "Datenschutzerklärung",
    accept: "Akzeptieren",
    decline: "Ablehnen",
    settings: "Cookies",
  },
};

export function isValidMeasurementId(
  id: string | undefined | null,
): id is string {
  return typeof id === "string" && /^G-[A-Z0-9]{4,}$/.test(id);
}

export function isValidMetaPixelId(
  id: string | undefined | null,
): id is string {
  return typeof id === "string" && /^\d{10,20}$/.test(id);
}

export function readConsent(): AnalyticsConsent | null {
  try {
    const stored = localStorage.getItem(consentKey);
    return stored === "granted" || stored === "denied" ? stored : null;
  } catch {
    return null;
  }
}

export function saveConsent(consent: AnalyticsConsent) {
  try {
    localStorage.setItem(consentKey, consent);
  } catch {
    // Storage can be blocked; the banner then comes back on the next page.
  }
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: MetaPixel;
    _fbq?: MetaPixel;
  }
}

interface MetaPixel {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: MetaPixel;
  loaded: boolean;
  version: string;
}

export function loadGoogleAnalytics(
  measurementId: string,
  doc: Document = document,
) {
  const win = doc.defaultView;
  if (!win || win.gtag) return;

  win.dataLayer = win.dataLayer ?? [];
  // gtag.js expects the real `arguments` object in the data layer, not an array.
  win.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    win.dataLayer!.push(arguments);
  };
  win.gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  win.gtag("js", new Date());
  win.gtag("config", measurementId);

  const script = doc.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  doc.head.append(script);
}

// Meta's standard base code, without automatic event detection (autoConfig): it only sends
// PageView and the store clicks below, as the Privacy Policy says.
export function loadMetaPixel(pixelId: string, doc: Document = document) {
  const win = doc.defaultView;
  if (!win || win.fbq) return;

  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  } as MetaPixel;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  win.fbq = fbq;
  win._fbq = fbq;

  fbq("set", "autoConfig", false, pixelId);
  fbq("init", pixelId);
  fbq("track", "PageView");

  const script = doc.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  doc.head.append(script);
}

// Removes the _ga and Meta pixel (_fbp, _fbc) cookies when the visitor withdraws consent.
export function clearAnalyticsCookies(doc: Document = document) {
  const host = doc.location.hostname;
  const domains = [
    "",
    host,
    `.${host}`,
    `.${host.split(".").slice(-2).join(".")}`,
  ];
  doc.cookie
    .split(";")
    .map((cookie) => cookie.split("=")[0].trim())
    .filter(
      (name) =>
        name === "_ga" ||
        name.startsWith("_ga_") ||
        name === "_fbp" ||
        name === "_fbc",
    )
    .forEach((name) => {
      domains.forEach((domain) => {
        const domainPart = domain ? `; domain=${domain}` : "";
        doc.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domainPart}`;
      });
    });
}

// Store button clicks are the site's conversions (GA4 key events, imported into Google Ads).
// The Meta pixel gets them as a custom StoreClick event. gtag and fbq only exist after consent,
// so without it nothing is sent.
const storeEvents: Record<string, string> = {
  app_store: "click_app_store",
  google_play: "click_google_play",
};

const trackedDocuments = new WeakSet<Document>();

export function trackStoreClicks(doc: Document = document) {
  if (trackedDocuments.has(doc)) return;
  trackedDocuments.add(doc);
  doc.addEventListener("click", (event) => {
    const target = event.target as Element | null;
    const link = target?.closest?.<HTMLAnchorElement>("a[data-store]");
    const eventName = link && storeEvents[link.dataset.store ?? ""];
    if (!link || !eventName) return;
    const win = doc.defaultView;
    win?.gtag?.("event", eventName, {
      store: link.dataset.store,
      link_url: link.href,
      transport_type: "beacon",
    });
    win?.fbq?.("trackCustom", "StoreClick", { store: link.dataset.store });
  });
}

function pageLanguage(doc: Document): BannerLanguage {
  const lang = doc.documentElement.lang.toLowerCase().split("-")[0];
  return lang === "pl" || lang === "de" ? lang : "en";
}

export function translateConsentUi(root: ParentNode, language: BannerLanguage) {
  root.querySelectorAll<HTMLElement>("[data-consent-i18n]").forEach((node) => {
    const key = node.dataset.consentI18n;
    if (key && key in bannerCopy[language])
      node.textContent = bannerCopy[language][key];
  });
}

export function initAnalytics(doc: Document = document) {
  const banner = doc.querySelector<HTMLElement>("#cookie-consent");
  const measurementId = banner?.dataset.measurementId;
  if (!banner || !isValidMeasurementId(measurementId)) return;
  const metaPixelId = banner.dataset.metaPixelId;
  const loadTrackers = () => {
    loadGoogleAnalytics(measurementId, doc);
    if (isValidMetaPixelId(metaPixelId)) loadMetaPixel(metaPixelId, doc);
  };

  const settingsButton =
    doc.querySelector<HTMLButtonElement>("#cookie-settings");
  const translate = () => translateConsentUi(doc, pageLanguage(doc));

  // Public pages switch language client-side by changing <html lang>.
  translate();
  new MutationObserver(translate).observe(doc.documentElement, {
    attributes: true,
    attributeFilter: ["lang"],
  });

  trackStoreClicks(doc);

  const consent = readConsent();
  if (consent === "granted") loadTrackers();
  // gtag.js can rewrite its cookies while the page unloads after a decline, so clear them again.
  if (consent === "denied") clearAnalyticsCookies(doc);
  banner.hidden = consent !== null;
  if (settingsButton) settingsButton.hidden = false;

  banner
    .querySelector("[data-consent-accept]")
    ?.addEventListener("click", () => {
      saveConsent("granted");
      banner.hidden = true;
      loadTrackers();
    });

  banner
    .querySelector("[data-consent-decline]")
    ?.addEventListener("click", () => {
      const wasGranted = readConsent() === "granted";
      saveConsent("denied");
      banner.hidden = true;
      clearAnalyticsCookies(doc);
      // Loaded gtag.js and fbevents.js keep running until the page is reloaded.
      const win = doc.defaultView;
      if (wasGranted && (win?.gtag || win?.fbq)) win.location.reload();
    });

  settingsButton?.addEventListener("click", () => {
    banner.hidden = false;
  });
}

if (
  typeof document !== "undefined" &&
  document.querySelector("#cookie-consent")
) {
  initAnalytics();
}
