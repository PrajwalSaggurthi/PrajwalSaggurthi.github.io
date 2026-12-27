import { useState, type CSSProperties, type MouseEvent } from "react";
import { motion } from "motion/react";
import { EMAIL, EXPERIENCE, FAQ, GITHUB, LINKEDIN, STACK } from "../../content";
import { Magnetic, useToast } from "../Effects";
import { copyEmail } from "../Sections";
import { Icon } from "../Icons";

export function Scrapbook() {
  return (
    <section className="section fk-exp" id="experience" aria-labelledby="exp-title">
      <div className="container">
        <div className="section-head">
          <h2 id="exp-title">Experience</h2>
        </div>
        <ol className="fk-book">
          {EXPERIENCE.map((e) => (
            <li key={e.org} className={e.current ? "is-now" : undefined}>
              <p className="fk-date">{e.date}</p>
              <h3>{e.role}</h3>
              <p className="fk-org">{e.org}</p>
              <p>{e.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const TOOLS = STACK.flatMap((g, gi) => g.items.map((name) => ({ name, gi })));
/* A fixed home on the lid for each tool: a loose 3-column grid with a little jitter, so every name stays readable. */
const spot = (i: number): CSSProperties => {
  const k = (i * 7) % TOOLS.length;
  const rows = Math.ceil(TOOLS.length / 3);
  return {
    left: `${((k % 3) + 0.5) * 33.33 + ((i * 13) % 7) - 3}%`,
    top: `${((Math.floor(k / 3) + 0.5) / rows) * 100}%`,
    rotate: `${((i * 47) % 17) - 8}deg`,
  };
};

export function StickerSheet() {
  const [stuck, setStuck] = useState<string[]>([]);
  const toggle = (n: string) => setStuck((s) => (s.includes(n) ? s.filter((x) => x !== n) : [...s, n]));
  const index = (n: string) => TOOLS.findIndex((t) => t.name === n);
  return (
    <section className="section fk-stack" aria-labelledby="stack-title">
      <div className="container">
        <div className="section-head">
          <h2 id="stack-title">Tools I use every week</h2>
          <p className="fk-hint">Peel a sticker off the sheet and it lands on the laptop. Select it there to put it back.</p>
        </div>
        <div className="fk-stack-grid">
          <dl className="fk-sheet">
            {STACK.map((g, gi) => (
              <div key={g.group}>
                <dt>{g.group}</dt>
                <dd>
                  <ul>
                    {g.items.map((it) => (
                      <li key={it}>
                        <button type="button" className={`fk-tool fk-c${gi % 4}`} aria-pressed={stuck.includes(it)} onClick={() => toggle(it)}>
                          {it}
                        </button>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
          <div className="fk-laptop">
            <div className="fk-lid">
              {stuck.length === 0 && <p>A very clean laptop. Peel something.</p>}
              <div className="fk-lid-area">
                {stuck.map((n) => (
                  <motion.button
                    key={n}
                    type="button"
                    className={`fk-tool fk-c${TOOLS[index(n)].gi % 4}`}
                    style={spot(index(n))}
                    initial={{ scale: 1.8, opacity: 0, x: "-50%", y: "-50%" }}
                    animate={{ scale: 1, opacity: 1, x: "-50%", y: "-50%" }}
                    transition={{ type: "spring", stiffness: 420, damping: 22 }}
                    aria-label={`Put ${n} back on the sheet`}
                    onClick={() => toggle(n)}
                  >
                    {n}
                  </motion.button>
                ))}
              </div>
            </div>
            <div className="fk-base" aria-hidden="true" />
            <div className="fk-laptop-actions">
              <button type="button" className="fk-pill" onClick={() => setStuck(TOOLS.map((t) => t.name))}>
                Stick them all
              </button>
              <button type="button" className="fk-pill" onClick={() => setStuck([])} disabled={!stuck.length}>
                Clear the lid
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Notes() {
  return (
    <section className="section fk-faq" aria-labelledby="faq-title">
      <div className="container">
        <div className="section-head">
          <h2 id="faq-title">Questions clients ask</h2>
        </div>
        <div className="fk-notes">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

type Mark = { id: number; x: number; y: number; r: number };

export function Postcard({ picks, onToggle }: { picks: string[]; onToggle: (t: string) => void }) {
  const toast = useToast();
  const [marks, setMarks] = useState<Mark[]>([]);
  const stamp = (x: number, y: number) => setMarks((m) => [...m.slice(-11), { id: (m.at(-1)?.id ?? 0) + 1, x, y, r: Math.random() * 40 - 20 }]);
  const slap = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as Element).closest("a, button")) return;
    const r = e.currentTarget.getBoundingClientRect();
    stamp(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
  };
  const mail = picks.length ? `mailto:${EMAIL}?subject=${encodeURIComponent("Project enquiry")}&body=${encodeURIComponent(`I need help with:\n- ${picks.join("\n- ")}\n\n`)}` : `mailto:${EMAIL}`;

  return (
    <section className="section fk-contact" id="contact" aria-labelledby="contact-title">
      <div className="container">
        <div className="fk-postcard" onClick={slap}>
          <div className="fk-marks" aria-hidden="true">
            {marks.map((m) => (
              <svg key={m.id} viewBox="0 0 120 120" style={{ left: `${m.x}%`, top: `${m.y}%`, rotate: `${m.r}deg` }}>
                <g fill="none" stroke="#3D5AFE">
                  <circle cx="60" cy="60" r="55" strokeWidth="5" />
                  <circle cx="60" cy="60" r="45" strokeWidth="2" strokeDasharray="5 5" />
                  <path d="M16 46h88M16 76h88" strokeWidth="3" />
                </g>
                <text x="60" y="69" textAnchor="middle" fontSize="24" fontWeight="800" fill="#3D5AFE">
                  HELLO
                </text>
              </svg>
            ))}
          </div>
          <div className="fk-post-main">
            <h2 id="contact-title">Have a project in mind?</h2>
            <p>Send a few lines about what you need and when. I reply within a day with questions or a quote.</p>
            <div className="fk-post-actions">
              <Magnetic className="btn btn-primary" href={mail}>
                Email me
              </Magnetic>
              <button type="button" className="btn btn-ghost" onClick={() => copyEmail(toast)}>
                <Icon name="copy" size={18} />
                Copy email address
              </button>
            </div>
          </div>
          <div className="fk-post-side">
            {picks.length > 0 ? (
              <>
                <h3>Going in your email</h3>
                <ul>
                  {picks.map((p) => (
                    <li key={p}>
                      <button type="button" onClick={() => onToggle(p)} aria-label={`Remove ${p}`}>
                        <span>{p}</span>
                        <span aria-hidden="true">Remove</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p>
                Coupons you tear off in <a href="#services">Services</a> show up here.
              </p>
            )}
            <ul className="fk-social">
              <li>
                <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">
                  LinkedIn<span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </li>
              <li>
                <a href={GITHUB} target="_blank" rel="noopener noreferrer">
                  GitHub<span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </li>
            </ul>
            <div className="fk-stampers">
              <button type="button" className="fk-pill" onClick={() => stamp(8 + Math.random() * 84, 8 + Math.random() * 84)}>
                Stamp it
              </button>
              {marks.length > 0 && (
                <button type="button" className="fk-pill" onClick={() => setMarks([])}>
                  Clear stamps
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
