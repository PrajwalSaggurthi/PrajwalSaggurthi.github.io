import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { BIO, STAGES } from "../../content";
import { useReducedMotion } from "../../hooks";
import { Rotator } from "../Hero";
import { Magnetic } from "../Effects";
import { Icon } from "../Icons";

/* Positions are fractions of the free space on the mat, so they survive a resize. */
type Pos = { x: number; y: number; r: number };
const TIDY: Pos[] = [
  { x: 0.03, y: 0.02, r: -3 },
  { x: 0.95, y: 0.08, r: 2.5 },
  { x: 0.99, y: 0.47, r: -2 },
  { x: 0.05, y: 0.51, r: 3 },
  { x: 0.01, y: 0.94, r: -2.5 },
  { x: 0.96, y: 0.99, r: 2 },
];
const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));

function Board() {
  const reduce = useReducedMotion();
  const mat = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 520, h: 500 });
  const [pos, setPos] = useState<Pos[]>(TIDY);
  const [order, setOrder] = useState([0, 1, 2, 3, 4, 5]);
  const [held, setHeld] = useState<number | null>(null);
  const [drag, setDrag] = useState<{ i: number; tilt: number } | null>(null);
  const [said, setSaid] = useState("");
  const start = useRef({ px: 0, py: 0, x: 0, y: 0, last: 0, moved: false, id: -1 });
  const raf = useRef(0);

  useEffect(() => {
    const el = mat.current!;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf.current);
    };
  }, []);

  const sw = Math.round(Math.min(188, size.w * 0.47));
  const sh = 116;
  const free = { x: Math.max(1, size.w - sw), y: Math.max(1, size.h - sh) };
  const at = (p: Pos) => ({ left: p.x * free.x, top: p.y * free.y });
  const raise = (i: number) => setOrder((o) => [...o.filter((k) => k !== i), i]);
  const place = (i: number, x: number, y: number) => setPos((all) => all.map((p, k) => (k === i ? { ...p, x: clamp(x), y: clamp(y) } : p)));

  const glide = (target: Pos[]) => {
    cancelAnimationFrame(raf.current);
    setHeld(null);
    if (reduce) return setPos(target);
    const from = pos;
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = clamp((now - t0) / 520);
      const e = 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
      setPos(from.map((f, i) => ({ x: f.x + (target[i].x - f.x) * e, y: f.y + (target[i].y - f.y) * e, r: f.r + (target[i].r - f.r) * e })));
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  const scatter = () => {
    /* Deal the slots out again with some slop, so stickers move around without burying each other. */
    const slots = TIDY.map((p) => ({ p, k: Math.random() })).sort((a, b) => a.k - b.k);
    glide(slots.map(({ p }) => ({ x: clamp(p.x + Math.random() * 0.3 - 0.15), y: clamp(p.y + Math.random() * 0.1 - 0.05), r: Math.random() * 30 - 15 })));
    setSaid("Stickers scattered");
  };
  const tidy = () => {
    glide(TIDY);
    setSaid("Stickers back in pipeline order");
  };

  const down = (i: number) => (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    cancelAnimationFrame(raf.current);
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { px: e.clientX, py: e.clientY, x: pos[i].x, y: pos[i].y, last: e.clientX, moved: false, id: e.pointerId };
    raise(i);
  };
  const move = (i: number) => (e: PointerEvent<HTMLButtonElement>) => {
    const s = start.current;
    if (s.id !== e.pointerId) return;
    const dx = e.clientX - s.px;
    const dy = e.clientY - s.py;
    if (!s.moved && Math.hypot(dx, dy) < 6) return;
    s.moved = true;
    const tilt = reduce ? 0 : clamp((e.clientX - s.last) * 1.4, -16, 16);
    s.last = e.clientX;
    setHeld(null);
    setDrag({ i, tilt });
    place(i, s.x + dx / free.x, s.y + dy / free.y);
  };
  const up = () => {
    start.current.id = -1;
    setDrag(null);
  };

  const click = (i: number) => (e: MouseEvent) => {
    e.stopPropagation();
    if (start.current.moved) {
      start.current.moved = false;
      if (e.detail !== 0) return;
    }
    raise(i);
    setHeld((h) => (h === i ? null : i));
    setSaid(held === i ? `${STAGES[i].name} stuck down` : `${STAGES[i].name} picked up. Click the mat or use arrow keys to move it.`);
  };
  const drop = (e: MouseEvent<HTMLDivElement>) => {
    if (held === null) return;
    const r = e.currentTarget.getBoundingClientRect();
    const target = pos.map((p, k) => (k === held ? { ...p, x: clamp((e.clientX - r.left - sw / 2) / free.x), y: clamp((e.clientY - r.top - sh / 2) / free.y) } : p));
    setSaid(`${STAGES[held].name} stuck down`);
    glide(target);
  };
  const keys = (i: number) => (e: KeyboardEvent) => {
    const step = e.shiftKey ? 0.15 : 0.05;
    const d: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (e.key === "Escape") setHeld(null);
    if (!d[e.key]) return;
    e.preventDefault();
    raise(i);
    place(i, pos[i].x + d[e.key][0], pos[i].y + d[e.key][1]);
  };

  /* The pipeline wire stays plugged into every sticker, in order, wherever they end up. */
  const centres = pos.map((p) => ({ x: at(p).left + sw / 2, y: at(p).top + sh / 2 }));
  const wire = centres.reduce((d, c, i) => {
    if (!i) return `M${c.x} ${c.y}`;
    const a = centres[i - 1];
    const sag = 36;
    return `${d} C${a.x} ${a.y + sag} ${c.x} ${c.y + sag} ${c.x} ${c.y}`;
  }, "");

  return (
    <div className="fk-board">
      <div className="fk-board-bar">
        <p id="fk-board-title">Every project, end to end</p>
        <div>
          <button type="button" className="fk-pill" onClick={scatter}>
            Scatter
          </button>
          <button type="button" className="fk-pill fk-pill-dark" onClick={tidy}>
            Tidy up
          </button>
        </div>
      </div>
      <div ref={mat} className={`fk-mat${held !== null ? " is-placing" : ""}`} onClick={drop}>
        <svg className="fk-wire" width={size.w} height={size.h} aria-hidden="true">
          <path d={wire} />
        </svg>
        <ol aria-labelledby="fk-board-title">
          {STAGES.map((s, i) => {
            const lifted = held === i || drag?.i === i;
            return (
              <li key={s.name} style={{ ...at(pos[i]), width: sw, height: sh, zIndex: order.indexOf(i) + 1 }}>
                <button
                  type="button"
                  className={`fk-stk fk-stk-${i}${lifted ? " is-up" : ""}`}
                  style={{ transform: `rotate(${pos[i].r + (drag?.i === i ? drag.tilt : 0)}deg) scale(${lifted ? 1.07 : 1})` }}
                  aria-pressed={held === i}
                  aria-describedby="fk-board-help"
                  onPointerDown={down(i)}
                  onPointerMove={move(i)}
                  onPointerUp={up}
                  onPointerCancel={up}
                  onClick={click(i)}
                  onKeyDown={keys(i)}
                >
                  <span className="fk-stk-face">
                    <span className="fk-stk-head">
                      <Icon name={s.icon} size={20} />
                      <b>{s.name}</b>
                    </span>
                    <span className="fk-stk-tools">{s.tip}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
      <p className="fk-hint" id="fk-board-help">
        Drag a sticker, or select it and use the arrow keys.
      </p>
      <p className="visually-hidden" role="status">
        {said}
      </p>
    </div>
  );
}

export function FunkyHero() {
  return (
    <section className="fk-hero" id="top" aria-labelledby="hero-title">
      <div className="container fk-hero-grid">
        <div>
          <h1 id="hero-title" className="hero-title">
            I build the whole pipeline, from raw data to the screen people use.
          </h1>
          <Rotator />
          <p className="hero-lede">{BIO}</p>
          <div className="hero-actions">
            <Magnetic className="btn btn-primary" href="#contact">
              Start a project
            </Magnetic>
            <a className="btn btn-ghost" href="#work">
              See the work
            </a>
          </div>
          <p className="fk-open">Open to remote projects.</p>
        </div>
        <Board />
      </div>
    </section>
  );
}
