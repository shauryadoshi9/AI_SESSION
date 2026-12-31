import { WELCOME_ARCS, WELCOME_SPEAKERS } from "../../data/screensData";

interface WelcomeScreenProps {
  onNavigate: (path: string) => void;
}

const ACCENT_HEX: Record<string, string> = {
  cyan: "var(--v3-cyan-shape)",
  green: "var(--v3-green-shape)",
  violet: "var(--v3-violet-shape)",
  amber: "var(--v3-amber-shape)",
  rose: "var(--v3-rose-shape)",
  orange: "var(--v3-orange-shape)",
};

const PATH_MAP: Record<string, string> = {
  "02": "/ask",
  "03": "/research",
  "04": "/present",
  "05": "/study",
  "06": "/build",
  "07": "/rag",
  "08": "/jobs",
  "09": "/takeaway",
};

function arcPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number) {
  const rad = (d: number) => ((d - 90) * Math.PI) / 180;
  const x1 = cx + r * Math.cos(rad(startDeg));
  const y1 = cy + r * Math.sin(rad(startDeg));
  const x2 = cx + r * Math.cos(rad(endDeg));
  const y2 = cy + r * Math.sin(rad(endDeg));
  return `M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`;
}

export function WelcomeScreen({ onNavigate }: WelcomeScreenProps) {
  const cx = 360;
  const cy = 290;
  const outerR = 175;
  const innerR = 132;

  // Deterministic crisscrossing chord pairs inside the radar wheel
  const chords = Array.from({ length: 34 }, (_, i) => {
    const a1 = (i * 47) % 360;
    const a2 = (i * 113 + 75) % 360;
    const rad = (d: number) => ((d - 90) * Math.PI) / 180;
    const arcIdx = i % WELCOME_ARCS.length;
    return {
      x1: cx + innerR * Math.cos(rad(a1)),
      y1: cy + innerR * Math.sin(rad(a1)),
      x2: cx + innerR * Math.cos(rad(a2)),
      y2: cy + innerR * Math.sin(rad(a2)),
      color: ACCENT_HEX[WELCOME_ARCS[arcIdx].accent],
    };
  });

  // Radiating inner tick marks matching production radar look
  const ticks = Array.from({ length: 96 }, (_, i) => {
    const deg = (i / 96) * 360;
    const rad = ((deg - 90) * Math.PI) / 180;
    const len = 10 + ((Math.sin(i * 1.7) + 1) * 14) + ((i % 4 === 0) ? 10 : 0);
    const arcIdx = Math.floor((deg / 360) * 8) % 8;
    return {
      x1: cx + (outerR - 10) * Math.cos(rad),
      y1: cy + (outerR - 10) * Math.sin(rad),
      x2: cx + (outerR - 10 - len) * Math.cos(rad),
      y2: cy + (outerR - 10 - len) * Math.sin(rad),
      color: ACCENT_HEX[WELCOME_ARCS[arcIdx].accent],
    };
  });

  return (
    <div className="grid h-full grid-cols-[34rem_1fr] items-center gap-8">
      {/* Left column: Hero + Speakers */}
      <div className="flex h-full flex-col justify-between py-2">
        <div className="flex flex-col items-start gap-6">
          <span className="v3-pill v3-label">
            <span aria-hidden="true" className="v3-dot" />
            <span>DDU, 30 December 2026</span>
          </span>

          <h2 className="v3-hero text-ink">
            Learn it.
            <br />
            Build it.
            <br />
            Get the job.
          </h2>

          <p className="text-large leading-snug text-ink/90">
            Effective Utilization of Generative
            <br />
            AI in Real-World Applications
          </p>

          <p className="text-lead leading-snug text-muted">
            Dharmsinh Desai University, 30 December 2026. Hosted by the IBM &amp;
            Red Hat Student Group, DDU.
          </p>
        </div>

        {/* Speakers row */}
        <div className="flex items-center gap-6">
          {WELCOME_SPEAKERS.map((sp) => (
            <div key={sp.name} className="flex items-center gap-4">
              <div
                style={{ backgroundColor: sp.bg }}
                className="flex size-24 shrink-0 items-center justify-center rounded-card border border-shape/70 text-[2rem] font-medium text-white shadow-[0_0_1.25rem_color-mix(in_srgb,var(--v3-cyan-shape)_35%,transparent)]"
              >
                {sp.initials}
              </div>
              <div className="leading-snug">
                <div className="v3-title text-ink">{sp.name}</div>
                <div className="text-note text-muted">{sp.role}</div>
                {sp.org && <div className="text-note text-muted">{sp.org}</div>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right column: Radial Session Radar Wheel + 4 Corner Callout Cards */}
      <div className="relative flex h-full flex-col items-center justify-center">
        <h3 className="v3-title absolute top-2 text-ink">
          What you will take home
        </h3>

        <svg
          viewBox="0 0 720 580"
          className="h-full max-h-[38rem] w-full"
          aria-label="Session roadmap wheel"
        >
          <defs>
            <linearGradient id="radar-sweep" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--v3-cyan-shape)" stopOpacity="0" />
              <stop offset="100%" stopColor="var(--v3-cyan-shape)" stopOpacity="0.28" />
            </linearGradient>
          </defs>

          {/* Subtle ambient concentric rings */}
          <circle cx={cx} cy={cy} r={outerR + 18} fill="none" stroke="var(--v3-line)" strokeWidth="1" opacity="0.55" />
          <circle cx={cx} cy={cy} r={innerR} fill="none" stroke="var(--v3-line)" strokeWidth="1" opacity="0.65" />

          {/* Crisscrossing inner chords */}
          <g opacity="0.34">
            {chords.map((c, idx) => (
              <line
                key={idx}
                x1={c.x1}
                y1={c.y1}
                x2={c.x2}
                y2={c.y2}
                stroke={c.color}
                strokeWidth="1"
              />
            ))}
          </g>

          {/* Radiating inner tick marks */}
          <g opacity="0.52">
            {ticks.map((t, idx) => (
              <line
                key={idx}
                x1={t.x1}
                y1={t.y1}
                x2={t.x2}
                y2={t.y2}
                stroke={t.color}
                strokeWidth="1.6"
              />
            ))}
          </g>

          {/* Subtle rotating cyan sweep beam */}
          <g>
            <path
              d={`M ${cx} ${cy} L ${cx} ${cy - innerR} A ${innerR} ${innerR} 0 0 1 ${cx + innerR * 0.72} ${cy - innerR * 0.69} Z`}
              fill="url(#radar-sweep)"
            >
              <animateTransform
                attributeName="transform"
                type="rotate"
                from={`0 ${cx} ${cy}`}
                to={`360 ${cx} ${cy}`}
                dur="16s"
                repeatCount="indefinite"
              />
            </path>
          </g>

          {/* 8 colored outer arcs + clickable labels */}
          {WELCOME_ARCS.map((arc, i) => {
            const start = i * 45 + 3;
            const end = (i + 1) * 45 - 3;
            const midDeg = (start + end) * 0.5;
            const rad = ((midDeg - 90) * Math.PI) / 180;
            const lx = cx + (outerR + 28) * Math.cos(rad);
            const ly = cy + (outerR + 28) * Math.sin(rad);
            const dx = cx + outerR * Math.cos(rad);
            const dy = cy + outerR * Math.sin(rad);
            const color = ACCENT_HEX[arc.accent];
            const anchor =
              midDeg > 20 && midDeg < 160
                ? "start"
                : midDeg > 200 && midDeg < 340
                ? "end"
                : "middle";

            return (
              <g
                key={arc.num}
                className="cursor-pointer"
                onClick={() => onNavigate(PATH_MAP[arc.num])}
              >
                <path
                  d={arcPath(cx, cy, outerR, start, end)}
                  fill="none"
                  stroke={color}
                  strokeWidth="5.5"
                  strokeLinecap="round"
                />
                {arc.callout && (
                  <circle cx={dx} cy={dy} r="5" fill={color} />
                )}
                <text
                  x={lx}
                  y={ly + 5}
                  textAnchor={anchor}
                  fill="var(--v3-ink)"
                  fontSize="16"
                  fontWeight="500"
                >
                  {arc.num} {arc.label}
                </text>
              </g>
            );
          })}

          {/* 4 Dashed connector lines to corner callout cards */}
          <line x1={cx + 123} y1={cy - 123} x2={560} y2={108} stroke="var(--v3-cyan-shape)" strokeWidth="1.8" strokeDasharray="4 4" />
          <line x1={cx + 123} y1={cy + 123} x2={560} y2={472} stroke="var(--v3-amber-shape)" strokeWidth="1.8" strokeDasharray="4 4" />
          <line x1={cx - 123} y1={cy + 123} x2={160} y2={472} stroke="var(--v3-orange-shape)" strokeWidth="1.8" strokeDasharray="4 4" />
          <line x1={cx - 123} y1={cy - 123} x2={160} y2={108} stroke="var(--v3-rose-shape)" strokeWidth="1.8" strokeDasharray="4 4" />
        </svg>

        {/* 4 Corner Callout Cards */}
        <button
          type="button"
          data-accent="rose"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onNavigate("/jobs")}
          className="v3-card absolute top-2 left-2 w-[15.5rem] cursor-pointer px-4 py-3 text-left transition-transform hover:scale-[1.02]"
        >
          <div className="flex items-center gap-2 text-note font-medium text-lit">
            <span className="size-2 rounded-full bg-shape" />
            Jobs
          </div>
          <div className="mt-0.5 text-lead text-ink">A stronger resume</div>
        </button>

        <button
          type="button"
          data-accent="cyan"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onNavigate("/ask")}
          className="v3-card absolute top-2 right-2 w-[15.5rem] cursor-pointer px-4 py-3 text-left transition-transform hover:scale-[1.02]"
        >
          <div className="flex items-center gap-2 text-note font-medium text-lit">
            <span className="size-2 rounded-full bg-shape" />
            Ask better
          </div>
          <div className="mt-0.5 text-lead text-ink">Prompts that work</div>
        </button>

        <button
          type="button"
          data-accent="orange"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onNavigate("/build")}
          className="v3-card absolute bottom-2 left-2 w-[15.5rem] cursor-pointer px-4 py-3 text-left transition-transform hover:scale-[1.02]"
        >
          <div className="flex items-center gap-2 text-note font-medium text-lit">
            <span className="size-2 rounded-full bg-shape" />
            Build
          </div>
          <div className="mt-0.5 text-lead text-ink">A way to build apps</div>
        </button>

        <button
          type="button"
          data-accent="amber"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onNavigate("/study")}
          className="v3-card absolute right-2 bottom-2 w-[15.5rem] cursor-pointer px-4 py-3 text-left transition-transform hover:scale-[1.02]"
        >
          <div className="flex items-center gap-2 text-note font-medium text-lit">
            <span className="size-2 rounded-full bg-shape" />
            Study
          </div>
          <div className="mt-0.5 text-lead text-ink">A study notebook</div>
        </button>
      </div>
    </div>
  );
}
