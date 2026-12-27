import { useRef, useState } from "react";
import { motion, useScroll } from "motion/react";
import { EXPERIENCE, PROJECTS, STACK } from "../../content";
import { useReducedMotion } from "../../hooks";
import { SHOW_PROJECT } from "./ModernWork";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const NOW = new Date().getFullYear() + (new Date().getMonth() + 1) / 12;

/** "Feb 2024" -> 2024.08. A bare year has no month, so it is read as that year (end: mid-year). */
function when(s: string, isEnd: boolean) {
  if (s === "now") return NOW;
  const [a, b] = s.split(" ");
  return b ? Number(b) + (MONTHS.indexOf(a) + (isEnd ? 1 : 0)) / 12 : Number(a) + (isEnd ? 0.5 : 0);
}
const SPANS = EXPERIENCE.map((e) => {
  const [a, b] = e.date.split(" to ");
  return { from: when(a, false), to: when(b, true), yearOnly: !a.includes(" ") };
});
const FIRST = Math.floor(Math.min(...SPANS.map((s) => s.from)));
const LAST = Math.ceil(NOW);
const YEARS = Array.from({ length: LAST - FIRST }, (_, i) => FIRST + i);
const pct = (v: number) => `${((v - FIRST) / (LAST - FIRST)) * 100}%`;

/** Each entry sits on one shared time scale; its bar draws as the row scrolls up. */
export function ModernExperience() {
  return (
    <section className="mo-sec mo-exp" id="experience" aria-labelledby="exp-title">
      <div className="container">
        <div className="mo-head">
          <h2 id="exp-title">Experience</h2>
        </div>
        <div className="mo-years" aria-hidden="true">
          <div>
            {YEARS.map((y) => (
              <span key={y} style={{ left: pct(y) }}>
                {y}
              </span>
            ))}
          </div>
        </div>
        <ol className="mo-gantt">
          {EXPERIENCE.map((e, i) => (
            <Job key={e.org} e={e} span={SPANS[i]} />
          ))}
        </ol>
      </div>
    </section>
  );
}

function Job({ e, span }: { e: (typeof EXPERIENCE)[number]; span: (typeof SPANS)[number] }) {
  const ref = useRef<HTMLLIElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.95", "start 0.55"] });
  return (
    <li ref={ref} className={e.current ? "is-current" : undefined}>
      <div className="mo-job">
        <h3>{e.role}</h3>
        <p className="mo-org">{e.org}</p>
        <p className="mo-job-body">{e.body}</p>
      </div>
      <div className="mo-time">
        <p className="mo-date">{e.date}</p>
        <div className="mo-track" aria-hidden="true">
          {YEARS.map((y) => (
            <i key={y} style={{ left: pct(y) }} />
          ))}
          <motion.span
            className={span.yearOnly ? "mo-bar is-years" : "mo-bar"}
            style={{ left: pct(span.from), width: `calc(${pct(span.to)} - ${pct(span.from)})`, scaleX: reduce ? 1 : scrollYProgress }}
          />
        </div>
      </div>
    </li>
  );
}

const usedIn = (tool: string) => PROJECTS.filter((p) => p.tags.some((t) => t === tool || tool.startsWith(`${t} `))).map((p) => p.title);

/** Tools cross-referenced with the project list: pick one to see where it is used. */
export function ModernStack() {
  const [tool, setTool] = useState("Python");
  const reduce = useReducedMotion();
  const projects = usedIn(tool);
  return (
    <section className="mo-sec mo-tools" aria-labelledby="stack-title">
      <div className="container">
        <div className="mo-head">
          <h2 id="stack-title">Tools I use every week</h2>
          <p>Underlined tools appear in the projects above. Pick one to see which.</p>
        </div>
        <div className="mo-tools-grid">
          <dl>
            {STACK.map((g) => (
              <div key={g.group}>
                <dt>{g.group}</dt>
                <dd>
                  <ul>
                    {g.items.map((it) => (
                      <li key={it}>
                        {usedIn(it).length ? (
                          <button type="button" aria-pressed={tool === it} onClick={() => setTool(it)} onFocus={() => setTool(it)} onPointerEnter={(e) => e.pointerType === "mouse" && setTool(it)}>
                            {it}
                          </button>
                        ) : (
                          <span>{it}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
          <div className="mo-used">
            <div>
              <p className="mo-used-title" role="status">
                {tool} is used in {projects.length === 1 ? "one project" : `${projects.length} projects`}
              </p>
              <motion.ul key={tool} initial={reduce ? false : "from"} animate="to" transition={{ staggerChildren: 0.035 }}>
                {projects.map((title) => (
                  <motion.li key={title} variants={{ from: { opacity: 0, y: 8 }, to: { opacity: 1, y: 0 } }}>
                    <button type="button" onClick={() => window.dispatchEvent(new CustomEvent(SHOW_PROJECT, { detail: title }))}>
                      {title}
                    </button>
                  </motion.li>
                ))}
              </motion.ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
