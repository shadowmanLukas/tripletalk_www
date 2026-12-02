export type VisitorLanguage = "pl" | "en" | "de";

const countryCacheKey = "tripletalk-visitor-country-v1";
const preferenceKey = "tripletalk-language-v1";
const redirectCheckedKey = "tripletalk-language-checked-v1";

export function isVisitorLanguage(
  value: string | null | undefined,
): value is VisitorLanguage {
  return value === "pl" || value === "en" || value === "de";
}

// A language picked in the header wins over the country and browser guesses.
export function setPreferredLanguage(language: VisitorLanguage) {
  try {
    localStorage.setItem(preferenceKey, language);
  } catch {
    // Storage can be blocked; the switch then only lasts for the current page.
  }
}

function preferredLanguage(): VisitorLanguage | null {
  try {
    const stored = localStorage.getItem(preferenceKey);
    return isVisitorLanguage(stored) ? stored : null;
  } catch {
    return null;
  }
}

function primaryLanguages(languages: readonly string[]): string[] {
  return languages.map((language) => language.toLowerCase().split("-")[0]);
}

function browserLanguages(): string[] {
  return primaryLanguages(
    navigator.languages.length > 0 ? navigator.languages : [navigator.language],
  );
}

export function browserFallback(
  languages: readonly string[],
  timeZone: string,
): VisitorLanguage {
  const primary = primaryLanguages(languages);
  if (primary.includes("pl") || timeZone === "Europe/Warsaw") return "pl";
  if (
    primary.includes("de") ||
    ["Europe/Berlin", "Europe/Vienna", "Europe/Zurich"].includes(timeZone)
  )
    return "de";
  return "en";
}

// Poland gets Polish, the German-speaking DACH countries German and every other country English.
const germanCountries = new Set(["DE", "AT", "CH", "LI"]);

export function languageForCountry(
  country: string | null,
): VisitorLanguage | null {
  if (!country || !/^[A-Z]{2}$/.test(country)) return null;
  if (country === "PL") return "pl";
  if (germanCountries.has(country)) return "de";
  return "en";
}

function sessionGet(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function sessionSet(key: string, value: string) {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // Without storage the country is looked up again on the next page.
  }
}

export async function getVisitorLanguage(): Promise<VisitorLanguage> {
  const preferred = preferredLanguage();
  if (preferred) return preferred;

  const cachedLanguage = languageForCountry(sessionGet(countryCacheKey));
  if (cachedLanguage) return cachedLanguage;

  const fallback = () =>
    browserFallback(
      browserLanguages(),
      Intl.DateTimeFormat().resolvedOptions().timeZone,
    );

  try {
    // Cloudflare answers this on every zone it serves, with the visitor's country in `loc=`.
    const response = await fetch("/cdn-cgi/trace", {
      cache: "no-store",
      signal: AbortSignal.timeout(1500),
    });

    if (!response.ok) return fallback();

    const trace = await response.text();
    const country = trace.match(/^loc=([A-Z]{2})$/m)?.[1] ?? null;
    const language = languageForCountry(country);

    if (country && language) {
      sessionSet(countryCacheKey, country);
      return language;
    }
  } catch {
    // Local development and non-Cloudflare hosting use the browser fallback.
  }

  return fallback();
}

const botPattern =
  /bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|lighthouse|headless|pagespeed/i;

export function isBot(userAgent: string): boolean {
  return botPattern.test(userAgent);
}

interface RedirectInput {
  pageLanguage: string;
  targetLanguage: VisitorLanguage;
  browserLanguages: readonly string[];
  hasStoredChoice: boolean;
  alternates: Partial<Record<VisitorLanguage, string>>;
}

// Returns the path to move the visitor to, or null to stay. A language picked in the header
// always wins. Otherwise a page already in one of the browser's languages is kept, so a Polish
// speaker abroad or an English browser in Poland is not moved away from what they opened.
export function languageRedirectPath({
  pageLanguage,
  targetLanguage,
  browserLanguages,
  hasStoredChoice,
  alternates,
}: RedirectInput): string | null {
  if (!isVisitorLanguage(pageLanguage) || pageLanguage === targetLanguage)
    return null;
  if (
    !hasStoredChoice &&
    primaryLanguages(browserLanguages).includes(pageLanguage)
  )
    return null;
  const href = alternates[targetLanguage];
  if (!href) return null;
  try {
    return new URL(href, "https://tripletalk.app").pathname;
  } catch {
    return null;
  }
}

// Runs once per browser session on the pages that have language versions (hreflang links).
// Search engine crawlers are never redirected, so every version stays indexable.
export async function redirectToVisitorLanguage(doc: Document = document) {
  const win = doc.defaultView;
  if (!win || isBot(win.navigator.userAgent)) return;
  if (sessionGet(redirectCheckedKey)) return;

  const alternates: Partial<Record<VisitorLanguage, string>> = {};
  doc
    .querySelectorAll<HTMLLinkElement>('link[rel="alternate"][hreflang]')
    .forEach((link) => {
      const code = link.hreflang;
      if (isVisitorLanguage(code))
        alternates[code] = link.getAttribute("href") ?? "";
    });
  if (Object.keys(alternates).length === 0) return;

  sessionSet(redirectCheckedKey, "1");
  const hasStoredChoice = preferredLanguage() !== null;
  const path = languageRedirectPath({
    pageLanguage: doc.documentElement.lang,
    targetLanguage: await getVisitorLanguage(),
    browserLanguages: browserLanguages(),
    hasStoredChoice,
    alternates,
  });
  if (path && path !== win.location.pathname) {
    // Document anchors carry the language prefix (#pl-…), so they do not exist in the other version.
    const hash = win.location.hash.startsWith(`#${doc.documentElement.lang}-`)
      ? ""
      : win.location.hash;
    win.location.replace(`${path}${win.location.search}${hash}`);
  }
}
