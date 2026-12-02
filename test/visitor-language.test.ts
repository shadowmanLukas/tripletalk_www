import { describe, expect, it } from "vitest";
import {
  browserFallback,
  isBot,
  languageForCountry,
  languageRedirectPath,
} from "../src/scripts/visitor-language";

const alternates = {
  pl: "https://tripletalk.app/guide/",
  en: "https://tripletalk.app/en/guide/",
  de: "https://tripletalk.app/de/guide/",
};

describe("visitor language", () => {
  it("maps Poland to Polish, DACH countries to German and other countries to English", () => {
    expect(languageForCountry("PL")).toBe("pl");
    expect(languageForCountry("DE")).toBe("de");
    expect(languageForCountry("AT")).toBe("de");
    expect(languageForCountry("CH")).toBe("de");
    expect(languageForCountry("FR")).toBe("en");
    expect(languageForCountry("US")).toBe("en");
    expect(languageForCountry("XX1")).toBeNull();
    expect(languageForCountry(null)).toBeNull();
  });

  it("falls back to the browser language or time zone", () => {
    expect(browserFallback(["pl-PL"], "UTC")).toBe("pl");
    expect(browserFallback(["en-US"], "Europe/Warsaw")).toBe("pl");
    expect(browserFallback(["de-DE", "en"], "UTC")).toBe("de");
    expect(browserFallback(["en-GB"], "Europe/Berlin")).toBe("de");
    expect(browserFallback(["fr-FR"], "Europe/Paris")).toBe("en");
  });

  it("recognises crawlers", () => {
    expect(isBot("Mozilla/5.0 (compatible; Googlebot/2.1)")).toBe(true);
    expect(isBot("Mozilla/5.0 (Macintosh) Safari/605.1.15")).toBe(false);
  });

  it("moves a visitor to the version for their country", () => {
    const input = {
      pageLanguage: "pl",
      targetLanguage: "de" as const,
      browserLanguages: ["en-US"],
      hasStoredChoice: false,
      alternates,
    };
    expect(languageRedirectPath(input)).toBe("/de/guide/");
    expect(languageRedirectPath({ ...input, targetLanguage: "pl" })).toBeNull();
  });

  it("keeps a page that is in one of the browser languages unless a language was picked", () => {
    const input = {
      pageLanguage: "pl",
      targetLanguage: "en" as const,
      browserLanguages: ["pl-PL", "en"],
      hasStoredChoice: false,
      alternates,
    };
    expect(languageRedirectPath(input)).toBeNull();
    expect(languageRedirectPath({ ...input, hasStoredChoice: true })).toBe(
      "/en/guide/",
    );
  });

  it("stays when the page has no version in the target language", () => {
    expect(
      languageRedirectPath({
        pageLanguage: "en",
        targetLanguage: "de",
        browserLanguages: [],
        hasStoredChoice: false,
        alternates: { en: alternates.en },
      }),
    ).toBeNull();
  });
});
