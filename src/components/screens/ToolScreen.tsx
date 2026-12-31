import type { ToolScreenData } from "../../data/screensData";
import { CopyButton } from "../CopyButton";

interface ToolScreenProps {
  data: ToolScreenData;
  activeStep: number; // 1..4
  onSelectStep: (n: number) => void;
}

function ElicitMock() {
  return (
    <div className="flex size-full flex-col items-center justify-center bg-[#f9fafb] p-8 text-[#14202b]">
      <div className="w-full max-w-[34rem] rounded-xl border border-[#cbd5e1] bg-white p-5 shadow-md">
        <span className="inline-block rounded-full bg-[#334e5e] px-3 py-0.5 text-[0.75rem] font-medium text-white">
          Research agent
        </span>
        <p className="mt-3 text-[0.95rem] text-[#334155]">
          How does sleep deprivation affect cognitive performance?
        </p>
        <div className="mt-8 flex items-center justify-between text-[0.75rem] text-[#64748b]">
          <span>+</span>
          <span className="rounded-md bg-[#e2e8f0] px-2 py-0.5 font-medium text-[#1e293b]">
            Fastest →
          </span>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-2 text-[0.72rem] text-[#475569]">
        {["Draft report", "Build deck", "Find papers", "Strategy", "Landscapes"].map((t) => (
          <span key={t} className="rounded-md border border-[#e2e8f0] bg-white px-2.5 py-1">
            {t}
          </span>
        ))}
      </div>
      <div className="mt-5 grid w-full max-w-[38rem] grid-cols-3 gap-3 text-[0.72rem]">
        <div className="rounded-lg border border-[#e2e8f0] bg-white p-3">
          <div className="text-[#94a3b8]">Resume</div>
          <div className="mt-1 font-medium text-[#1e293b]">Spaced repetition outcomes</div>
        </div>
        <div className="rounded-lg border border-[#bae6fd] bg-[#f0f9ff] p-3">
          <div className="text-[#0284c7]">Suggested</div>
          <div className="mt-1 font-medium text-[#1e293b]">
            How does spaced repetition affect long-term retention?
          </div>
        </div>
        <div className="rounded-lg border border-[#e2e8f0] bg-white p-3">
          <div className="text-[#94a3b8]">Suggested</div>
          <div className="mt-1 font-medium text-[#1e293b]">
            Compare spaced repetition interventions by study design
          </div>
        </div>
      </div>
    </div>
  );
}

function GammaMock() {
  return (
    <div
      className="relative flex size-full flex-col items-center justify-center p-8 text-white"
      style={{
        background:
          "linear-gradient(160deg, #1b2f26 0%, #2d4c3b 48%, #47683f 100%)",
      }}
    >
      <div className="absolute top-4 left-4 rounded-full bg-white/15 px-3 py-1 text-[0.75rem]">
        ← Back
      </div>
      <div className="w-full max-w-[32rem] rounded-xl border border-white/25 bg-[#6b7280]/55 p-6 shadow-2xl backdrop-blur-md">
        <h4 className="text-center text-[1.15rem] font-semibold">
          Create with Agent
        </h4>
        <p className="mt-1 text-center text-[0.72rem] text-white/85">
          Turn your ideas, notes and files into presentations, docs and social posts.
        </p>
        <div className="mt-4 rounded-lg border-2 border-[#60a5fa] bg-white p-3 text-[#1e293b]">
          <p className="text-[0.8rem] text-[#64748b]">
            Describe it, paste it or drop a file
          </p>
          <div className="mt-4 flex justify-between text-[0.75rem] text-[#64748b]">
            <span>+</span>
            <span className="text-[#2563eb]">➤</span>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap justify-center gap-1.5 text-[0.68rem] text-white/90">
          {[
            "Proposal for [service]",
            "Make an onboarding deck",
            "Summarize a research paper",
          ].map((s) => (
            <span key={s} className="rounded-full bg-white/20 px-2.5 py-0.5">
              + {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function NotebookMock() {
  return (
    <div className="grid size-full grid-cols-[12rem_1fr_13rem] bg-[#f8fafc] text-[#1e293b]">
      <div className="border-r border-[#e2e8f0] bg-white p-3 text-[0.72rem]">
        <div className="font-semibold">Untitled notebook</div>
        <div className="mt-3 text-[#64748b]">Sources</div>
        <div className="mt-2 flex gap-1">
          <span className="rounded-md border border-[#cbd5e1] px-2 py-0.5">+ Add sources</span>
          <span className="rounded-md border border-[#cbd5e1] px-2 py-0.5">+ Note</span>
        </div>
        <div className="mt-6 rounded-lg border border-dashed border-[#cbd5e1] p-3 text-center text-[#64748b]">
          Drop sources here
        </div>
      </div>
      <div className="flex flex-col justify-between p-5 text-[0.78rem]">
        <div>
          <div className="text-[1.15rem] font-medium">Let&apos;s start your notebook...</div>
          <p className="mt-1 text-[#64748b]">
            This is your blank canvas to understand, create, or make progress on something new.
          </p>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {["Learn about a new topic", "Create something new", "Make progress on a project"].map(
              (c) => (
                <div key={c} className="rounded-lg border border-[#e2e8f0] bg-white p-3">
                  {c}
                </div>
              )
            )}
          </div>
        </div>
        <div className="rounded-full border border-[#cbd5e1] bg-white px-4 py-2 text-[#64748b]">
          Ask a question or create something
        </div>
      </div>
      <div className="border-l border-[#e2e8f0] bg-white p-3 text-[0.72rem]">
        <div className="font-medium">Studio</div>
        <div className="mt-3 grid grid-cols-2 gap-1.5">
          {["Audio Overview", "Slide Deck", "Video Overview", "Mind Map", "Reports", "Flashcards", "Quiz", "Infographic"].map(
            (t) => (
              <div key={t} className="rounded-md border border-[#e2e8f0] bg-[#f8fafc] px-2 py-1.5 text-[0.66rem]">
                {t}
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}

function OrbitalDiagram({
  nodes,
  activeStep,
  onSelectStep,
}: {
  nodes: string[];
  activeStep: number;
  onSelectStep: (n: number) => void;
}) {
  const coords = [
    { x: 115, y: 205 },
    { x: 300, y: 95 },
    { x: 485, y: 205 },
    { x: 675, y: 95 },
  ];
  const icons = ["docs", "page", "check", "q"] as const;

  return (
    <svg viewBox="0 0 800 320" className="h-full max-h-[25rem] w-full">
      {/* Connecting sinuous curves */}
      {coords.slice(0, -1).map((c, i) => {
        const next = coords[i + 1];
        const mx = (c.x + next.x) * 0.5;
        return (
          <path
            key={i}
            d={`M ${c.x} ${c.y} C ${mx} ${c.y}, ${mx} ${next.y}, ${next.x} ${next.y}`}
            fill="none"
            stroke="var(--v3-line-strong)"
            strokeWidth="2.5"
          />
        );
      })}

      {/* Nodes */}
      {coords.map((c, i) => {
        const stepNum = i + 1;
        const active = stepNum === activeStep;
        const r = active ? 62 : 42;
        return (
          <g
            key={nodes[i]}
            className="cursor-pointer"
            onClick={() => onSelectStep(stepNum)}
          >
            {active && (
              <>
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={r + 18}
                  fill="none"
                  stroke="var(--v3-lit-shape)"
                  strokeWidth="2"
                  opacity="0.4"
                />
                {Array.from({ length: 28 }, (_, ti) => {
                  const rad = ((ti / 28) * Math.PI * 2);
                  return (
                    <line
                      key={ti}
                      x1={c.x + (r + 4) * Math.cos(rad)}
                      y1={c.y + (r + 4) * Math.sin(rad)}
                      x2={c.x + (r + 12) * Math.cos(rad)}
                      y2={c.y + (r + 12) * Math.sin(rad)}
                      stroke="var(--v3-lit-shape)"
                      strokeWidth="2"
                      opacity="0.65"
                    />
                  );
                })}
              </>
            )}

            <circle
              cx={c.x}
              cy={c.y}
              r={r}
              fill="var(--v3-panel)"
              stroke={active ? "var(--v3-lit-shape)" : "var(--v3-line-strong)"}
              strokeWidth={active ? "3.5" : "2"}
              style={active ? { filter: "drop-shadow(0 0 18px var(--v3-lit-shape))" } : undefined}
            />

            {/* Crisp vector icon inside node */}
            {icons[i] === "docs" && (
              <g transform={`translate(${c.x - 16}, ${c.y - 16})`} stroke="var(--v3-lit)" fill="none" strokeWidth="2.4">
                <rect x="4" y="2" width="18" height="22" rx="2" />
                <rect x="10" y="8" width="18" height="22" rx="2" fill="var(--v3-panel)" />
                <line x1="14" y1="15" x2="24" y2="15" />
                <line x1="14" y1="20" x2="24" y2="20" />
              </g>
            )}
            {icons[i] === "page" && (
              <g transform={`translate(${c.x - 12}, ${c.y - 15})`} stroke="var(--v3-muted)" fill="none" strokeWidth="2.4">
                <rect x="2" y="2" width="20" height="26" rx="2" />
                <line x1="6" y1="9" x2="18" y2="9" />
                <line x1="6" y1="15" x2="18" y2="15" />
                <line x1="6" y1="21" x2="13" y2="21" />
              </g>
            )}
            {icons[i] === "check" && (
              <path
                d={`M ${c.x - 13} ${c.y + 1} l 9 9 18 -20`}
                fill="none"
                stroke="var(--v3-ink)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            {icons[i] === "q" && (
              <text
                x={c.x}
                y={c.y + 13}
                textAnchor="middle"
                fill="var(--v3-muted)"
                fontSize="36"
                fontWeight="500"
              >
                ?
              </text>
            )}

            <text
              x={c.x}
              y={c.y + r + 30}
              textAnchor="middle"
              fill={active ? "var(--v3-ink)" : "var(--v3-muted)"}
              fontSize="20"
              fontWeight={active ? "500" : "400"}
            >
              {nodes[i]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function ToolScreen({ data, activeStep, onSelectStep }: ToolScreenProps) {
  return (
    <div className="grid h-full grid-cols-[27rem_1fr] gap-8">
      {/* Left column: Purpose + 4-step stepper + Free plan + Watch out */}
      <div className="flex h-full flex-col justify-between">
        <div>
          <h2 className="v3-key text-ink">{data.purpose}</h2>

          <ol className="relative mt-6 flex flex-col gap-5">
            {/* Vertical connecting line */}
            <span
              aria-hidden="true"
              className="absolute top-6 bottom-6 left-5 w-[2px] bg-line-strong/60"
            />
            {data.steps.map((st, idx) => {
              const num = idx + 1;
              const isCur = num === activeStep;
              const isDone = num < activeStep;
              return (
                <li key={st.title}>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => onSelectStep(num)}
                    className="relative flex w-full cursor-pointer items-start gap-4 text-left"
                  >
                    <span
                      data-state={isCur ? "current" : isDone ? "done" : "later"}
                      className="v3-node relative z-10 size-10 shrink-0 text-lead font-medium"
                    >
                      {num}
                    </span>
                    <span className="pt-0.5 leading-snug">
                      <strong
                        className={`block text-lead ${
                          isCur ? "text-lit" : "text-ink"
                        }`}
                      >
                        {st.title}
                      </strong>
                      <span className="mt-0.5 block text-note text-muted">
                        {st.detail}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="flex flex-col gap-3">
          <div className="rounded-card border border-line bg-panel/75 p-3.5">
            <div className="flex items-center justify-between text-note">
              <span className="font-medium text-green">Free plan</span>
              <span className="text-muted">{data.checkedDate}</span>
            </div>
            <p className="mt-1 text-note leading-snug text-ink">{data.freePlan}</p>
          </div>

          <div className="rounded-card border border-line bg-panel/75 p-3.5">
            <div className="text-note font-medium text-[var(--v3-orange)]">
              Watch out
            </div>
            <p className="mt-1 text-note leading-snug text-ink">{data.watchOut}</p>
          </div>
        </div>
      </div>

      {/* Right column: Curved flow arc + Demo frame/orbital + PromptBox */}
      <div className="flex h-full min-h-0 flex-col justify-between gap-4">
        {/* Top curved 4-node horizontal flow arc (non-orbital routes) */}
        {data.visualKind !== "orbital" && (
          <div className="relative h-16 w-full px-6">
            <svg
              viewBox="0 0 800 50"
              preserveAspectRatio="none"
              className="absolute inset-x-6 top-1 h-8 w-[calc(100%-3rem)]"
              aria-hidden="true"
            >
              <path
                d="M 80 30 Q 200 2, 320 28 T 560 28 T 720 26"
                fill="none"
                stroke="var(--v3-line-strong)"
                strokeWidth="2"
              />
            </svg>
            <div className="relative flex h-full items-start justify-between">
              {data.flowNodes.map((node, idx) => {
                const active = idx + 1 === activeStep;
                return (
                  <button
                    key={node}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => onSelectStep(idx + 1)}
                    className="flex cursor-pointer flex-col items-center gap-1.5"
                  >
                    <span
                      className={`size-4 rounded-full border-2 transition-colors ${
                        active
                          ? "border-shape bg-shape shadow-[0_0_0.75rem_var(--v3-lit-shape)]"
                          : "border-line-strong bg-panel"
                      }`}
                    />
                    <span
                      className={`text-note font-medium ${
                        active ? "text-lit" : "text-muted"
                      }`}
                    >
                      {node}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Center visual: High-fidelity preview frame OR Orbital diagram */}
        <div className="flex min-h-0 flex-1 items-center justify-center">
          {data.visualKind === "orbital" ? (
            <OrbitalDiagram
              nodes={data.flowNodes}
              activeStep={activeStep}
              onSelectStep={onSelectStep}
            />
          ) : (
            <div className="relative aspect-video h-full max-h-[28rem] overflow-hidden rounded-panel border-2 border-shape/75 shadow-[0_0_2.5rem_color-mix(in_srgb,var(--v3-lit-shape)_25%,transparent)]">
              {data.visualKind === "elicit" && <ElicitMock />}
              {data.visualKind === "gamma" && <GammaMock />}
              {data.visualKind === "notebook" && <NotebookMock />}
              <div className="absolute right-3 bottom-3 flex gap-2">
                <span className="rounded-control bg-black/80 px-3 py-1 text-note font-medium text-white backdrop-blur-sm">
                  Preview
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Try this prompt box */}
        <section className="flex shrink-0 items-center gap-6 rounded-card border border-shape/60 bg-night px-5 py-3 text-on-night shadow-panel">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2.5">
              <h3 className="v3-label">Try this prompt</h3>
              {data.promptBadge && (
                <span className="rounded-control border border-shape/70 px-2 py-0 text-small font-medium text-lit">
                  {data.promptBadge}
                </span>
              )}
            </div>
            <p className="mt-1 font-mono text-lead leading-snug">
              {data.prompt}
              <span aria-hidden="true" className="v3-cursor" />
            </p>
          </div>
          <CopyButton text={data.prompt} />
        </section>
      </div>
    </div>
  );
}
