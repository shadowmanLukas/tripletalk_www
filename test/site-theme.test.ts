// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { initSiteTheme, THEME_STORAGE_KEY } from "../src/scripts/site-theme";

const root = document.documentElement;
const button = () =>
  document.querySelector<HTMLButtonElement>("#theme-toggle")!;

function render(systemDark: boolean, lang = "pl") {
  root.lang = lang;
  delete root.dataset.theme;
  vi.stubGlobal("matchMedia", () => ({
    matches: systemDark,
    addEventListener: () => {},
  }));
  document.body.innerHTML = `<button id="theme-toggle" hidden></button>`;
  initSiteTheme(button());
}

describe("site theme switch", () => {
  beforeEach(() => localStorage.clear());

  it("follows the system until the visitor chooses", () => {
    render(true);
    expect(button().hidden).toBe(false);
    expect(button().getAttribute("aria-label")).toBe("Włącz jasny wygląd");
    expect(root.dataset.theme).toBeUndefined();
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });

  it("switches and remembers the choice", () => {
    render(false, "de");
    button().click();
    expect(root.dataset.theme).toBe("dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(button().getAttribute("aria-label")).toBe(
      "Helles Design einschalten",
    );
    button().click();
    expect(root.dataset.theme).toBe("light");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
  });

  it("still switches when storage is blocked", () => {
    render(false);
    const setItem = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new Error("blocked");
      });
    button().click();
    setItem.mockRestore();
    expect(root.dataset.theme).toBe("dark");
  });
});
