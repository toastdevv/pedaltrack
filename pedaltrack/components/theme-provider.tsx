"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";

export type ResolvedTheme = "light" | "dark";
export type ThemeOverride = "light" | "dark" | null;

const STORAGE_KEY = "pedaltrack-color-scheme";
const THEME_EVENT = "pedaltrack-theme-change";

interface ThemeContextValue {
  resolvedTheme: ResolvedTheme;
  override: ThemeOverride;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  resolvedTheme: "light",
  override: null,
  toggleTheme: () => {},
});

function readStoredOverride(): ThemeOverride {
  if (typeof window === "undefined") return null;
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    return val === "light" || val === "dark" ? val : null;
  } catch {
    return null;
  }
}

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applyThemeToDocument(override: ThemeOverride) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="color-scheme"]'
  );

  if (override === "dark") {
    root.classList.add("dark");
    root.classList.remove("light");
    if (meta) meta.content = "dark";
  } else if (override === "light") {
    root.classList.add("light");
    root.classList.remove("dark");
    if (meta) meta.content = "light";
  } else {
    root.classList.remove("dark", "light");
    if (meta) meta.content = "light dark";
  }
}

function subscribeOverride(callback: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(THEME_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

function subscribeSystemTheme(callback: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const override = useSyncExternalStore(
    subscribeOverride,
    readStoredOverride,
    () => null
  );
  const systemTheme = useSyncExternalStore(
    subscribeSystemTheme,
    getSystemTheme,
    () => "light" as ResolvedTheme
  );

  useEffect(() => {
    applyThemeToDocument(override);
  }, [override]);

  const resolvedTheme: ResolvedTheme = override ?? systemTheme;

  const toggleTheme = useCallback(() => {
    const osTheme = getSystemTheme();
    const current = readStoredOverride() ?? osTheme;
    const target: ResolvedTheme = current === "dark" ? "light" : "dark";
    const nextOverride: ThemeOverride = target !== osTheme ? target : null;

    try {
      if (nextOverride) {
        localStorage.setItem(STORAGE_KEY, nextOverride);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Persistence is optional when storage is restricted.
    }

    const commitThemeChange = () => {
      applyThemeToDocument(nextOverride);
      window.dispatchEvent(new Event(THEME_EVENT));
    };

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion) {
      commitThemeChange();
      return;
    }

    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    };

    if (typeof doc.startViewTransition === "function") {
      doc.startViewTransition(() => {
        flushSync(() => {
          commitThemeChange();
        });
      });
    } else {
      const root = document.documentElement;
      root.setAttribute("data-theme-transitioning", "true");
      commitThemeChange();
      window.setTimeout(() => {
        root.removeAttribute("data-theme-transitioning");
      }, 320);
    }
  }, []);

  return (
    <ThemeContext.Provider value={{ resolvedTheme, override, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
