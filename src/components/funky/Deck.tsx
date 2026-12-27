import { useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import { ROLES } from "../../content";
import { useReducedMotion } from "../../hooks";
import { RoleArt } from "./Art";

const N = ROLES.length;
const fly = {
  enter: { y: 22, scale: 0.94, rotate: -3, x: 0, opacity: 1 },
  here: { y: 0, scale: 1, rotate: 0, x: 0, opacity: 1 },
  gone: (dir: number) => ({ x: dir * 520, rotate: dir * 20, opacity: 0 }),
};

export function Deck() {
  const [[active, dir], setState] = useState([0, 1]);
  const reduce = useReducedMotion();
  const go = (i: number, d = 1) => setState([(i + N) % N, d]);
  const role = ROLES[active];

  const end = (_: unknown, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 90 || Math.abs(info.velocity.x) > 550) go(active + 1, Math.sign(info.offset.x) || 1);
  };
  const keys = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const d = e.key === "ArrowRight" ? 1 : -1;
    go(active + d, d);
  };

  return (
    <section className="section fk-roles" id="about" aria-labelledby="roles-title">
      <div className="container fk-roles-grid">
        <div>
          <div className="section-head">
            <h2 id="roles-title">One developer, four ways to hire him</h2>
            <p>Pick the role you need. The person stays the same.</p>
          </div>
          <div className="fk-picker" role="group" aria-label="Roles" onKeyDown={keys}>
            {ROLES.map((r, i) => (
              <button key={r.id} type="button" className={`fk-mini fk-role-${r.id}`} aria-pressed={i === active} onClick={() => i !== active && go(i)}>
                <RoleArt id={r.id} />
                <span>{r.tab}</span>
              </button>
            ))}
          </div>
          <div className="fk-flick">
            <button type="button" className="fk-pill" onClick={() => go(active - 1, -1)}>
              Previous card
            </button>
            <button type="button" className="fk-pill fk-pill-dark" onClick={() => go(active + 1, 1)}>
              Next card
            </button>
          </div>
          <p className="fk-hint">Or flick the top card off the pile.</p>
          <p className="visually-hidden" role="status">
            {`${role.tab}: ${role.lead}`}
          </p>
        </div>

        <div className="fk-deck">
          <span className="fk-under fk-under-2" aria-hidden="true" />
          <span className="fk-under fk-under-1" aria-hidden="true" />
          <AnimatePresence mode="popLayout" initial={false} custom={dir}>
            <motion.article
              key={role.id}
              className={`fk-card fk-role-${role.id}`}
              custom={dir}
              variants={fly}
              initial={reduce ? false : "enter"}
              animate="here"
              exit={reduce ? { opacity: 0, transition: { duration: 0 } } : "gone"}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              drag="x"
              dragSnapToOrigin
              dragElastic={0.8}
              onDragEnd={end}
              whileDrag={{ rotate: 4, cursor: "grabbing" }}
            >
              <header>
                <RoleArt id={role.id} />
                <p className="fk-card-name">{role.tab}</p>
                <p className="fk-card-count">
                  Card {active + 1} of {N}
                </p>
              </header>
              <div className="fk-card-body">
                <h3>{role.lead}</h3>
                <p>{role.body}</p>
                <ul className="fk-chips" aria-label={`${role.tab} tools and habits`}>
                  {role.chips.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
                <p className="fk-proof">{role.proof}</p>
              </div>
            </motion.article>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
