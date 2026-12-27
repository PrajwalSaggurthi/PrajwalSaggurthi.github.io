import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FILTERS, PROJECTS, type Cat, type Project } from "../content";
import { useMedia, useReducedMotion } from "../hooks";
import { useSurfacePointer } from "./Effects";
import { Icon } from "./Icons";
import { Cover } from "./Covers";
import { useTheme } from "../theme";
import { Model } from "./studio/Model";

function Card({ p, wide }: { p: Project; wide: boolean }) {
  const surface = useSurfacePointer();
  const { theme } = useTheme();
  return (
    <article className="card" {...surface}>
      <div className="card-cover" aria-hidden="true">
        {theme === "3d" ? (
          <Model name={p.title} host=".card" />
        ) : p.image ? (
          <img className="card-photo" src={import.meta.env.BASE_URL + p.image} alt="" width={1400} height={700} loading="lazy" />
        ) : (
          <Cover title={p.title} index={PROJECTS.indexOf(p) + 1} theme={theme} wide={wide} />
        )}
      </div>
      <div className="card-body">
        <h3 className="card-title">{p.title}</h3>
        <p className="card-summary">{p.summary}</p>
        <div className="card-detail">
          <div>
            <p>{p.detail}</p>
          </div>
        </div>
        <ul className="tags" aria-label="Built with">
          {p.tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        {p.links && (
          <p className="card-links">
            {p.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
                {l.label}
                <Icon name="arrowUpRight" size={15} />
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            ))}
          </p>
        )}
        {p.status === "private" && (
          <p className="card-meta">
            <Icon name="lock" size={16} />
            Private, built at work
          </p>
        )}
        {p.status === "progress" && (
          <p className="card-meta">
            <Icon name="progress" size={16} />
            In progress
          </p>
        )}
      </div>
    </article>
  );
}

export function Work() {
  const [filter, setFilter] = useState<"all" | Cat>("all");
  const reduce = useReducedMotion();
  const wideGrid = useMedia("(min-width: 1000px)");
  const shown = filter === "all" ? PROJECTS : PROJECTS.filter((p) => p.cats.includes(filter));
  const label = FILTERS.find((f) => f.id === filter)!.label;

  return (
    <section className="section work" id="work" aria-labelledby="work-title">
      <div className="container">
        <div className="section-head">
          <h2 id="work-title">Selected work</h2>
          <p>Production work from my jobs, plus open-source tools you can run today.</p>
        </div>

        <div className="filters" role="group" aria-label="Filter projects">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" className="filter" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
        <p className="visually-hidden" aria-live="polite">
          {filter === "all" ? `Showing all ${shown.length} projects` : `Showing ${shown.length} ${label} projects`}
        </p>

        <motion.ul className="work-grid" layout={!reduce}>
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((p) => (
              <motion.li
                key={p.title}
                layout={!reduce}
                className={`card-cell${filter !== "all" ? "" : p.image ? " card-lead" : p.wide ? " card-wide" : ""}`}
                initial={reduce ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? undefined : { opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
              >
                <Card p={p} wide={!!p.wide && filter === "all" && wideGrid} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </div>
    </section>
  );
}
