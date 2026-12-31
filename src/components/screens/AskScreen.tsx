import { ASK_EXAMPLES, CONTEXT_HABITS } from "../../data/screensData";
import { CopyButton } from "../CopyButton";

interface AskScreenProps {
  exampleId: "presentation" | "app";
  onChangeExample: (id: "presentation" | "app") => void;
  activePart: number; // 0..5
  onSelectPart: (n: number) => void;
  activeHabit: number; // 0..4 (0 = none)
  onSelectHabit: (n: number) => void;
}

// Halo nodes positioned cleanly along the right outer arc (clockwise from 12 o'clock)
const HALO_DEGS = [26, 66, 114, 158];
// Target left-edge centers of the 4 Context habit cards (in SVG 540x460 coords)
const CARD_TARGETS = [
  { x: 525, y: 82 },
  { x: 525, y: 186 },
  { x: 525, y: 290 },
  { x: 525, y: 394 },
];

function polarPt(cx: number, cy: number, r: number, degFromTop: number) {
  const rad = ((degFromTop - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcSeg(cx: number, cy: number, r: number, startDeg: number, endDeg: number) {
  const p1 = polarPt(cx, cy, r, startDeg);
  const p2 = polarPt(cx, cy, r, endDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${p1.x} ${p1.y} A ${r} ${r} 0 ${large} 1 ${p2.x} ${p2.y}`;
}

export function AskScreen({
  exampleId,
  onChangeExample,
  activePart,
  onSelectPart,
  activeHabit,
  onSelectHabit,
}: AskScreenProps) {
  const ex = ASK_EXAMPLES.find((e) => e.id === exampleId) ?? ASK_EXAMPLES[0];
  const strongPrompt = ex.parts.map((p) => p.text).join(" ");

  // When a Context habit is active, production keeps all 5 inner segments lit and center text as "Prompt"
  const litParts = activeHabit > 0 ? 5 : activePart;
  const centerLabel =
    activeHabit > 0 || activePart === 0
      ? "Prompt"
      : ex.parts[Math.max(0, Math.min(4, activePart - 1))].label;

  const cx = 225;
  const cy = 232;
  const innerR = 104;
  const tickInnerR = 114;
  const outerR = 154;

  // Staggered vertical underline offsets to mimic weak handwritten/uneven prompt
  const staggerOffsets = [2, 5, 1, 6, 3, 4];

  return (
    <div className="relative grid h-full grid-cols-[29rem_1fr_25rem] items-center gap-0">
      {/* Left column: Prompt builder */}
      <section className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-2">
          <h2 className="v3-title">Prompt: how you ask</h2>
          <div className="flex items-center gap-1.5">
            <kbd className="mr-1 font-sans text-note font-medium text-lit">E</kbd>
            {ASK_EXAMPLES.map((item) => {
              const active = item.id === exampleId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    onChangeExample(item.id);
                    onSelectPart(1);
                    onSelectHabit(0);
                  }}
                  className={`cursor-pointer rounded-control border px-3 py-1 text-note transition-colors ${
                    active
                      ? "border-shape bg-shape/15 font-medium text-ink"
                      : "border-line-strong text-muted hover:text-ink"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4">
          <div className="text-note font-medium text-[var(--v3-orange)]">
            Weak prompt
          </div>
          <p className="mt-1 font-mono text-lead text-ink/90">
            {ex.weak.split(" ").map((word, idx) => (
              <span
                key={idx}
                style={{ paddingBottom: `${staggerOffsets[idx % staggerOffsets.length]}px` }}
                className="mr-2.5 inline-block border-b-[1.5px] border-dashed border-muted/75"
              >
                {word}
              </span>
            ))}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <h3 className="v3-title text-lit">Strong prompt</h3>
          <CopyButton text={strongPrompt} />
        </div>

        <ol className="mt-2.5 flex flex-1 flex-col gap-2 pb-2">
          {ex.parts.map((part, idx) => {
            const num = idx + 1;
            const isCur = activeHabit === 0 && num === activePart;
            const isFilled = activeHabit > 0 || num <= activePart;
            return (
              <li key={part.label}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    onSelectHabit(0);
                    onSelectPart(num);
                  }}
                  className={`flex w-full cursor-pointer items-center gap-3.5 rounded-card border px-4 py-2 text-left transition-all duration-300 ${
                    isCur
                      ? "border-shape bg-shape/14 text-ink shadow-[0_0_1.25rem_color-mix(in_srgb,var(--v3-cyan-shape)_20%,transparent)]"
                      : isFilled
                      ? "border-shape/40 bg-panel/75 text-ink"
                      : "border-line bg-panel/60 text-muted hover:border-line-strong hover:text-ink"
                  }`}
                >
                  <span className="shrink-0 font-mono text-note font-medium text-lit">
                    {num}
                  </span>
                  <span className="w-[7.25rem] shrink-0 text-note font-medium">
                    {part.label}
                  </span>
                  <span
                    className={`font-mono text-note leading-snug transition-opacity ${
                      isFilled ? "text-ink opacity-100" : "text-muted opacity-70"
                    }`}
                  >
                    {part.text}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Center column: 5-segment glowing radial Prompt ring + dashed Context connectors */}
      <div className="relative flex h-full items-center justify-center overflow-visible">
        <svg
          viewBox="0 0 525 460"
          className="h-[29.5rem] w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <filter id="cyan-glow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Thin outer circle */}
          <circle
            cx={cx}
            cy={cy}
            r={outerR}
            fill="none"
            stroke="var(--v3-line-strong)"
            strokeWidth="1.4"
            opacity="0.7"
          />

          {/* Glowing outer arc clockwise from 12 o'clock to active Context habit */}
          {activeHabit > 0 && (
            <path
              d={arcSeg(cx, cy, outerR, 0, HALO_DEGS[activeHabit - 1])}
              fill="none"
              stroke="var(--v3-cyan-shape)"
              strokeWidth="2.8"
              strokeLinecap="round"
              filter="url(#cyan-glow)"
            />
          )}

          {/* Traveling glowing cyan orbital dot along outer ring */}
          <g>
            <animateTransform
              attributeName="transform"
              type="rotate"
              from={`0 ${cx} ${cy}`}
              to={`360 ${cx} ${cy}`}
              dur="14s"
              repeatCount="indefinite"
            />
            <circle
              cx={cx}
              cy={cy - outerR}
              r="4.2"
              fill="var(--v3-cyan-shape)"
              filter="url(#cyan-glow)"
            />
          </g>

          {/* Dashed diagonal connector line from active outer halo node straight to Context card */}
          {activeHabit > 0 && (() => {
            const p = polarPt(cx, cy, outerR, HALO_DEGS[activeHabit - 1]);
            const tgt = CARD_TARGETS[activeHabit - 1];
            return (
              <line
                x1={p.x}
                y1={p.y}
                x2={tgt.x}
                y2={tgt.y}
                stroke="var(--v3-cyan-shape)"
                strokeWidth="2"
                strokeDasharray="4 5"
                className="v3-flow-dash"
                filter="url(#cyan-glow)"
              />
            );
          })()}

          {/* Subtle dark filled inner disc */}
          <circle
            cx={cx}
            cy={cy}
            r={innerR - 4}
            fill="var(--v3-panel)"
            opacity="0.55"
          />

          {/* Radiating tick marks grouped by 5 prompt segments */}
          {Array.from({ length: 45 }, (_, i) => {
            const segIdx = Math.floor(i / 9); // 0..4
            const deg = (i / 45) * 360 + 4;
            const p1 = polarPt(cx, cy, tickInnerR, deg);
            const len = i % 3 === 0 ? 15 : 8;
            const p2 = polarPt(cx, cy, tickInnerR + len, deg);
            const lit = segIdx < litParts;
            return (
              <line
                key={i}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={lit ? "var(--v3-cyan-shape)" : "var(--v3-line-strong)"}
                strokeWidth={lit ? "2.4" : "1.8"}
                strokeLinecap="round"
                opacity={lit ? 0.95 : 0.42}
                filter={lit ? "url(#cyan-glow)" : undefined}
              />
            );
          })}

          {/* 5 rounded-cap arc segments around the center */}
          {Array.from({ length: 5 }, (_, seg) => {
            const start = seg * 72 + 4;
            const end = (seg + 1) * 72 - 4;
            const lit = seg < litParts;
            return (
              <path
                key={seg}
                d={arcSeg(cx, cy, innerR, start, end)}
                fill="none"
                stroke={lit ? "var(--v3-cyan-shape)" : "var(--v3-line-strong)"}
                strokeWidth={lit ? "10" : "5"}
                strokeLinecap="round"
                opacity={lit ? 1 : 0.5}
                filter={lit ? "url(#cyan-glow)" : undefined}
                style={{ transition: "all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)" }}
              />
            );
          })}

          {/* Center label */}
          <text
            x={cx}
            y={cy + 10}
            textAnchor="middle"
            fill="var(--v3-ink)"
            fontSize={centerLabel.length > 9 ? "26" : "34"}
            fontWeight="500"
          >
            {centerLabel}
          </text>

          {/* Outer halo numbered badges 1..4 */}
          {CONTEXT_HABITS.map((h, i) => {
            const pos = polarPt(cx, cy, outerR, HALO_DEGS[i]);
            const isLit = activeHabit === h.num;
            return (
              <g
                key={h.num}
                className="cursor-pointer"
                onClick={() => onSelectHabit(isLit ? 0 : h.num)}
              >
                {isLit && (
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r="23"
                    fill="var(--v3-cyan-shape)"
                    opacity="0.24"
                    filter="url(#cyan-glow)"
                  />
                )}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={isLit ? "18" : "16"}
                  fill={isLit ? "var(--v3-cyan-shape)" : "var(--v3-panel)"}
                  stroke={isLit ? "var(--v3-cyan-shape)" : "var(--v3-line-strong)"}
                  strokeWidth="2"
                  filter={isLit ? "url(#cyan-glow)" : undefined}
                />
                <text
                  x={pos.x}
                  y={pos.y + 5.5}
                  textAnchor="middle"
                  fill={isLit ? "var(--v3-on-accent)" : "var(--v3-ink)"}
                  fontSize="16"
                  fontWeight="500"
                >
                  {h.num}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Right column: Context habits */}
      <section className="flex h-full flex-col">
        <h2 className="v3-title">Context: what the AI can see</h2>

        <ol className="mt-5 flex flex-1 flex-col gap-3">
          {CONTEXT_HABITS.map((habit) => {
            const isCur = activeHabit === habit.num;
            return (
              <li key={habit.num}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => onSelectHabit(isCur ? 0 : habit.num)}
                  className={`flex w-full cursor-pointer items-center gap-4 rounded-card border p-5 text-left transition-all duration-300 ${
                    isCur
                      ? "border-shape bg-shape/14 shadow-[0_0_1.5rem_color-mix(in_srgb,var(--v3-cyan-shape)_22%,transparent)]"
                      : "border-line bg-panel/70 hover:border-line-strong"
                  }`}
                >
                  <span
                    data-state={isCur ? "current" : "later"}
                    className="v3-node size-10 shrink-0 text-lead font-medium"
                  >
                    {habit.num}
                  </span>
                  <div className="leading-snug">
                    <strong className="block text-lead text-ink">
                      {habit.title}
                    </strong>
                    <span className="mt-0.5 block text-note text-muted">
                      {habit.detail}
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
