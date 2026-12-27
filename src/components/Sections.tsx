import { useRef } from "react";
import { motion, useScroll } from "motion/react";
import { useTheme } from "../theme";
import { EMAIL, EXPERIENCE, FAQ, GITHUB, LINKEDIN, MARQUEE, SERVICES, STACK, STEPS } from "../content";
import { useSeenOnce } from "../hooks";
import { Magnetic, useSurfacePointer, useToast } from "./Effects";
import { Icon } from "./Icons";
import { Model } from "./studio/Model";
import { Stack3D } from "./studio/Stack3D";
import { Mailbox3D } from "./studio/Mailbox3D";

export function Services() {
  const { theme } = useTheme();
  const surface = useSurfacePointer();
  return (
    <section className="section services" id="services" aria-labelledby="services-title">
      <div className="container">
        <div className="section-head">
          <h2 id="services-title">What I can build for you</h2>
          <p>Fixed quotes, usually within a day of a clear brief.</p>
        </div>
        <ul className="bento">
          {SERVICES.map((s) => (
            <li key={s.title} className={`tile${s.large ? " tile-lg" : ""}`} {...surface}>
              {theme === "3d" ? (
                <Model name={s.icon} host=".tile" />
              ) : (
                <span className="tile-icon">
                  <Icon name={s.icon} size={22} />
                </span>
              )}
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Process() {
  const { theme } = useTheme();
  const ref = useRef<HTMLOListElement>(null);
  const seen = useSeenOnce(ref, 0.5);
  return (
    <section className="section process" aria-labelledby="process-title">
      <div className="container">
        <div className="section-head">
          <h2 id="process-title">How a project runs</h2>
        </div>
        <ol ref={ref} className={`steps${seen ? " is-in" : ""}`}>
          {STEPS.map((s, i) => (
            <li key={s.title} className="step">
              <span className="step-num" aria-hidden="true">
                {i + 1}
              </span>
              {theme === "3d" && <Model name={s.title} host=".step" />}
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Experience() {
  const { theme } = useTheme();
  const list = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 0.75", "end 0.55"] });
  return (
    <section className="section experience" id="experience" aria-labelledby="exp-title">
      <div className="container">
        <div className="section-head">
          <h2 id="exp-title">Experience</h2>
        </div>
        <div ref={list} className="timeline-wrap">
        {theme === "modern" && <motion.span className="tl-progress" style={{ scaleY: scrollYProgress }} aria-hidden="true" />}
        <ol className="timeline">
          {EXPERIENCE.map((e) => (
            <li key={e.org} className={`tl-item${e.current ? " current" : ""}`}>
              <p className="tl-date">{e.date}</p>
              <div className="tl-body">
                <h3>{e.role}</h3>
                <p className="tl-org">{e.org}</p>
                <p>{e.body}</p>
              </div>
            </li>
          ))}
        </ol>
        </div>
      </div>
    </section>
  );
}

export function Stack() {
  const { theme } = useTheme();
  if (theme === "3d") return <Stack3D />;
  return (
    <section className="section stack" aria-labelledby="stack-title">
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...MARQUEE, ...MARQUEE].map((m, i) => (
            <span key={i}>{m}</span>
          ))}
        </div>
      </div>
      <div className="container">
        <div className="section-head">
          <h2 id="stack-title">Tools I use every week</h2>
        </div>
        <dl className="stack-grid">
          {STACK.map((g) => (
            <div key={g.group}>
              <dt>{g.group}</dt>
              <dd>
                <ul className="chips">
                  {g.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section className="section faq" aria-labelledby="faq-title">
      <div className="container narrow">
        <div className="section-head">
          <h2 id="faq-title">Questions clients ask</h2>
        </div>
        <div className="faq-list">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <div className="faq-a">
                <div>
                  <p>{f.a}</p>
                </div>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export async function copyEmail(toast: (m: string) => void) {
  try {
    await navigator.clipboard.writeText(EMAIL);
    toast("Email address copied");
  } catch {
    toast(`Copy failed. The address is ${EMAIL}`);
  }
}

export function Contact() {
  const toast = useToast();
  const { theme } = useTheme();
  return (
    <section className="section contact" id="contact" aria-labelledby="contact-title">
      <div className="container">
        <h2 id="contact-title" className="contact-title">
          Have a project in mind?
        </h2>
        <p className="contact-body">Send a few lines about what you need and when. I reply within a day with questions or a quote.</p>
        <div className="contact-actions">
          <Magnetic className="btn btn-primary" href={`mailto:${EMAIL}`}>
            Email me
          </Magnetic>
          <button type="button" className="icon-btn" aria-label="Copy email address" onClick={() => copyEmail(toast)}>
            <Icon name="copy" />
          </button>
        </div>
        <ul className="contact-links">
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
        {theme === "3d" && <Mailbox3D />}
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <p>© 2026 Prajwal Saggurthi. Built with React, TypeScript, Tailwind CSS and three.js. Hosted on GitHub Pages.</p>
      </div>
    </footer>
  );
}
