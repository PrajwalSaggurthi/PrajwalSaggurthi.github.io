import { useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FILTERS, PROJECTS, type Cat, type Project } from "../../content";
import { useMedia, useReducedMotion } from "../../hooks";
import { Icon } from "../Icons";
import { ProjectArt } from "./Art";

function Sticker({ p, lead, full }: { p: Project; lead: boolean; full: boolean }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <article className={`fk-proj${lead ? " fk-proj-lead" : ""}${full ? " fk-proj-full" : ""}`}>
      <div className={`fk-stage${open ? " is-open" : ""}`}>
        {lead ? (
          <img src={import.meta.env.BASE_URL + p.image} alt="" width={1400} height={700} loading="lazy" />
        ) : (
          <>
            <p className="fk-under-text" id={id}>
              {p.detail}
            </p>
            <div className="fk-flap">
              <ProjectArt title={p.title} />
            </div>
            <button type="button" className="fk-peel" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
              {open ? "Stick back" : "Peel for more"}
              <span className="visually-hidden">: {p.title}</span>
            </button>
          </>
        )}
      </div>
      <div className="fk-proj-body">
        <h3>{p.title}</h3>
        <p className="fk-proj-sum">{p.summary}</p>
        {lead && <p className="fk-proj-detail">{p.detail}</p>}
        <ul className="fk-tags" aria-label="Built with">
          {p.tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        {p.links && (
          <p className="fk-links">
            {p.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
                {l.label}
                <Icon name="arrowUpRight" size={16} />
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            ))}
          </p>
        )}
        {p.status && (
          <p className={`fk-status fk-status-${p.status}`}>
            <Icon name={p.status === "private" ? "lock" : "progress"} size={16} />
            {p.status === "private" ? "Private, built at work" : "In progress"}
          </p>
        )}
      </div>
    </article>
  );
}

/** Spans on a 6-column grid so the last row is always filled. */
function spans(n: number, cols: number) {
  const out = Array<number>(n).fill(6 / cols);
  const rest = n % cols;
  if (cols === 2 && rest) out[n - 1] = 6;
  if (cols === 3 && rest === 2) out.fill(3, n - 2);
  if (cols === 3 && rest === 1) {
    if (n === 1) out[0] = 6;
    else out.fill(3, n - 4);
  }
  return out;
}

export function FunkyWork() {
  const [filter, setFilter] = useState<"all" | Cat>("all");
  const reduce = useReducedMotion();
  const three = useMedia("(min-width: 1000px)");
  const two = useMedia("(min-width: 660px)");
  const shown = filter === "all" ? PROJECTS : PROJECTS.filter((p) => p.cats.includes(filter));
  const plain = shown.filter((p) => !p.image);
  const layout = spans(plain.length, three ? 3 : two ? 2 : 1);
  const label = FILTERS.find((f) => f.id === filter)!.label;

  return (
    <section className="section fk-work" id="work" aria-labelledby="work-title">
      <div className="container">
        <div className="section-head">
          <h2 id="work-title">Selected work</h2>
          <p>Production work from my jobs, plus open-source tools you can run today.</p>
        </div>
        <div className="fk-filters" role="group" aria-label="Filter projects">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
        <p className="visually-hidden" aria-live="polite">
          {filter === "all" ? `Showing all ${shown.length} projects` : `Showing ${shown.length} ${label} projects`}
        </p>
        <ul className="fk-grid">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((p) => {
              const i = plain.indexOf(p);
              const span = p.image ? 6 : layout[i];
              return (
                <motion.li
                  key={p.title}
                  style={{ gridColumn: `span ${span}` }}
                  layout={reduce ? false : "position"}
                  initial={reduce ? false : { opacity: 0, scale: 1.18, rotate: -5 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, scale: reduce ? 1 : 0.8, transition: { duration: reduce ? 0 : 0.18 } }}
                  transition={{ type: "spring", stiffness: 380, damping: 28 }}
                >
                  <Sticker p={p} lead={!!p.image} full={!p.image && span === 6 && three} />
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      </div>
    </section>
  );
}
