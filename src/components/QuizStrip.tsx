import { useState } from "react";
import type { QuizStripConfig } from "../data/screensData";

interface QuizStripProps {
  config: QuizStripConfig;
  revealed: boolean;
  questionIndex: number;
  onToggle: () => void;
  onNext?: () => void;
}

export function QuizStrip({
  config,
  revealed,
  questionIndex,
  onToggle,
  onNext,
}: QuizStripProps) {
  const [pollChoice, setPollChoice] = useState<string | null>(null);
  const total = config.questions.length;
  const idx = questionIndex % total;
  const q = config.questions[idx];
  const isPoll = config.mode === "poll";

  return (
    <aside aria-label={isPoll ? "Poll" : "Quiz"} className="h-18 px-8 pb-3">
      <div
        role={isPoll ? undefined : "button"}
        tabIndex={isPoll ? undefined : 0}
        onMouseDown={(e) => e.preventDefault()}
        onClick={isPoll ? undefined : onToggle}
        onKeyDown={
          isPoll
            ? undefined
            : (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onToggle();
                }
              }
        }
        className={`flex h-15 items-center gap-6 rounded-panel border border-line-strong bg-bar/75 px-6 shadow-panel backdrop-blur-md ${
          isPoll ? "" : "cursor-pointer"
        }`}
      >
        <div className="shrink-0 leading-tight">
          <span className="v3-label block text-lit">{config.label}</span>
          {!isPoll && total > 1 && (
            <span className="text-note text-muted">
              {idx + 1} of {total}
            </span>
          )}
        </div>

        <div className="mr-auto leading-snug">
          <p className="text-lead font-medium">
            {q.prefix && <span className="mr-1.5">{q.prefix}</span>}
            {q.question}
          </p>
          {!isPoll && (
            <div className="flex h-7 items-center gap-4 text-note text-muted">
              {revealed ? (
                <span className="text-lead leading-snug text-ink">
                  {q.explanation}
                </span>
              ) : (
                <span>
                  Q: show the answer
                  {total > 1 && (
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={(e) => {
                        e.stopPropagation();
                        onNext?.();
                      }}
                      className="ml-4 cursor-pointer text-muted hover:text-ink"
                    >
                      N: next question
                    </button>
                  )}
                </span>
              )}
            </div>
          )}
        </div>

        <ul className="flex shrink-0 gap-2">
          {q.options.map((opt) => {
            const correct = !isPoll && revealed && opt.correct;
            const picked = isPoll && pollChoice === opt.label;
            return (
              <li
                key={opt.label}
                onMouseDown={(e) => e.preventDefault()}
                onClick={
                  isPoll
                    ? (e) => {
                        e.stopPropagation();
                        setPollChoice((prev) =>
                          prev === opt.label ? null : opt.label
                        );
                      }
                    : undefined
                }
                className={`rounded-control border px-4 py-1 text-lead leading-snug font-medium transition-colors ${
                  isPoll ? "cursor-pointer" : ""
                } ${
                  correct
                    ? "v3-right border-green bg-right-soft"
                    : picked
                    ? "border-shape bg-shape/15 text-ink"
                    : "border-line-strong"
                }`}
              >
                {isPoll ? (
                  <span>{opt.label}</span>
                ) : (
                  <span className="grid text-center *:[grid-area:1/1]">
                    <span className="invisible" aria-hidden="true">
                      {opt.label}{" "}
                      <svg viewBox="0 0 16 16" className="mb-0.5 inline size-4.5">
                        <path d="m2.5 8.5 3.5 4 7.5-9" />
                      </svg>
                    </span>
                    <span>
                      {opt.label}
                      {correct && (
                        <>
                          {" "}
                          <svg
                            viewBox="0 0 16 16"
                            className="mb-0.5 inline size-4.5"
                            fill="none"
                            stroke="var(--v3-green)"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="m2.5 8.5 3.5 4 7.5-9" />
                          </svg>
                          <span className="sr-only">Correct</span>
                        </>
                      )}
                    </span>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}
