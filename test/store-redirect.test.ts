import { describe, expect, it } from "vitest";
import {
  platformFromUserAgent,
  redirectTarget,
  sanitizeToken,
  storeLinks,
} from "../src/lib/store-redirect";

const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 musical_ly_37.5.0 BytedanceWebview/d8a21c6";
const ANDROID =
  "Mozilla/5.0 (Linux; Android 14; SM-S918B Build/UP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36 trill_370500";
const MAC =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15";

describe("store redirect", () => {
  it("detects iPhone, Android (also in in-app browsers), iPad and desktop", () => {
    expect(platformFromUserAgent(IPHONE)).toBe("ios");
    expect(platformFromUserAgent(ANDROID)).toBe("android");
    expect(platformFromUserAgent(MAC, 5)).toBe("ios");
    expect(platformFromUserAgent(MAC, 0)).toBe("other");
    expect(
      platformFromUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64)"),
    ).toBe("other");
  });

  it("keeps only safe short tokens", () => {
    expect(sanitizeToken("Weekend_1204")).toBe("weekend_1204");
    expect(sanitizeToken('x"><script>&a=b')).toBe("xscriptab");
    expect(sanitizeToken("")).toBeNull();
    expect(sanitizeToken(null)).toBeNull();
    expect(sanitizeToken("a".repeat(50))).toHaveLength(30);
  });

  it("tags both stores with source, medium and campaign", () => {
    const links = storeLinks("tiktok", "paid", "weekend_1204");
    expect(links.appStore).toBe(
      "https://apps.apple.com/app/apple-store/id6785264376?pt=128482616&ct=tiktok_weekend_1204&mt=8",
    );
    expect(links.googlePlay).toBe(
      "https://play.google.com/store/apps/details?id=com.craftapp.tripletalk&referrer=utm_source%3Dtiktok%26utm_medium%3Dpaid%26utm_campaign%3Dweekend_1204",
    );
  });

  it("falls back to the source as campaign and limits ct to 40 characters", () => {
    expect(storeLinks("qr", "print", null).googlePlay).toContain(
      "utm_campaign%3Dqr",
    );
    const ct = new URL(
      storeLinks("s".repeat(30), "paid", "c".repeat(30)).appStore,
    ).searchParams.get("ct");
    expect(ct).toHaveLength(40);
  });

  it("sends phones to their store and keeps desktop on the page", () => {
    const links = storeLinks("tiktok", "paid", "x");
    expect(redirectTarget("ios", links)).toBe(links.appStore);
    expect(redirectTarget("android", links)).toBe(links.googlePlay);
    expect(redirectTarget("other", links)).toBeNull();
  });
});

describe("campaign from landing URL", () => {
  it("reads and sanitizes utm parameters", async () => {
    const { campaignFromSearch } = await import("../src/lib/store-redirect");
    expect(
      campaignFromSearch(
        "?utm_source=Meta&utm_medium=paid&utm_campaign=web_2026-12",
      ),
    ).toEqual({ source: "meta", medium: "paid", campaign: "web_2026-12" });
    expect(campaignFromSearch("?utm_source=meta")).toEqual({
      source: "meta",
      medium: "paid",
      campaign: null,
    });
    expect(campaignFromSearch("?utm_campaign=x")).toBeNull();
    expect(campaignFromSearch("")).toBeNull();
  });

  it("builds tagged store links for the Meta website campaign", async () => {
    const { campaignFromSearch } = await import("../src/lib/store-redirect");
    const c = campaignFromSearch(
      "?utm_source=meta&utm_medium=paid&utm_campaign=web_2026-12",
    )!;
    const links = storeLinks(c.source, c.medium, c.campaign);
    expect(links.appStore).toContain("ct=meta_web_2026-12");
    expect(decodeURIComponent(links.googlePlay)).toContain(
      "utm_source=meta&utm_medium=paid&utm_campaign=web_2026-12",
    );
  });
});
