import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { NAV, THEMES, type ThemeId } from "../content";
import { useTheme } from "../theme";
import { Icon } from "./Icons";

function ThemeSwitch() {
  const { theme, setTheme } = useTheme();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const pick = (t: ThemeId, el?: HTMLElement | null) => {
    if (t === theme) return;
    const r = el?.getBoundingClientRect();
    setTheme(t, r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined);
  };

  const onKey = (e: KeyboardEvent, i: number) => {
    const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (i + dir + THEMES.length) % THEMES.length;
    refs.current[next]?.focus();
    pick(THEMES[next].id, refs.current[next]);
  };

  return (
    <div className="theme-switch" role="radiogroup" aria-label="Choose a theme">
      {THEMES.map((t, i) => (
        <button
          key={t.id}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          role="radio"
          aria-checked={theme === t.id}
          tabIndex={theme === t.id ? 0 : -1}
          onClick={(e) => pick(t.id, e.currentTarget)}
          onKeyDown={(e) => onKey(e, i)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function Header({ onOpenPalette }: { onOpenPalette: () => void }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const [isMac, setIsMac] = useState(true);

  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuBtn.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
      <div className="header-inner">
        <a className="wordmark" href="#top" aria-label="Prajwal Saggurthi, back to top">
          <span className="wordmark-full">Prajwal Saggurthi</span>
          <span className="wordmark-short" aria-hidden="true">PS</span>
        </a>

        <nav className="site-nav" aria-label="Main">
          <button ref={menuBtn} className="menu-button" type="button" aria-expanded={open} aria-controls="nav-list" onClick={() => setOpen((o) => !o)}>
            <Icon name={open ? "close" : "menu"} size={22} />
            <span className="visually-hidden">Menu</span>
          </button>
          <ul id="nav-list" className={`nav-list${open ? " is-open" : ""}`}>
            {NAV.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} onClick={() => setOpen(false)}>
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header-tools">
          <ThemeSwitch />
          <button className="palette-button" type="button" aria-haspopup="dialog" onClick={onOpenPalette}>
            <span>Jump to</span>
            <kbd>{isMac ? "⌘K" : "Ctrl K"}</kbd>
          </button>
        </div>
      </div>
    </header>
  );
}
