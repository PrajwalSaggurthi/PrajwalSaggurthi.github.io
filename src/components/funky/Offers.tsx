import { useState } from "react";
import { motion } from "motion/react";
import { SERVICES, STEPS } from "../../content";
import { Icon } from "../Icons";

export function Coupons({ picks, onToggle }: { picks: string[]; onToggle: (t: string) => void }) {
  return (
    <section className="section fk-services" id="services" aria-labelledby="services-title">
      <div className="container">
        <div className="section-head">
          <h2 id="services-title">What I can build for you</h2>
          <p>Fixed quotes, usually within a day of a clear brief.</p>
          <p className="fk-hint">Tear off the ones you need. They go into your email at the bottom of the page.</p>
        </div>
        <ul className="fk-coupons">
          {SERVICES.map((s) => {
            const torn = picks.includes(s.title);
            return (
              <li key={s.title} className={`fk-coupon${torn ? " is-torn" : ""}`}>
                <div className="fk-coupon-main">
                  <Icon name={s.icon} size={28} />
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </div>
                <button type="button" className="fk-stub" aria-pressed={torn} onClick={() => onToggle(s.title)}>
                  <span>{torn ? "Torn off" : "Tear off"}</span>
                  <span className="visually-hidden">: {s.title}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="fk-count" role="status">
          {picks.length > 0 && (
            <>
              {picks.length} torn off. <a href="#contact">Take {picks.length === 1 ? "it" : "them"} to the postcard</a>
            </>
          )}
        </p>
      </div>
    </section>
  );
}

export function BoardGame() {
  const [at, setAt] = useState(0);
  const last = STEPS.length - 1;
  return (
    <section className="section fk-game" aria-labelledby="process-title">
      <div className="container">
        <div className="fk-game-head">
          <div className="section-head">
            <h2 id="process-title">How a project runs</h2>
          </div>
          <button type="button" className="fk-pill fk-pill-dark" onClick={() => setAt(at === last ? 0 : at + 1)}>
            {at === last ? "Play again" : "Move to next square"}
          </button>
        </div>
        <ol className="fk-path">
          {STEPS.map((s, i) => (
            <li key={s.title} className={i <= at ? "is-past" : ""} aria-current={i === at ? "step" : undefined}>
              <div className="fk-square">
                <button type="button" className="fk-num" aria-label={`Move to step ${i + 1}, ${s.title}`} onClick={() => setAt(i)}>
                  {i + 1}
                </button>
                {i === at && (
                  <motion.svg className="fk-pawn" layoutId="fk-pawn" transition={{ type: "spring", stiffness: 300, damping: 20 }} viewBox="0 0 40 56" aria-hidden="true">
                    <path d="M8 52c0-18 8-18 8-27a11 11 0 1 1 8 0c0 9 8 9 8 27z" fill="#3D5AFE" stroke="#000" strokeWidth="3.5" strokeLinejoin="round" />
                  </motion.svg>
                )}
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
