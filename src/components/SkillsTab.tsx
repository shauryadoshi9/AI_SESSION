import { GLOSSARY_ITEMS, SKILL_STAGES, SUMMARY_ITEMS } from "../data/buildData";
import { CopyButton } from "./CopyButton";
import { LOGICAL_H, LOGICAL_W } from "./ParticleTree";

interface SkillsTabProps {
  step: number; // 0 = glossary, 1..4 = stages, 5 = summary
  onSelectStep: (step: number) => void;
}

// Verbatim stage Y centers (bottom-to-top: Plan, Build, Check, Grow) in 676h logical stage
const STAGE_Y = [542, 402, 262, 122];
// Verbatim horizontal connector line offsets from x=654 (`M280 ${y}H${654 - s[i]}`)
const CONNECTOR_OFFSETS = [62, 110, 184, 168];

export function SkillsTab({ step, onSelectStep }: SkillsTabProps) {
  const activeStage = step >= 1 && step <= 4 ? SKILL_STAGES[step - 1] : null;

  return (
    <div className="relative z-10 h-full w-full">
      {/* Exact SVG horizontal connector lines */}
      <svg
        viewBox={`0 0 ${LOGICAL_W} ${LOGICAL_H}`}
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 size-full"
        aria-hidden="true"
      >
        {SKILL_STAGES.map((stage, i) => {
          const y = STAGE_Y[i];
          const xEnd = 654 - CONNECTOR_OFFSETS[i];
          const cur = step === stage.step;
          const done = step > stage.step;

          return (
            <g key={stage.step} data-accent={stage.accent}>
              <path
                d={`M280 ${y}H${xEnd}`}
                className={`fill-none stroke-[2.5] transition-[stroke,opacity] duration-300 ${
                  cur
                    ? "stroke-shape"
                    : done
                    ? "stroke-shape opacity-60"
                    : "stroke-line-strong opacity-50"
                }`}
              />
              <circle
                cx={xEnd}
                cy={y}
                r="4.5"
                className={`transition-colors duration-300 ${
                  cur || done ? "fill-shape" : "fill-line-strong"
                }`}
              />
            </g>
          );
        })}
      </svg>

      {/* Left vertical stack of 4 stage buttons (exact absolute top/height) */}
      <ol className="contents">
        {SKILL_STAGES.map((stage, i) => {
          const y = STAGE_Y[i];
          const cur = step === stage.step;
          const done = step > stage.step;
          const state = cur ? "current" : done ? "done" : "later";

          return (
            <li
              key={stage.step}
              data-accent={stage.accent}
              className="absolute left-0 h-32 -translate-y-1/2"
              style={{ top: `${(y / LOGICAL_H) * 100}%`, width: "17.5rem" }}
            >
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onSelectStep(cur ? 5 : stage.step)}
                className={`flex size-full cursor-pointer items-center gap-4 rounded-card border px-4 text-left transition-colors duration-300 ${
                  cur
                    ? "border-shape bg-shape/12"
                    : done
                    ? "border-shape/45 bg-panel/70"
                    : "border-line bg-panel/70 hover:border-line-strong"
                }`}
              >
                <span
                  data-state={state}
                  className="v3-node size-10 shrink-0 text-lead font-medium"
                  aria-hidden="true"
                >
                  {stage.step}
                </span>
                <span className="leading-snug">
                  <strong className="v3-title block">{stage.title}</strong>
                  <span className="mt-0.5 block text-lead leading-tight text-muted">
                    {stage.shortTools}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {/* Right floating detail card — flex wrapper centers vertically so .v3-from translate doesn't override */}
      <div className="pointer-events-none absolute inset-y-0 right-0 flex w-115 items-center">
        <section
          key={step}
          data-accent={activeStage?.accent ?? "orange"}
          style={{ "--from": "1.5rem 0" } as React.CSSProperties}
          className="v3-from v3-card pointer-events-auto flex w-full flex-col gap-3.5 p-4.5"
        >
          {step === 0 && (
            <dl className="flex flex-col gap-6">
              {GLOSSARY_ITEMS.map((item) => (
                <div key={item.term}>
                  <dt className="v3-title text-lit">{item.term}:</dt>
                  <dd className="mt-1 text-large leading-snug">{item.text}</dd>
                </div>
              ))}
            </dl>
          )}

          {activeStage && (
            <>
              <h3 className="v3-title text-lit">{activeStage.title}</h3>

              <ul className="flex flex-col gap-2 text-lead leading-snug">
                {activeStage.tools.map((tool) => (
                  <li key={tool.name}>
                    <strong>{tool.name}</strong>
                    {tool.badge && (
                      <span className="ml-2 rounded-control border border-shape px-2 text-note font-medium text-lit">
                        {tool.badge}
                      </span>
                    )}
                    : {tool.description}
                  </li>
                ))}
              </ul>

              {/* Exact narrow dark PromptBox matching production */}
              <div className="shrink-0 rounded-card border border-shape/60 bg-night px-4 py-2.5 text-on-night shadow-panel">
                <div className="flex items-center justify-between">
                  <h4 className="v3-label">I type</h4>
                  <CopyButton text={activeStage.prompt} />
                </div>
                <p className="mt-1 font-mono text-note leading-snug">
                  {activeStage.prompt}
                  <span aria-hidden="true" className="v3-cursor" />
                </p>
              </div>

              <p className="text-lead leading-snug">
                <strong className="text-lit">I get:</strong> {activeStage.result}
              </p>
              <p className="text-lead leading-snug">
                <strong className="text-lit">Why:</strong> {activeStage.why}
              </p>
            </>
          )}

          {step >= 5 && (
            <dl className="flex flex-col gap-6">
              {SUMMARY_ITEMS.map((item) => (
                <div key={item.term}>
                  <dt className="v3-title text-lit">{item.term}:</dt>
                  <dd className="mt-1 text-large leading-snug">{item.text}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      </div>
    </div>
  );
}
