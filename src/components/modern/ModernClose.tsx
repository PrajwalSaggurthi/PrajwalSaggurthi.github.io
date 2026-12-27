import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { EMAIL, FAQ, GITHUB, LINKEDIN } from "../../content";
import { useReducedMotion } from "../../hooks";
import { Magnetic, useToast } from "../Effects";
import { copyEmail } from "../Sections";
import { Icon } from "../Icons";

export function ModernFaq() {
  return (
    <section className="mo-sec mo-faq" aria-labelledby="faq-title">
      <div className="container mo-faq-grid">
        <div className="mo-faq-head">
          <h2 id="faq-title">Questions clients ask</h2>
        </div>
        <div>
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>
                <h3>{f.q}</h3>
                <span className="mo-plus" aria-hidden="true" />
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Write the brief in place; the button opens it in the visitor's email app. */
export function ModernContact() {
  const toast = useToast();
  const reduce = useReducedMotion();
  const [note, setNote] = useState("");
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.15"] });
  const y = useTransform(scrollYProgress, [0, 1], [90, 0]);
  const href = `mailto:${EMAIL}${note.trim() ? `?subject=Project%20brief&body=${encodeURIComponent(note.trim())}` : ""}`;

  return (
    <section ref={ref} className="mo-contact" id="contact" aria-labelledby="contact-title">
      <motion.div className="container mo-contact-grid" style={{ y: reduce ? 0 : y }}>
        <div>
          <h2 id="contact-title">Have a project in mind?</h2>
          <p className="mo-contact-body">Send a few lines about what you need and when. I reply within a day with questions or a quote.</p>
          <ul className="mo-social">
            {[
              ["LinkedIn", LINKEDIN],
              ["GitHub", GITHUB],
            ].map(([name, url]) => (
              <li key={name}>
                <a href={url} target="_blank" rel="noopener noreferrer">
                  {name}
                  <Icon name="arrowUpRight" size={15} />
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="mo-compose">
          <label htmlFor="mo-note">What do you need, and when?</label>
          <textarea id="mo-note" name="note" rows={5} value={note} onChange={(e) => setNote(e.target.value)} />
          <Magnetic className="btn btn-primary" href={href}>
            Email me
          </Magnetic>
        </div>
        <p className="mo-address">
          <span>{EMAIL}</span>
          <button type="button" aria-label="Copy email address" onClick={() => copyEmail(toast)}>
            <Icon name="copy" />
            Copy
          </button>
        </p>
      </motion.div>
    </section>
  );
}
