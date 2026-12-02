// Every public page exists in Polish (no prefix), English (/en/) and German (/de/), linked with hreflang.

export type SiteLanguage = "pl" | "en" | "de";
export type SitePage = "home" | "guide" | "privacy" | "terms" | "support";
export type SubPage = Exclude<SitePage, "home">;

export const siteOrigin = "https://tripletalk.app";
export const siteLanguages: SiteLanguage[] = ["pl", "en", "de"];
// hreflang="x-default": visitors from countries without their own version get English.
export const defaultLanguage: SiteLanguage = "en";

export const ogLocales: Record<SiteLanguage, string> = {
  pl: "pl_PL",
  en: "en_US",
  de: "de_DE",
};

export function pagePath(page: SitePage, language: SiteLanguage): string {
  const prefix = language === "pl" ? "" : `/${language}`;
  return page === "home" ? `${prefix}/` : `${prefix}/${page}/`;
}

export function pageUrl(page: SitePage, language: SiteLanguage): string {
  return new URL(pagePath(page, language), siteOrigin).href;
}

export interface SubPageMeta {
  // <title> and search result title.
  title: string;
  // Meta description, kept under ~155 characters for search results.
  description: string;
  // Title shown in link previews.
  shareTitle: string;
  imageAlt: string;
}

export const subPageMeta: Record<SubPage, Record<SiteLanguage, SubPageMeta>> = {
  guide: {
    pl: {
      title: "Instrukcja TripleTalk – jak robić i powtarzać fiszki AI",
      description:
        "Jak zacząć, zrobić fiszki ze zdjęcia lub tekstu, uczyć się z powtórkami i lekcjami audio oraz korzystać ze Szkoły. Krok po kroku.",
      shareTitle: "Instrukcja TripleTalk – krok po kroku",
      imageAlt: "Instrukcja TripleTalk z ekranem lekcji w aplikacji",
    },
    en: {
      title: "TripleTalk user guide – create and review AI flashcards",
      description:
        "How to get started, make flashcards from a photo or text, learn with spaced reviews and audio lessons, and use School. Step by step.",
      shareTitle: "TripleTalk user guide – step by step",
      imageAlt: "TripleTalk user guide with a lesson screen from the app",
    },
    de: {
      title: "TripleTalk Anleitung – KI-Karteikarten erstellen und lernen",
      description:
        "So startest du, erstellst Karteikarten aus einem Foto, lernst mit Wiederholungen und Audio und nutzt die Schule. Schritt für Schritt.",
      shareTitle: "TripleTalk Anleitung – Schritt für Schritt",
      imageAlt: "TripleTalk Anleitung mit einem Lernset-Bildschirm aus der App",
    },
  },
  privacy: {
    pl: {
      title: "Polityka prywatności | TripleTalk",
      description:
        "Jakie dane zbiera aplikacja i strona TripleTalk, po co, jak długo je przechowujemy i jakie masz prawa. Prostym językiem.",
      shareTitle: "Polityka prywatności TripleTalk",
      imageAlt: "Polityka prywatności TripleTalk",
    },
    en: {
      title: "Privacy Policy | TripleTalk",
      description:
        "What data the TripleTalk app and website collect, why, how long we keep it and what your rights are. In plain language.",
      shareTitle: "TripleTalk Privacy Policy",
      imageAlt: "TripleTalk Privacy Policy",
    },
    de: {
      title: "Datenschutzerklärung | TripleTalk",
      description:
        "Welche Daten die TripleTalk App und Website erheben, wozu, wie lange wir sie speichern und welche Rechte du hast. In einfacher Sprache.",
      shareTitle: "TripleTalk Datenschutzerklärung",
      imageAlt: "TripleTalk Datenschutzerklärung",
    },
  },
  terms: {
    pl: {
      title: "Regulamin | TripleTalk",
      description:
        "Zasady korzystania z TripleTalk: konto, Premium, fiszki TripleTalk AI, Szkoła, płatności i reklamacje. Prostym językiem.",
      shareTitle: "Regulamin TripleTalk",
      imageAlt: "Regulamin TripleTalk",
    },
    en: {
      title: "Terms of Service | TripleTalk",
      description:
        "The rules for using TripleTalk: your account, Premium, TripleTalk AI flashcards, School, payments and complaints. In plain language.",
      shareTitle: "TripleTalk Terms of Service",
      imageAlt: "TripleTalk Terms of Service",
    },
    de: {
      title: "Nutzungsbedingungen | TripleTalk",
      description:
        "Die Regeln für TripleTalk: Konto, Premium, TripleTalk AI-Karteikarten, Schule, Zahlungen und Reklamationen. In einfacher Sprache.",
      shareTitle: "TripleTalk Nutzungsbedingungen",
      imageAlt: "TripleTalk Nutzungsbedingungen",
    },
  },
  support: {
    pl: {
      title: "Kontakt | TripleTalk",
      description:
        "Masz pytanie o aplikację TripleTalk, konto albo płatności? Napisz do nas, zajrzyj do instrukcji albo zgłoś problem w aplikacji.",
      shareTitle: "Kontakt z TripleTalk",
      imageAlt: "Kontakt z TripleTalk",
    },
    en: {
      title: "Contact | TripleTalk",
      description:
        "Questions about the TripleTalk app, your account or payments? Email us, check the user guide or report a problem from the app.",
      shareTitle: "Contact TripleTalk",
      imageAlt: "Contact TripleTalk",
    },
    de: {
      title: "Kontakt | TripleTalk",
      description:
        "Fragen zur TripleTalk App, zu deinem Konto oder zu Zahlungen? Schreib uns, schau in die Anleitung oder melde ein Problem in der App.",
      shareTitle: "Kontakt zu TripleTalk",
      imageAlt: "Kontakt zu TripleTalk",
    },
  },
};
