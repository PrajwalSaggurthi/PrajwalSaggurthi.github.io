import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { FILTERS, PROJECTS, type Cat, type Project } from "../../content";
import { useMedia, useReducedMotion } from "../../hooks";
import { Icon } from "../Icons";

export const SHOW_PROJECT = "mo-show-project";

const EASE = [0.16, 1, 0.3, 1] as const;
const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const catLabel = (c: Cat) => FILTERS.find((f) => f.id === c)!.label;
const statusText = (p: Project) =>
  p.status === "private" ? "Private, built at work" : p.status === "progress" ? "In progress" : "";

function Status({ p }: { p: Project }) {
  if (!p.status) return null;
  return (
    <span className="mo-status">
      <Icon name={p.status === "private" ? "lock" : "progress"} size={14} />
      {statusText(p)}
    </span>
  );
}

function Links({ p, mirror = false }: { p: Project; mirror?: boolean }) {
  if (!p.links) return null;
  return (
    <span className="mo-links">
      {p.links.map((l) => (
        <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" tabIndex={mirror ? -1 : undefined}>
          {l.label}
          <Icon name="arrowUpRight" size={15} />
          <span className="visually-hidden"> (opens in a new tab)</span>
        </a>
      ))}
    </span>
  );
}

function Photo({ p }: { p: Project }) {
  return <img className="mo-photo" src={import.meta.env.BASE_URL + p.image} alt={`Screenshot of ${p.title}`} width={1400} height={700} loading="lazy" />;
}

/** The sticky pane. A visual mirror of the active row: the rows carry the same text for screen readers. */
function Preview({ p, reduce }: { p: Project; reduce: boolean }) {
  const enter = (delay: number) => ({
    initial: reduce ? false : ({ opacity: 0, y: 14 } as const),
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.45, ease: EASE, delay },
  });
  return (
    <div className="mo-pane" aria-hidden="true" data-project={p.title}>
      <div key={p.title}>
        <div className={`mo-visual${p.image ? " has-photo" : ""}`}>
          {p.image ? (
            <motion.div initial={reduce ? false : { opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, ease: EASE }}>
              <Photo p={p} />
            </motion.div>
          ) : (
            <ul className="mo-build">
              {p.tags.map((t, i) => (
                <motion.li key={t} initial={reduce ? false : { opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45, ease: EASE, delay: i * 0.05 }}>
                  {t}
                </motion.li>
              ))}
            </ul>
          )}
        </div>
        <motion.div className="mo-pane-body" {...enter(0.05)}>
          <p className="mo-pane-title">{p.title}</p>
          <p className="mo-pane-summary">{p.summary}</p>
          <p className="mo-pane-detail">{p.detail}</p>
          {p.image && <p className="mo-taglist">{p.tags.join(" · ")}</p>}
          <p className="mo-pane-foot">
            <Links p={p} mirror />
            <Status p={p} />
          </p>
        </motion.div>
      </div>
    </div>
  );
}

export function ModernWork() {
  const [filter, setFilter] = useState<"all" | Cat>("all");
  const [active, setActive] = useState(PROJECTS[0].title);
  const [open, setOpen] = useState<string | null>(null);
  const wide = useMedia("(min-width: 900px)");
  const reduce = useReducedMotion();
  const list = useRef<HTMLUListElement>(null);
  /** Set while hover, focus or click owns the pane; the next real scroll gesture releases it. */
  const held = useRef(false);

  const shown = filter === "all" ? PROJECTS : PROJECTS.filter((p) => p.cats.includes(filter));
  const current = shown.find((p) => p.title === active) ?? shown[0];
  const label = FILTERS.find((f) => f.id === filter)!.label;

  const choose = (title: string) => {
    held.current = true;
    setActive(title);
  };

  useEffect(() => {
    if (!wide) return;
    let frame = 0;
    const pick = () => {
      frame = 0;
      const el = list.current;
      if (!el || held.current) return;
      const line = window.innerHeight * 0.45;
      let best = "";
      let dist = Infinity;
      for (const li of el.querySelectorAll<HTMLElement>("li[data-project]")) {
        const r = li.getBoundingClientRect();
        const d = Math.abs((r.top + r.bottom) / 2 - line);
        if (d < dist) {
          dist = d;
          best = li.dataset.project!;
        }
      }
      if (best) setActive(best);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(pick);
    };
    const release = () => {
      held.current = false;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", release, { passive: true });
    window.addEventListener("touchstart", release, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", release);
      window.removeEventListener("touchstart", release);
    };
  }, [wide, filter]);

  // Jump here from the tools section.
  useEffect(() => {
    const show = (e: Event) => {
      const title = (e as CustomEvent<string>).detail;
      setFilter("all");
      setOpen(title);
      choose(title);
      requestAnimationFrame(() => {
        const btn = document.getElementById(`mo-row-${slug(title)}`);
        btn?.focus({ preventScroll: true });
        btn?.scrollIntoView({ block: "center" });
      });
    };
    window.addEventListener(SHOW_PROJECT, show);
    return () => window.removeEventListener(SHOW_PROJECT, show);
  }, []);

  return (
    <section className="mo-sec mo-work" id="work" aria-labelledby="work-title">
      <div className="container">
        <div className="mo-head">
          <h2 id="work-title">Selected work</h2>
          <p>Production work from my jobs, plus open-source tools you can run today.</p>
        </div>

        <div className="mo-filters" role="group" aria-label="Filter projects">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => {
                held.current = false;
                setFilter(f.id);
                setOpen(null);
                setActive((f.id === "all" ? PROJECTS : PROJECTS.filter((p) => p.cats.includes(f.id as Cat)))[0].title);
              }}
            >
              {f.label}
              <span className="mo-count">{f.id === "all" ? PROJECTS.length : PROJECTS.filter((p) => p.cats.includes(f.id as Cat)).length}</span>
              {filter === f.id && <motion.span className="mo-filter-line" layoutId={reduce ? undefined : "mo-filter-line"} aria-hidden="true" />}
            </button>
          ))}
        </div>
        <p className="visually-hidden" aria-live="polite">
          {filter === "all" ? `Showing all ${shown.length} projects` : `Showing ${shown.length} ${label} projects`}
        </p>

        <div className="mo-index">
          <ul ref={list} className="mo-rows">
            {shown.map((p, i) => {
              const id = slug(p.title);
              const on = wide ? p === current : open === p.title;
              return (
                <motion.li
                  key={p.title}
                  data-project={p.title}
                  className={on ? "is-on" : undefined}
                  initial={reduce ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: EASE, delay: Math.min(i, 8) * 0.035 }}
                  onPointerMove={(e) => {
                    if (wide && e.pointerType === "mouse" && (p !== current || !held.current)) choose(p.title);
                  }}
                  onFocus={() => wide && choose(p.title)}
                >
                  <h3>
                    <button
                      type="button"
                      id={`mo-row-${id}`}
                      aria-expanded={wide ? undefined : on}
                      aria-controls={wide ? undefined : `mo-more-${id}`}
                      aria-current={wide && on ? "true" : undefined}
                      onClick={() => (wide ? choose(p.title) : setOpen(on ? null : p.title))}
                    >
                      <span>{p.title}</span>
                      {!wide && (
                        <span className="mo-plus" aria-hidden="true" />
                      )}
                    </button>
                  </h3>
                  <p className="mo-meta">
                    <span>{p.cats.map(catLabel).join(", ")}</span>
                    <Status p={p} />
                    {wide && <Links p={p} />}
                  </p>
                  {wide ? (
                    <div className="visually-hidden">
                      <p>{p.summary}</p>
                      <p>{p.detail}</p>
                      <p>Built with {p.tags.join(", ")}</p>
                    </div>
                  ) : (
                    <>
                      <p className="mo-row-summary">{p.summary}</p>
                      <div className="mo-more" id={`mo-more-${id}`} hidden={!on}>
                        {p.image && <Photo p={p} />}
                        <p>{p.detail}</p>
                        <p className="mo-taglist">{p.tags.join(" · ")}</p>
                        <p>
                          <Links p={p} />
                        </p>
                      </div>
                    </>
                  )}
                  <span className="mo-row-line" aria-hidden="true" />
                </motion.li>
              );
            })}
          </ul>
          {wide && (
            <div className="mo-pane-col">
              <Preview p={current} reduce={reduce} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
