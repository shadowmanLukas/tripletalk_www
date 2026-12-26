// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  FALLBACK_MS,
  MAX_WAIT_MS,
  initStoreRedirect,
} from "../src/scripts/store-redirect";

const ANDROID = "Mozilla/5.0 (Linux; Android 14; wv) Chrome/131.0 Mobile";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X)";

function setup(userAgent: string) {
  vi.spyOn(window.navigator, "userAgent", "get").mockReturnValue(userAgent);
  window.history.replaceState(
    null,
    "",
    "/get/?s=meta&c=web_2026-12&a=c1&utm_content=ignored",
  );
  document.body.innerHTML = `<main data-store-redirect>
    <a data-store="app_store" href="#"></a><a data-store="google_play" href="#"></a></main>`;
  const go = vi.fn();
  initStoreRedirect(document, go);
  return { go, root: document.querySelector("main")! };
}

describe("/get page", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("opens Google Play once with the ad tag, then offers a button", () => {
    const { go, root } = setup(ANDROID);
    expect(root.dataset.state).toBe("redirecting");
    vi.advanceTimersByTime(MAX_WAIT_MS);
    expect(go).toHaveBeenCalledTimes(1);
    expect(go.mock.calls[0][0]).toContain("play.google.com");
    expect(go.mock.calls[0][0]).toContain("utm_content%3Dc1");
    vi.advanceTimersByTime(FALLBACK_MS);
    expect(root.dataset.state).toBe("open");
    expect(root.dataset.platform).toBe("android");
    expect(go).toHaveBeenCalledTimes(1);
  });

  it("opens the App Store and shows the button as soon as the visitor is back", () => {
    const { go, root } = setup(IPHONE);
    vi.advanceTimersByTime(MAX_WAIT_MS);
    expect(go.mock.calls[0][0]).toContain("ct=meta_web_2026-12_c1");
    document.dispatchEvent(new Event("visibilitychange"));
    expect(root.dataset.state).toBe("open");
  });

  it("keeps computers on the page with both buttons", () => {
    const { go, root } = setup("Mozilla/5.0 (Windows NT 10.0; Win64; x64)");
    vi.advanceTimersByTime(10_000);
    expect(go).not.toHaveBeenCalled();
    expect(root.dataset.state).toBe("choose");
  });
});
