import { PLAIN_PROMPT, PLAIN_RISKS } from "../data/buildData";
import { CopyButton } from "./CopyButton";

interface PlainTabProps {
  riskStep: number;
  onSelectRisk: (step: number) => void;
}

export function PlainTab({ riskStep, onSelectRisk }: PlainTabProps) {
  return (
    <div className="relative z-10 grid h-full grid-cols-[29rem_60.75rem] justify-between">
      {/* Left column: What can go wrong */}
      <section className="flex min-h-0 flex-col">
        <h3 className="v3-title">What can go wrong</h3>

        <ul className="mt-5 grid auto-rows-[6.25rem] gap-3">
          {PLAIN_RISKS.map((risk, idx) => {
            const num = idx + 1;
            const state =
              riskStep === 0
                ? "later"
                : num === riskStep
                ? "current"
                : num < riskStep
                ? "done"
                : "later";
            const isCur = state === "current";

            return (
              <li
                key={risk}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onSelectRisk(riskStep === num ? 0 : num)}
                className={`flex cursor-pointer items-center gap-5 rounded-card border px-5 text-large transition-colors duration-300 ${
                  isCur
                    ? "border-shape bg-shape/12"
                    : "border-line bg-panel/70 hover:border-line-strong"
                }`}
              >
                <span
                  data-state={state}
                  className="v3-node size-10 shrink-0 text-lead font-medium"
                  aria-hidden="true"
                >
                  !
                </span>
                <span className="leading-snug">{risk}</span>
              </li>
            );
          })}
        </ul>

        <p className="mt-6 text-lead text-muted">
          Common risks. Your result may be better or worse.
        </p>
      </section>

      {/* Right column: Space for persistent full-stage tree + bottom PromptBox */}
      <div className="flex min-h-0 flex-col justify-end gap-3.5">
        <section className="flex shrink-0 items-center gap-6 rounded-card border border-shape/60 bg-night px-5 py-3 text-on-night shadow-panel">
          <div className="min-w-0 flex-1">
            <h3 className="v3-label">Prompt</h3>
            <p className="mt-1 font-mono text-lead leading-snug">
              {PLAIN_PROMPT}
              <span aria-hidden="true" className="v3-cursor" />
            </p>
          </div>
          <CopyButton text={PLAIN_PROMPT} />
        </section>
      </div>
    </div>
  );
}
