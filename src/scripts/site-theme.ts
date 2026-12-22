// Light/dark switch for the public pages. Without a stored choice the page follows the system
// setting; a click stores an explicit choice in this browser only. ThemeInit.astro applies the
// stored choice before the first paint and uses the same key.

export type SiteTheme = "light" | "dark";

export const THEME_STORAGE_KEY = "tripletalk-theme";

const labels: Record<string, Record<SiteTheme, string>> = {
  pl: { light: "Włącz jasny wygląd", dark: "Włącz ciemny wygląd" },
  en: { light: "Switch to light mode", dark: "Switch to dark mode" },
  de: {
    light: "Helles Design einschalten",
    dark: "Dunkles Design einschalten",
  },
};

const systemQuery = () => window.matchMedia?.("(prefers-color-scheme: dark)");

export function activeTheme(): SiteTheme {
  const chosen = document.documentElement.dataset.theme;
  if (chosen === "light" || chosen === "dark") return chosen;
  return systemQuery()?.matches ? "dark" : "light";
}

export function initSiteTheme(button: HTMLButtonElement | null): void {
  if (!button) return;
  const root = document.documentElement;

  const sync = () => {
    const next: SiteTheme = activeTheme() === "dark" ? "light" : "dark";
    const label = (labels[root.lang] ?? labels.en)[next];
    button.dataset.next = next;
    button.setAttribute("aria-label", label);
    button.title = label;
  };

  button.addEventListener("click", () => {
    const next: SiteTheme = activeTheme() === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Storage may be blocked; the choice then lasts for this page only.
    }
    sync();
  });

  systemQuery()?.addEventListener?.("change", sync);
  // The 404 page sets its language in the browser.
  new MutationObserver(sync).observe(root, { attributeFilter: ["lang"] });

  sync();
  button.hidden = false;
}

initSiteTheme(document.querySelector<HTMLButtonElement>("#theme-toggle"));
