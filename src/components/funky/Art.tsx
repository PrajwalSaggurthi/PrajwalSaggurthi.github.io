import type { ReactNode } from "react";

/* Hand-drawn flat artwork. One drawing per project, black outline, sticker colours. */
const Y = "#FFE14D", P = "#FF5FA2", M = "#2EE6A6", B = "#3D5AFE", W = "#FFFFFF", K = "#000000";

const T = ({ x, y, s = 16, fill = K, children }: { x: number; y: number; s?: number; fill?: string; children: ReactNode }) => (
  <text x={x} y={y} fontSize={s} fontWeight="800" fill={fill} stroke="none" textAnchor="middle">
    {children}
  </text>
);
const Arrow = ({ d, head }: { d: string; head: string }) => (
  <g fill="none" strokeWidth="5">
    <path d={d} />
    <path d={head} />
  </g>
);

const ART: Record<string, { bg: string; art: ReactNode }> = {
  "Quid-Hire": {
    bg: B,
    art: (
      <>
        <rect x="42" y="28" width="150" height="116" rx="14" fill={W} />
        <circle cx="117" cy="80" r="32" fill={Y} />
        <path d="M72 144c4-42 86-42 90 0" fill={P} />
        <circle cx="106" cy="76" r="4.5" fill={K} />
        <circle cx="128" cy="76" r="4.5" fill={K} />
        <path d="M106 93q11 9 22 0" fill="none" />
        <path d="M56 60V44h16M178 60V44h-16M56 112v16h16M178 112v16h-16" fill="none" />
        <path d="M204 36h78a10 10 0 0 1 10 10v40a10 10 0 0 1-10 10h-46l-22 18 4-18h-14a10 10 0 0 1-10-10V46a10 10 0 0 1 10-10z" fill={M} />
        <T x={243} y={82} s={40}>?</T>
        <circle cx="66" cy="28" r="9" fill={P} />
      </>
    ),
  },
  "API Sunset Tracker and migration scanners": {
    bg: P,
    art: (
      <>
        <path d="M24 122a66 66 0 0 1 132 0z" fill={Y} />
        <path d="M90 34V16M38 62 24 50M142 62l14-12M22 122h-12" fill="none" />
        <path d="M10 122h160M34 138h112M62 154h56" fill="none" />
        <rect x="188" y="34" width="106" height="110" rx="10" fill={W} />
        <path d="M188 64h106" fill="none" />
        <path d="M212 24v20M270 24v20" fill="none" strokeWidth="6" />
        <path d="m214 82 54 46M268 82l-54 46" stroke={K} strokeWidth="11" fill="none" />
        <path d="m214 82 54 46M268 82l-54 46" stroke={M} strokeWidth="4" fill="none" />
      </>
    ),
  },
  "swirl-search: Brave Search provider": {
    bg: M,
    art: (
      <>
        <path d="M96 86c0-9 14-9 14 1 0 17-30 18-30-3 0-31 50-31 50 1 0 46-72 48-72-2 0-62 92-62 92 3" fill="none" strokeWidth="7" />
        <circle cx="220" cy="76" r="44" fill={W} />
        <path d="m252 108 34 36" strokeWidth="18" fill="none" />
        <path d="m252 108 34 36" stroke={Y} strokeWidth="8" fill="none" />
        <path d="M198 66h44M198 80h32M198 94h38" fill="none" />
        <circle cx="160" cy="30" r="14" fill={P} />
        <path d="M160 23v14M153 30h14" fill="none" />
      </>
    ),
  },
  "Agentic AI platform migration": {
    bg: Y,
    art: (
      <>
        <g transform="rotate(-6 74 90)">
          <rect x="30" y="56" width="88" height="76" rx="6" fill={W} strokeDasharray="8 7" />
          <circle cx="56" cy="88" r="7" fill={W} />
          <circle cx="92" cy="88" r="7" fill={W} />
          <path d="M56 112h36M74 56V40" fill="none" />
        </g>
        <Arrow d="M130 90h46" head="m164 76 14 14-14 14" />
        <rect x="194" y="46" width="96" height="92" rx="26" fill={B} />
        <circle cx="222" cy="84" r="12" fill={W} />
        <circle cx="262" cy="84" r="12" fill={W} />
        <circle cx="224" cy="86" r="4" fill={K} />
        <circle cx="264" cy="86" r="4" fill={K} />
        <path d="M220 112q22 14 44 0M242 46V26" fill="none" />
        <circle cx="242" cy="22" r="9" fill={P} />
      </>
    ),
  },
  "Scrape-to-warehouse pipelines": {
    bg: W,
    art: (
      <>
        <rect x="14" y="40" width="92" height="84" rx="10" fill={P} />
        <path d="M14 62h92M26 78h54M26 92h68M26 106h40" fill="none" />
        <circle cx="28" cy="51" r="3.5" fill={K} />
        <circle cx="42" cy="51" r="3.5" fill={K} />
        <path d="M126 56h64l-24 34v30l-16 12V90z" fill={Y} />
        <circle cx="145" cy="30" r="6" fill={M} />
        <circle cx="166" cy="38" r="6" fill={B} />
        <path d="M208 76l46-34 52 34v68h-98z" fill={M} />
        <rect x="232" y="94" width="50" height="50" fill={W} />
        <path d="M232 108h50M232 122h50" fill="none" />
        <path d="M108 80h14M180 116h24" fill="none" strokeDasharray="6 6" />
      </>
    ),
  },
  Receipts: {
    bg: B,
    art: (
      <>
        <path d="M84 14h112v142l-14-10-14 10-14-10-14 10-14-10-14 10-14-10-14 10z" fill={W} />
        {[42, 70, 98].map((y) => (
          <g key={y} fill="none">
            <path d={`m100 ${y} 7 7 12-14`} strokeWidth="5" />
            <path d={`M130 ${y + 2}h48`} />
          </g>
        ))}
        <T x={109} y={136} s={24}>?</T>
        <path d="M130 128h48" strokeDasharray="5 6" fill="none" />
        <g transform="rotate(-32 244 88)" fill="none">
          <rect x="208" y="74" width="46" height="28" rx="14" stroke={K} strokeWidth="13" />
          <rect x="208" y="74" width="46" height="28" rx="14" stroke={Y} strokeWidth="6" />
          <rect x="240" y="74" width="46" height="28" rx="14" stroke={K} strokeWidth="13" />
          <rect x="240" y="74" width="46" height="28" rx="14" stroke={M} strokeWidth="6" />
        </g>
      </>
    ),
  },
  SwapGuard: {
    bg: Y,
    art: (
      <>
        <rect x="52" y="14" width="66" height="142" rx="20" fill={K} />
        <circle cx="85" cy="45" r="17" fill={M} />
        <circle cx="85" cy="85" r="17" fill="#FFB020" />
        <circle cx="85" cy="125" r="17" fill={P} />
        <path d="M206 20l66 22v42c0 38-28 60-66 74-38-14-66-36-66-74V42z" fill={B} />
        <path d="M178 72h52M218 58l16 14-16 14M234 108h-52M194 94l-16 14 16 14" stroke={W} strokeWidth="7" fill="none" />
      </>
    ),
  },
  "AI email router extension": {
    bg: P,
    art: (
      <g transform="translate(14 0) scale(.78)">
        <rect x="24" y="52" width="108" height="72" rx="8" fill={W} />
        <path d="m24 58 54 38 54-38" fill="none" />
        <Arrow d="M144 88h26M170 88c24 0 16-56 44-56M170 88h44M170 88c24 0 16 56 44 56" head="m206 24 10 8-10 8M206 80l10 8-10 8M206 136l10 8-10 8" />
        {[[14, M], [70, Y], [126, B]].map(([y, c]) => (
          <g key={y as number}>
            <rect x="230" y={y as number} width="66" height="36" rx="6" fill={c as string} />
            <path d={`M242 ${(y as number) + 18}h42`} fill="none" />
          </g>
        ))}
      </g>
    ),
  },
  "Medical report PDF to JSON": {
    bg: M,
    art: (
      <>
        <path d="M46 18h70l30 30v106H46z" fill={W} />
        <path d="M116 18v30h30" fill="none" />
        <path d="M78 46h16v14h14v16H94v14H78V76H64V60h14z" fill={P} />
        <path d="M64 108h64M64 124h64M64 140h40" fill="none" />
        <Arrow d="M160 88h28" head="m178 76 12 12-12 12" />
        <rect x="204" y="36" width="96" height="104" rx="12" fill={K} />
        <T x={220} y={66} s={28} fill={Y}>{"{"}</T>
        <T x={284} y={132} s={28} fill={Y}>{"}"}</T>
        <path d="M230 76h22M262 76h22M230 94h14M254 94h30M230 112h28" stroke={W} fill="none" />
      </>
    ),
  },
  "Local agentic PDF summariser": {
    bg: W,
    art: (
      <>
        <rect x="56" y="28" width="208" height="112" rx="10" fill={B} />
        <path d="M34 140h252l-10 16H44z" fill={Y} />
        <rect x="78" y="44" width="56" height="76" rx="4" fill={W} />
        <path d="M88 58h36M88 70h36M88 82h36M88 94h36M88 106h22" fill="none" />
        <path d="m144 70 18 12-18 12z" fill={P} />
        <rect x="172" y="62" width="44" height="40" rx="4" fill={M} />
        <path d="M181 76h26M181 88h18" fill="none" />
        <path d="M232 66v-6a10 10 0 0 1 20 0v6" fill="none" stroke={W} strokeWidth="5" />
        <rect x="226" y="66" width="32" height="28" rx="5" fill={Y} />
      </>
    ),
  },
  "Small-business website demos": {
    bg: Y,
    art: (
      <>
        {[
          { x: 38, c: M, r: -8, icon: <path d="M62 62h14v12h12v14H76v12H62V88H50V74h12z" fill={W} /> },
          { x: 124, c: P, r: 0, icon: <path d="M146 60v18q0 8 8 8v28M154 60v24M162 60v18q0 8-8 8M176 114V60q14 8 10 34h-10" fill="none" /> },
          { x: 210, c: B, r: 8, icon: <path d="M232 68q12-6 23 3 11-9 23-3v40q-12-6-23 3-11-9-23-3zM255 71v40" fill={W} /> },
        ].map((p) => (
          <g key={p.x} transform={`rotate(${p.r} ${p.x + 31} 90)`}>
            <rect x={p.x} y="28" width="72" height="126" rx="14" fill={p.c} />
            <path d={`M${p.x + 24} 40h24M${p.x + 16} 132h40`} fill="none" />
            {p.icon}
          </g>
        ))}
      </>
    ),
  },
  "Long Tail Daily": {
    bg: P,
    art: (
      <>
        <rect x="46" y="16" width="228" height="140" rx="8" fill={W} transform="rotate(-2 160 86)" />
        <path d="M66 40h188M66 50h188" fill="none" />
        <rect x="68" y="66" width="120" height="74" fill={Y} />
        <path d="M76 74c6 40 16 50 36 54s48 5 70 6" fill="none" strokeWidth="5" />
        <path d="M202 70h54M202 86h54M202 102h36M202 118h54M202 134h30" fill="none" />
        <circle cx="76" cy="74" r="7" fill={P} />
      </>
    ),
  },
  "Video translation pipeline": {
    bg: B,
    art: (
      <>
        <rect x="26" y="34" width="168" height="112" rx="12" fill={W} />
        <path d="M26 122h168" fill="none" />
        <path d="m40 128 10 6-10 6z" fill={K} />
        <path d="M62 134h116" fill="none" />
        <circle cx="90" cy="134" r="6" fill={P} />
        <path d="M74 76q36-24 72 0-36 38-72 0z" fill={P} />
        <path d="M74 76q36 10 72 0" fill="none" />
        <path d="M208 22h54a10 10 0 0 1 10 10v30a10 10 0 0 1-10 10h-36l-18 14V32a10 10 0 0 1 0-10z" fill={Y} />
        <T x={240} y={57} s={26}>A</T>
        <path d="M234 92h60v50a10 10 0 0 1-10 10l-14-12h-36a10 10 0 0 1-10-10v-28a10 10 0 0 1 10-10z" fill={M} />
        <T x={260} y={125} s={26}>文</T>
      </>
    ),
  },
};

export function ProjectArt({ title }: { title: string }) {
  const a = ART[title];
  return (
    <svg viewBox="0 0 320 198" preserveAspectRatio="xMidYMid meet" style={{ background: a?.bg ?? Y }} aria-hidden="true" focusable="false">
      <g stroke={K} strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">
        {a?.art}
      </g>
    </svg>
  );
}

const ROLE: Record<string, ReactNode> = {
  de: (
    <>
      <path d="M14 16v32c0 10 36 10 36 0V16" fill={W} />
      <path d="M14 32c0 10 36 10 36 0" fill="none" />
      <ellipse cx="32" cy="16" rx="18" ry="8" fill={M} />
    </>
  ),
  ai: (
    <>
      <rect x="10" y="18" width="44" height="38" rx="12" fill={W} />
      <circle cx="23" cy="36" r="5" fill={K} />
      <circle cx="41" cy="36" r="5" fill={K} />
      <path d="M32 18V8" fill="none" />
      <circle cx="32" cy="8" r="4" fill={P} />
    </>
  ),
  fs: (
    <>
      <path d="m32 34 26 10-26 12L6 44z" fill={B} />
      <path d="m32 22 26 10-26 12L6 32z" fill={P} />
      <path d="m32 8 26 10-26 12L6 18z" fill={W} />
    </>
  ),
  fl: (
    <>
      <path d="M8 12h28l22 22-24 24L8 32z" fill={Y} />
      <circle cx="21" cy="24" r="5" fill={W} />
      <path d="m27 40 6 6 12-14" fill="none" />
    </>
  ),
};

export const RoleArt = ({ id }: { id: string }) => (
  <svg className="fk-role-art" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <g stroke={K} strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">
      {ROLE[id]}
    </g>
  </svg>
);
