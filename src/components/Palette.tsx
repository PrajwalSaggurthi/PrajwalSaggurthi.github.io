import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { GITHUB, NAV, THEMES } from "../content";
import { useTheme } from "../theme";
import { useToast } from "./Effects";
import { copyEmail } from "./Sections";

type Action = { id: string; label: string; hint: string; run: () => void };

export function Palette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<Element | null>(null);
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const { setTheme } = useTheme();
  const toast = useToast();

  const actions = useMemo<Action[]>(
    () => [
      { id: "top", label: "Top of the page", hint: "Section", run: () => document.getElementById("top")?.scrollIntoView() },
      ...NAV.map((n) => ({ id: n.id, label: n.label, hint: "Section", run: () => document.getElementById(n.id)?.scrollIntoView() })),
      ...THEMES.map((t) => ({ id: `theme-${t.id}`, label: `${t.label} theme`, hint: "Theme", run: () => setTheme(t.id) })),
      { id: "copy", label: "Copy email address", hint: "Action", run: () => copyEmail(toast) },
      { id: "github", label: "Open GitHub profile", hint: "Link", run: () => window.open(GITHUB, "_blank", "noopener") },
    ],
    [setTheme, toast],
  );

  const term = q.trim().toLowerCase();
  const list = term ? actions.filter((a) => `${a.label} ${a.hint}`.toLowerCase().includes(term)) : actions;

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open) {
      opener.current = document.activeElement;
      setQ("");
      setIdx(0);
      if (!d.open) d.showModal();
      input.current?.focus();
    } else if (d.open) {
      d.close();
    }
  }, [open]);

  const close = () => {
    onClose();
    (opener.current as HTMLElement | null)?.focus?.();
  };

  const run = (a: Action) => {
    close();
    // Let the dialog close before scrolling or swapping theme.
    requestAnimationFrame(() => a.run());
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setIdx((i) => (list.length ? (i + 1) % list.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIdx((i) => (list.length ? (i - 1 + list.length) % list.length : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (list[idx]) run(list[idx]);
    }
  };

  const activeId = list[idx] ? `pal-${list[idx].id}` : undefined;

  return (
    <dialog
      ref={dialog}
      className="palette"
      aria-label="Jump to a section or theme"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClose={() => {
        if (open) onClose();
      }}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div className="palette-form">
        <label className="visually-hidden" htmlFor="palette-input">
          Jump to a section or theme
        </label>
        <input
          ref={input}
          id="palette-input"
          className="palette-input"
          type="text"
          autoComplete="off"
          spellCheck={false}
          placeholder="Jump to a section or theme"
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-activedescendant={activeId}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setIdx(0);
          }}
          onKeyDown={onKey}
        />
        {list.length ? (
          <ul id="palette-list" className="palette-list" role="listbox" aria-label="Actions">
            {list.map((a, i) => (
              <li key={a.id} id={`pal-${a.id}`} role="option" aria-selected={i === idx} onMouseEnter={() => setIdx(i)} onClick={() => run(a)}>
                <span>{a.label}</span>
                <span>{a.hint}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="palette-empty" role="status">
            Nothing matches "{q.trim()}". Try a section name like Work.
          </p>
        )}
      </div>
    </dialog>
  );
}
