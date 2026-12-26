// Runs on /get: picks the store for this phone and goes there, keeping the
// campaign from ?s=<source>&c=<campaign>&m=<medium>&a=<ad>. Desktop visitors
// stay and see both buttons.
//
// data-state on the page:
//   redirecting  phone, the store is about to open (only a short message)
//   open         phone, the store did not open or the visitor came back: one
//                button for this phone's store. In-app browsers (Facebook,
//                Instagram, TikTok) may block an automatic jump to a store but
//                let a tap through.
//   choose       other devices: both store buttons
import {
  DEFAULT_MEDIUM,
  DEFAULT_SOURCE,
  platformFromUserAgent,
  redirectTarget,
  sanitizeToken,
  storeLinks,
} from "../lib/store-redirect";

// The jump waits for the page to load, so the ad platform can count the visit,
// but never longer than MAX_WAIT_MS.
export const AFTER_LOAD_MS = 300;
export const MAX_WAIT_MS = 1500;
export const FALLBACK_MS = 2000;

export function initStoreRedirect(
  doc: Document = document,
  go: (url: string) => void = (url) => window.location.replace(url),
): void {
  const root = doc.querySelector<HTMLElement>("[data-store-redirect]");
  const win = doc.defaultView;
  if (!root || !win) return;
  const params = new URLSearchParams(win.location.search);
  const links = storeLinks(
    sanitizeToken(params.get("s")) ?? DEFAULT_SOURCE,
    sanitizeToken(params.get("m")) ?? DEFAULT_MEDIUM,
    sanitizeToken(params.get("c")),
    sanitizeToken(params.get("a")),
  );
  root
    .querySelector("[data-store='app_store']")
    ?.setAttribute("href", links.appStore);
  root
    .querySelector("[data-store='google_play']")
    ?.setAttribute("href", links.googlePlay);

  const platform = platformFromUserAgent(
    win.navigator.userAgent,
    win.navigator.maxTouchPoints,
  );
  const target = redirectTarget(platform, links);
  root.dataset.platform = platform;
  if (!target) {
    root.dataset.state = "choose";
    return;
  }

  root.dataset.state = "redirecting";
  const showButton = () => {
    root.dataset.state = "open";
  };
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    win.setTimeout(showButton, FALLBACK_MS);
    go(target);
  };
  if (doc.readyState === "complete") win.setTimeout(start, AFTER_LOAD_MS);
  else
    win.addEventListener("load", () => win.setTimeout(start, AFTER_LOAD_MS), {
      once: true,
    });
  win.setTimeout(start, MAX_WAIT_MS);

  // Coming back from the store must not show "opening" again.
  win.addEventListener("pageshow", (event) => {
    if (event.persisted) showButton();
  });
  doc.addEventListener("visibilitychange", () => {
    if (started && doc.visibilityState === "visible") showButton();
  });
}

if (typeof document !== "undefined") initStoreRedirect();
