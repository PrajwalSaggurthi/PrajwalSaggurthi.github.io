import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { THEMES, type ThemeId } from "./content";

type Ctx = { theme: ThemeId; setTheme: (t: ThemeId, origin?: { x: number; y: number }) => void };
const ThemeContext = createContext<Ctx | null>(null);

const isTheme = (v: unknown): v is ThemeId => THEMES.some((t) => t.id === v);

function readInitial(): ThemeId {
  const attr = document.documentElement.getAttribute("data-theme");
  return isTheme(attr) ? attr : "modern";
}

function apply(t: ThemeId) {
  const root = document.documentElement;
  root.setAttribute("data-theme", t);
  try {
    localStorage.setItem("ps-theme", t);
  } catch {
    /* storage blocked: theme still applies for this visit */
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  meta?.setAttribute("content", THEMES.find((x) => x.id === t)!.color);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setState] = useState<ThemeId>(readInitial);

  useEffect(() => apply(theme), [theme]);

  const setTheme = useCallback((t: ThemeId, origin?: { x: number; y: number }) => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (!doc.startViewTransition || reduce) {
      setState(t);
      return;
    }
    const root = document.documentElement;
    const x = origin?.x ?? window.innerWidth / 2;
    const y = origin?.y ?? 0;
    const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    root.style.setProperty("--vt-x", `${x}px`);
    root.style.setProperty("--vt-y", `${y}px`);
    root.style.setProperty("--vt-r", `${r}px`);
    doc.startViewTransition(() => {
      flushSync(() => setState(t));
      apply(t);
    });
  }, []);

  const value = useMemo(() => ({ theme, setTheme }), [theme, setTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}
