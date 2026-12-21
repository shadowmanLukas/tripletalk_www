// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  initAnalytics,
  isValidMeasurementId,
  isValidMetaPixelId,
  readConsent,
} from "../src/scripts/analytics";

function render(lang = "en") {
  document.documentElement.lang = lang;
  document.head.innerHTML = "";
  document.body.innerHTML = `
    <button id="cookie-settings" data-consent-i18n="settings" hidden>Cookies</button>
    <div id="cookie-consent" data-measurement-id="G-TEST1234" data-meta-pixel-id="1206893371663823" hidden>
      <span data-consent-i18n="text"></span>
      <button data-consent-decline data-consent-i18n="decline">Decline</button>
      <button data-consent-accept data-consent-i18n="accept">Accept</button>
    </div>`;
}

const banner = () => document.querySelector<HTMLElement>("#cookie-consent")!;
const gtagScript = () =>
  document.head.querySelector("script[src*='googletagmanager']");
const pixelScript = () =>
  document.head.querySelector("script[src*='connect.facebook.net']");

describe("analytics consent", () => {
  beforeEach(() => {
    localStorage.clear();
    delete window.gtag;
    delete window.dataLayer;
    delete window.fbq;
    delete window._fbq;
  });

  it("validates Meta pixel IDs", () => {
    expect(isValidMetaPixelId("1206893371663823")).toBe(true);
    expect(isValidMetaPixelId("abc")).toBe(false);
    expect(isValidMetaPixelId(undefined)).toBe(false);
  });

  it("loads the Meta pixel with PageView only after accepting", () => {
    render();
    initAnalytics();
    expect(pixelScript()).toBeNull();
    expect(window.fbq).toBeUndefined();

    banner().querySelector<HTMLElement>("[data-consent-accept]")!.click();
    expect(pixelScript()?.getAttribute("src")).toBe(
      "https://connect.facebook.net/en_US/fbevents.js",
    );
    expect(window.fbq!.queue).toEqual([
      ["set", "autoConfig", false, "1206893371663823"],
      ["init", "1206893371663823"],
      ["track", "PageView"],
    ]);
  });

  it("does not load the Meta pixel after declining", () => {
    render();
    initAnalytics();
    banner().querySelector<HTMLElement>("[data-consent-decline]")!.click();
    expect(pixelScript()).toBeNull();
    expect(window.fbq).toBeUndefined();
  });

  it("validates GA4 measurement IDs", () => {
    expect(isValidMeasurementId("G-ABC123XYZ9")).toBe(true);
    expect(isValidMeasurementId("UA-1234-1")).toBe(false);
    expect(isValidMeasurementId("")).toBe(false);
    expect(isValidMeasurementId(undefined)).toBe(false);
  });

  it("shows the banner and loads nothing before consent", () => {
    render();
    initAnalytics();
    expect(banner().hidden).toBe(false);
    expect(gtagScript()).toBeNull();
    expect(window.gtag).toBeUndefined();
  });

  it("loads gtag.js after accepting and remembers the choice", () => {
    render();
    initAnalytics();
    banner().querySelector<HTMLElement>("[data-consent-accept]")!.click();
    expect(banner().hidden).toBe(true);
    expect(readConsent()).toBe("granted");
    expect(gtagScript()?.getAttribute("src")).toBe(
      "https://www.googletagmanager.com/gtag/js?id=G-TEST1234",
    );

    render();
    delete window.gtag;
    initAnalytics();
    expect(banner().hidden).toBe(true);
    expect(gtagScript()).not.toBeNull();
  });

  it("does not load gtag.js after declining", () => {
    render();
    initAnalytics();
    banner().querySelector<HTMLElement>("[data-consent-decline]")!.click();
    expect(readConsent()).toBe("denied");
    expect(banner().hidden).toBe(true);
    expect(gtagScript()).toBeNull();
  });

  it("clears leftover GA cookies on load after a decline", () => {
    localStorage.setItem("tripletalk-analytics-consent-v1", "denied");
    document.cookie = "_ga_TEST1234=GS1.1.1; path=/";
    document.cookie = "_fbp=fb.1.1.1; path=/";
    document.cookie = "other=1; path=/";
    render();
    initAnalytics();
    expect(document.cookie).not.toContain("_ga_TEST1234");
    expect(document.cookie).not.toContain("_fbp");
    expect(document.cookie).toContain("other=1");
  });

  it("reopens the banner from the footer button", () => {
    localStorage.setItem("tripletalk-analytics-consent-v1", "denied");
    render();
    initAnalytics();
    const settings = document.querySelector<HTMLElement>("#cookie-settings")!;
    expect(settings.hidden).toBe(false);
    settings.click();
    expect(banner().hidden).toBe(false);
  });

  it("follows the page language", async () => {
    render("pl");
    initAnalytics();
    expect(banner().querySelector("[data-consent-accept]")!.textContent).toBe(
      "Akceptuję",
    );
    document.documentElement.lang = "en";
    await Promise.resolve();
    expect(banner().querySelector("[data-consent-accept]")!.textContent).toBe(
      "Accept",
    );
    document.documentElement.lang = "de";
    await Promise.resolve();
    expect(banner().querySelector("[data-consent-accept]")!.textContent).toBe(
      "Akzeptieren",
    );
  });

  describe("store button clicks", () => {
    function renderWithStoreButtons() {
      render();
      document.body.insertAdjacentHTML(
        "beforeend",
        `<a href="https://apps.apple.com/app/id1" data-store="app_store"><span>App Store</span></a>
         <a href="https://play.google.com/store/apps/details?id=x" data-store="google_play">Google Play</a>`,
      );
      // jsdom cannot navigate, so keep the click on the page.
      document.addEventListener("click", (event) => event.preventDefault());
    }

    it("sends an event per store after consent", () => {
      localStorage.setItem("tripletalk-analytics-consent-v1", "granted");
      renderWithStoreButtons();
      initAnalytics();
      const gtag = vi.fn();
      window.gtag = gtag;
      const fbq = vi.fn();
      window.fbq = fbq as unknown as typeof window.fbq;

      document
        .querySelector<HTMLElement>("[data-store='app_store'] span")!
        .click();
      document
        .querySelector<HTMLElement>("[data-store='google_play']")!
        .click();

      expect(gtag).toHaveBeenCalledTimes(2);
      expect(gtag).toHaveBeenNthCalledWith(
        1,
        "event",
        "click_app_store",
        expect.objectContaining({ store: "app_store" }),
      );
      expect(gtag).toHaveBeenNthCalledWith(
        2,
        "event",
        "click_google_play",
        expect.objectContaining({ store: "google_play" }),
      );
      expect(fbq).toHaveBeenCalledWith("trackCustom", "StoreClick", {
        store: "app_store",
      });
      expect(fbq).toHaveBeenCalledWith("trackCustom", "StoreClick", {
        store: "google_play",
      });
    });

    it("sends nothing without consent", () => {
      renderWithStoreButtons();
      initAnalytics();
      expect(window.gtag).toBeUndefined();
      document.querySelector<HTMLElement>("[data-store='app_store']")!.click();
      expect(window.gtag).toBeUndefined();
      expect(window.dataLayer).toBeUndefined();
      expect(window.fbq).toBeUndefined();
    });
  });
});
