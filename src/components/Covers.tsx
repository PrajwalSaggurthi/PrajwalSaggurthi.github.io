import { memo, useId, useMemo } from "react";
import type { ThemeId } from "../content";

/* Deterministic generative covers, seeded by the project title. One drawing per theme. */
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

const f1 = (n: number) => n.toFixed(1);

/* Modern: topographic contour lines on a dark ink tile. */
const ContourCover = memo(function ContourCover({ title, w }: { title: string; w: number }) {
  const id = useId().replace(/:/g, "");
  const { rings, peak } = useMemo(() => {
    const rnd = seeded(title);
    const k = w / 400;
    const main = { x: (110 + rnd() * 180) * k, y: 55 + rnd() * 50, s: 1, n: 9 };
    const side = { x: (rnd() < 0.5 ? 20 + rnd() * 60 : 320 + rnd() * 60) * k, y: rnd() * 160, s: 0.75, n: 6 };
    const rings: { d: string; o: number }[] = [];
    for (const c of [main, side]) {
      const harm = [2, 3, 5].map((n) => ({ n, a: 0.04 + rnd() * 0.1, ph: rnd() * Math.PI * 2 }));
      for (let k = 1; k <= c.n; k++) {
        const R = (k * 15 + 4) * c.s;
        let d = "";
        for (let j = 0; j <= 80; j++) {
          const t = (j / 80) * Math.PI * 2;
          const r = R * (1 + harm.reduce((s, h) => s + h.a * Math.sin(h.n * t + h.ph + k * 0.3), 0));
          d += `${j ? "L" : "M"}${f1(c.x + Math.cos(t) * r * 1.4)},${f1(c.y + Math.sin(t) * r)}`;
        }
        rings.push({ d: `${d}Z`, o: 0.95 - (k / c.n) * 0.65 });
      }
    }
    return { rings, peak: main };
  }, [title, w]);

  return (
    <svg className="cover cover-contour" viewBox={`0 0 ${w} 160`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`g${id}`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#7C8CFF" />
          <stop offset="1" stopColor="#21D4C2" />
        </linearGradient>
        <pattern id={`p${id}`} width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".8" fill="#fff" fillOpacity=".09" />
        </pattern>
      </defs>
      <rect width={w} height="160" fill={`url(#p${id})`} />
      <g className="contour-lines" fill="none" stroke={`url(#g${id})`} strokeWidth="1.1">
        {rings.map((r, i) => (
          <path key={i} d={r.d} strokeOpacity={r.o} />
        ))}
      </g>
      <g className="contour-peak">
        <circle cx={peak.x} cy={peak.y} r="10" fill="none" stroke="#fff" strokeOpacity=".35" />
        <circle cx={peak.x} cy={peak.y} r="3.2" fill="#fff" />
      </g>
    </svg>
  );
});

/* Classic: a printed figure with ruled axes and plotted points. */
const FigureCover = memo(function FigureCover({ title, index, w }: { title: string; index: number; w: number }) {
  const { pts, mean } = useMemo(() => {
    const rnd = seeded(title);
    const n = w > 400 ? 15 : 9;
    let y = 60 + rnd() * 40;
    const pts = Array.from({ length: n }, (_, i) => {
      y = Math.max(34, Math.min(112, y + (rnd() - 0.45) * 38));
      return { x: 62 + (i / (n - 1)) * (w - 100), y };
    });
    return { pts, mean: pts.reduce((s, p) => s + p.y, 0) / n };
  }, [title, w]);
  const line = pts.map((p, i) => `${i ? "L" : "M"}${f1(p.x)},${f1(p.y)}`).join("");

  return (
    <svg className="cover cover-figure" viewBox={`0 0 ${w} 160`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g stroke="currentColor" fill="none">
        <path d={`M44,22 V128 H${w - 20}`} strokeWidth="1" />
        {Array.from({ length: Math.floor((w - 64) / 10) + 1 }, (_, i) => {
          const x = 44 + i * 10;
          return <line key={i} x1={x} y1="128" x2={x} y2={i % 5 === 0 ? 135 : 131} strokeWidth=".8" />;
        })}
        {Array.from({ length: 6 }, (_, i) => (
          <line key={`y${i}`} x1="38" y1={128 - i * 20} x2="44" y2={128 - i * 20} strokeWidth=".8" />
        ))}
        <line x1="44" x2={w - 20} y1={mean} y2={mean} strokeWidth=".8" strokeDasharray="2 4" strokeOpacity=".7" />
      </g>
      <path className="figure-line" d={line} pathLength={1} fill="none" stroke="var(--accent)" strokeWidth="1.4" />
      <g fill="var(--surface)" stroke="var(--accent)" strokeWidth="1.2">
        {pts.map((p, i) => (
          <rect key={i} x={p.x - 3} y={p.y - 3} width="6" height="6" />
        ))}
      </g>
      <text x="56" y="34" className="figure-caption">
        Fig. {index}
      </text>
    </svg>
  );
});

/* Funky: a sheet of stickers. */
const STICKER_FILLS = ["#FF5FA2", "#3D5AFE", "#2EE6A6", "#FFE14D", "#FFFFFF"];
type Shape = "circle" | "square" | "star" | "tri" | "pill" | "squiggle";
const SHAPES: Shape[] = ["circle", "square", "star", "tri", "pill", "squiggle"];

function starPath(r: number, spikes = 5) {
  let d = "";
  for (let i = 0; i < spikes * 2; i++) {
    const rr = i % 2 ? r * 0.48 : r;
    const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
    d += `${i ? "L" : "M"}${f1(Math.cos(a) * rr)},${f1(Math.sin(a) * rr)}`;
  }
  return `${d}Z`;
}

function ShapeEl({ shape, s, fill }: { shape: Shape; s: number; fill: string }) {
  switch (shape) {
    case "circle":
      return <circle r={s} fill={fill} />;
    case "square":
      return <rect x={-s} y={-s} width={s * 2} height={s * 2} rx={s * 0.3} fill={fill} />;
    case "star":
      return <path d={starPath(s * 1.25)} fill={fill} strokeLinejoin="round" />;
    case "tri":
      return <path d={`M0,${-s * 1.1}L${s * 1.1},${s * 0.8}L${-s * 1.1},${s * 0.8}Z`} fill={fill} strokeLinejoin="round" />;
    case "pill":
      return <rect x={-s * 1.5} y={-s * 0.6} width={s * 3} height={s * 1.2} rx={s * 0.6} fill={fill} />;
    case "squiggle":
      return null;
  }
}

const StickerCover = memo(function StickerCover({ title, w }: { title: string; w: number }) {
  const items = useMemo(() => {
    const rnd = seeded(title);
    const start = Math.floor(rnd() * SHAPES.length);
    const colorStart = Math.floor(rnd() * STICKER_FILLS.length);
    const n = Math.round(w / 80);
    return Array.from({ length: n }, (_, i) => ({
      shape: SHAPES[(start + i * 2) % SHAPES.length],
      x: 44 + i * ((w - 88) / (n - 1)) + (rnd() - 0.5) * 24,
      y: 52 + rnd() * 56,
      s: 20 + rnd() * 12,
      rot: (rnd() - 0.5) * 50,
      fill: STICKER_FILLS[(colorStart + i) % STICKER_FILLS.length],
    }));
  }, [title, w]);

  return (
    <svg className="cover cover-stickers" viewBox={`0 0 ${w} 160`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {items.map((it, i) => {
        const squiggle = `M${-it.s * 1.6},0 q${it.s * 0.4},${-it.s} ${it.s * 0.8},0 t${it.s * 0.8},0 t${it.s * 0.8},0 t${it.s * 0.8},0`;
        return (
          <g key={i} transform={`translate(${f1(it.x)},${f1(it.y)}) rotate(${f1(it.rot)})`}>
            <g className="sticker" style={{ animationDelay: `${i * -0.7}s` }}>
              {it.shape === "squiggle" ? (
                <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                  <path d={squiggle} stroke="#000" strokeWidth="16" transform="translate(4,4)" />
                  <path d={squiggle} stroke="#000" strokeWidth="16" />
                  <path d={squiggle} stroke={it.fill === "#FFFFFF" ? "#FF5FA2" : it.fill} strokeWidth="9" />
                </g>
              ) : (
                <>
                  <g transform="translate(4,4)">
                    <ShapeEl shape={it.shape} s={it.s} fill="#000" />
                  </g>
                  <g stroke="#000" strokeWidth="3">
                    <ShapeEl shape={it.shape} s={it.s} fill={it.fill} />
                  </g>
                </>
              )}
            </g>
          </g>
        );
      })}
    </svg>
  );
});

export function Cover({ title, index, theme, wide }: { title: string; index: number; theme: ThemeId; wide: boolean }) {
  const w = wide ? 800 : 400;
  if (theme === "classic") return <FigureCover title={title} index={index} w={w} />;
  if (theme === "funky") return <StickerCover title={title} w={w} />;
  return <ContourCover title={title} w={w} />;
}
