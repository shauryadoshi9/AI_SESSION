import { ASK_EXAMPLES, CONTEXT_HABITS } from "../../data/screensData";
import { CopyButton } from "../CopyButton";

interface AskScreenProps {
  exampleId: "presentation" | "app";
  onChangeExample: (id: "presentation" | "app") => void;
  activePart: number; // 1..5
  onSelectPart: (n: number) => void;
  activeHabit: number; // 0..4 (0 = none)
  onSelectHabit: (n: number) => void;
}

const HALO_ANGLES = [-55, -18, 22, 68];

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
  const activeLabel = ex.parts[Math.max(0, Math.min(4, activePart - 1))].label;

  const cx = 180;
  const cy = 220;
  const ringR = 104;
  const haloR = 148;
  const circumference = 2 * Math.PI * ringR;
  const filledRatio = activePart / 5;

  return (
    <div className="grid h-full grid-cols-[29rem_1fr_25rem] items-center gap-6">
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
                className="mr-2 inline-block border-b border-dashed border-muted/70 pb-0.5"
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
            const isCur = num === activePart;
            const isFilled = num <= activePart;
            return (
              <li key={part.label}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => onSelectPart(num)}
                  className={`flex w-full cursor-pointer items-center gap-3.5 rounded-card border px-4 py-2 text-left transition-colors ${
                    isCur
                      ? "border-shape bg-shape/14 text-ink shadow-panel"
                      : isFilled
                      ? "border-shape/45 bg-panel/75 text-ink"
                      : "border-line bg-panel/60 text-muted hover:border-line-strong hover:text-ink"
                  }`}
                >
                  <span className="shrink-0 font-mono text-note font-medium text-lit">
                    {num}
                  </span>
                  <span className="w-[7.5rem] shrink-0 text-note font-medium">
                    {part.label}
                  </span>
                  <span className="font-mono text-note leading-snug text-ink">
                    {part.text}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Center column: Glowing Radial Prompt Ring + 4 Context Halo Nodes */}
      <div className="flex items-center justify-center">
        <svg viewBox="0 0 360 440" className="h-[29rem] w-[24rem]" aria-hidden="true">
          {/* Outer halo circle */}
          <circle
            cx={cx}
            cy={cy}
            r={haloR}
            fill="none"
            stroke="var(--v3-line)"
            strokeWidth="1.5"
          />

          {/* Radiating inner tick marks */}
          {Array.from({ length: 40 }, (_, i) => {
            const deg = (i / 40) * 360;
            const rad = ((deg - 90) * Math.PI) / 180;
            const active = i / 40 <= filledRatio;
            const len = i % 2 === 0 ? 16 : 9;
            return (
              <line
                key={i}
                x1={cx + (ringR + 12) * Math.cos(rad)}
                y1={cy + (ringR + 12) * Math.sin(rad)}
                x2={cx + (ringR + 12 + len) * Math.cos(rad)}
                y2={cy + (ringR + 12 + len) * Math.sin(rad)}
                stroke={active ? "var(--v3-cyan-shape)" : "var(--v3-line-strong)"}
                strokeWidth="2.5"
                strokeLinecap="round"
                opacity={active ? 0.95 : 0.45}
              />
            );
          })}

          {/* Track ring */}
          <circle
            cx={cx}
            cy={cy}
            r={ringR}
            fill="none"
            stroke="var(--v3-line)"
            strokeWidth="10"
          />

          {/* Active glowing progress arc */}
          <circle
            cx={cx}
            cy={cy}
            r={ringR}
            fill="none"
            stroke="var(--v3-cyan-shape)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - filledRatio)}
            transform={`rotate(-90 ${cx} ${cy})`}
            style={{
              filter: "drop-shadow(0 0 10px var(--v3-cyan-shape))",
              transition: "stroke-dashoffset 0.35s cubic-bezier(0.2, 0.8, 0.2, 1)",
            }}
          />

          {/* Center label */}
          <text
            x={cx}
            y={cy + 8}
            textAnchor="middle"
            fill="var(--v3-ink)"
            fontSize="30"
            fontWeight="500"
          >
            {activeLabel}
          </text>

          {/* Outer halo numbered badges 1..4 */}
          {CONTEXT_HABITS.map((h, i) => {
            const rad = (HALO_ANGLES[i] * Math.PI) / 180;
            const hx = cx + haloR * Math.cos(rad);
            const hy = cy + haloR * Math.sin(rad);
            const isLit = activeHabit === h.num;
            return (
              <g
                key={h.num}
                className="cursor-pointer"
                onClick={() => onSelectHabit(isLit ? 0 : h.num)}
              >
                <circle
                  cx={hx}
                  cy={hy}
                  r="18"
                  fill={isLit ? "var(--v3-cyan-shape)" : "var(--v3-panel)"}
                  stroke={isLit ? "var(--v3-cyan-shape)" : "var(--v3-line-strong)"}
                  strokeWidth="2"
                />
                <text
                  x={hx}
                  y={hy + 6}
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
                  className={`flex w-full cursor-pointer items-center gap-4 rounded-card border p-5 text-left transition-colors ${
                    isCur
                      ? "border-shape bg-shape/12 shadow-panel"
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
