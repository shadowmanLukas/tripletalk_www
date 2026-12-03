// Runs on /get: picks the store for this phone and goes there, keeping the
// campaign from ?s=<source>&c=<campaign>&m=<medium>. Desktop visitors stay and
// see both buttons.
import {
  DEFAULT_MEDIUM,
  DEFAULT_SOURCE,
  platformFromUserAgent,
  redirectTarget,
  sanitizeToken,
  storeLinks,
} from "../lib/store-redirect";

export function initStoreRedirect(): void {
  const root = document.querySelector<HTMLElement>("[data-store-redirect]");
  if (!root) return;
  const params = new URLSearchParams(window.location.search);
  const links = storeLinks(
    sanitizeToken(params.get("s")) ?? DEFAULT_SOURCE,
    sanitizeToken(params.get("m")) ?? DEFAULT_MEDIUM,
    sanitizeToken(params.get("c")),
  );
  root
    .querySelector("[data-store='app_store']")
    ?.setAttribute("href", links.appStore);
  root
    .querySelector("[data-store='google_play']")
    ?.setAttribute("href", links.googlePlay);
  const target = redirectTarget(
    platformFromUserAgent(navigator.userAgent, navigator.maxTouchPoints),
    links,
  );
  if (target) {
    root.dataset.state = "redirecting";
    window.location.replace(target);
  } else {
    root.dataset.state = "choose";
  }
}

initStoreRedirect();
