import { memo, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FILTERS, PROJECTS, type Cat, type Project } from "../content";
import { useReducedMotion } from "../hooks";
import { useSurfacePointer } from "./Effects";
import { Icon } from "./Icons";

/* Deterministic generative cover: a small node graph seeded by the title. */
function seeded(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const Cover = memo(function Cover({ title }: { title: string }) {
  const { nodes, edges, rings } = useMemo(() => {
    const rnd = seeded(title);
    const n = 7 + Math.floor(rnd() * 5);
    const nodes = Array.from({ length: n }, (_, i) => ({
      x: 30 + (i / (n - 1)) * 340 + (rnd() - 0.5) * 40,
      y: 30 + rnd() * 100,
      r: 3 + rnd() * 5,
    }));
    const edges: [number, number][] = [];
    for (let i = 1; i < n; i++) {
      edges.push([i - 1, i]);
      if (rnd() > 0.55 && i > 1) edges.push([i - 2, i]);
    }
    const rings = [Math.floor(rnd() * n), Math.floor(rnd() * n)];
    return { nodes, edges, rings };
  }, [title]);

  return (
    <svg viewBox="0 0 400 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g fill="none" stroke="currentColor">
        {Array.from({ length: 9 }, (_, i) => (
          <line key={`g${i}`} x1={i * 50} y1="0" x2={i * 50} y2="160" strokeOpacity=".08" />
        ))}
        {edges.map(([a, b], i) => (
          <path
            key={i}
            d={`M${nodes[a].x},${nodes[a].y} C${(nodes[a].x + nodes[b].x) / 2},${nodes[a].y} ${(nodes[a].x + nodes[b].x) / 2},${nodes[b].y} ${nodes[b].x},${nodes[b].y}`}
            strokeWidth="1.5"
            strokeOpacity=".55"
          />
        ))}
        {rings.map((k, i) => (
          <circle key={`r${i}`} cx={nodes[k].x} cy={nodes[k].y} r={nodes[k].r + 9 + i * 7} strokeOpacity=".35" />
        ))}
      </g>
      <g fill="currentColor">
        {nodes.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={p.r} />
        ))}
      </g>
    </svg>
  );
});

function Card({ p }: { p: Project }) {
  const surface = useSurfacePointer();
  return (
    <article className="card" {...surface}>
      <div className="card-cover" aria-hidden="true">
        <Cover title={p.title} />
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
                className={`card-cell${p.wide && filter === "all" ? " card-wide" : ""}`}
                initial={reduce ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? undefined : { opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
              >
                <Card p={p} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </div>
    </section>
  );
}
