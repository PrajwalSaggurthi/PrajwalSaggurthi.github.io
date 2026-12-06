import { useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ROLES } from "../content";
import { useReducedMotion } from "../hooks";

export function Roles() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduce = useReducedMotion();

  const select = (i: number) => {
    setActive(i);
    tabs.current[i]?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    const last = ROLES.length - 1;
    const map: Record<string, number> = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    };
    if (e.key in map) {
      e.preventDefault();
      select(map[e.key]);
    }
  };

  const role = ROLES[active];
  return (
    <section className="section roles" id="about" aria-labelledby="roles-title">
      <div className="container">
        <div className="section-head">
          <h2 id="roles-title">One developer, four ways to hire him</h2>
          <p>Pick the role you need. The person stays the same.</p>
        </div>

        <div className="tabs">
          <div className="tablist" role="tablist" aria-label="Roles" onKeyDown={onKey}>
            {ROLES.map((r, i) => (
              <button
                key={r.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                role="tab"
                id={`tab-${r.id}`}
                aria-controls={`panel-${r.id}`}
                aria-selected={i === active}
                tabIndex={i === active ? 0 : -1}
                onClick={() => setActive(i)}
                type="button"
              >
                {r.tab}
                {i === active && (
                  <motion.span className="tab-indicator" layoutId="tab-indicator" transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }} aria-hidden="true" />
                )}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={role.id}
              className="tabpanel"
              role="tabpanel"
              id={`panel-${role.id}`}
              aria-labelledby={`tab-${role.id}`}
              tabIndex={0}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
            >
              <p className="role-lead">{role.lead}</p>
              <p className="role-body">{role.body}</p>
              <ul className="chips" aria-label={`${role.tab} tools and habits`}>
                {role.chips.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
              <p className="role-proof">{role.proof}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
