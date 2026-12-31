import {
  GLOSSARY_ITEMS,
  PLAIN_PROMPT,
  PLAIN_RISKS,
  SKILL_STAGES,
  type Accent,
} from "../data/buildData";
import { ParticleTree } from "./ParticleTree";

interface ProjectorBeat {
  id: string;
  kind: "line" | "prompt" | "tree";
  accent?: Accent;
  label?: string;
  text?: string;
  sub?: string;
  names?: string[];
  state?: { tab: "plain" | "skills"; step: number; fallen: number };
}

function cap(s: string) {
  return s[0].toUpperCase() + s.slice(1);
}

// Verbatim 25 sequential beats from production module 45267
export const PROJECTOR_BEATS: ProjectorBeat[] = [
  { id: "line", kind: "line", text: "The same idea, built two ways." },
  { id: "plain-prompt", kind: "prompt", label: "Plain prompt", text: PLAIN_PROMPT },
  ...PLAIN_RISKS.map((text, i) => ({
    id: `risk-${i}`,
    kind: "tree" as const,
    state: { tab: "plain" as const, step: 0, fallen: i + 1 },
    label: "What can go wrong",
    text,
  })),
  ...GLOSSARY_ITEMS.map((item, i) => ({
    id: `definition-${i}`,
    kind: "tree" as const,
    state: { tab: "skills" as const, step: 0, fallen: 0 },
    label: "With skills",
    text: item.term,
    sub: cap(item.text),
  })),
  // Plan
  {
    id: "stage-0",
    kind: "tree",
    accent: "cyan",
    state: { tab: "skills", step: 1, fallen: 0 },
    text: "Plan",
    sub: SKILL_STAGES[0].result,
  },
  {
    id: "tools-0",
    kind: "tree",
    accent: "cyan",
    state: { tab: "skills", step: 1, fallen: 0 },
    label: "Plan",
    names: SKILL_STAGES[0].projectorLabels,
  },
  { id: "type-0", kind: "prompt", accent: "cyan", label: "Plan", text: SKILL_STAGES[0].prompt },
  // Build
  {
    id: "stage-1",
    kind: "tree",
    accent: "orange",
    state: { tab: "skills", step: 2, fallen: 0 },
    text: "Build",
    sub: SKILL_STAGES[1].result,
  },
  {
    id: "tools-1",
    kind: "tree",
    accent: "orange",
    state: { tab: "skills", step: 2, fallen: 0 },
    label: "Build",
    names: SKILL_STAGES[1].projectorLabels,
  },
  { id: "type-1", kind: "prompt", accent: "orange", label: "Build", text: SKILL_STAGES[1].prompt },
  // Check
  {
    id: "stage-2",
    kind: "tree",
    accent: "green",
    state: { tab: "skills", step: 3, fallen: 0 },
    text: "Check",
    sub: SKILL_STAGES[2].result,
  },
  {
    id: "tools-2",
    kind: "tree",
    accent: "green",
    state: { tab: "skills", step: 3, fallen: 0 },
    label: "Check",
    names: SKILL_STAGES[2].projectorLabels,
  },
  { id: "type-2", kind: "prompt", accent: "green", label: "Check", text: SKILL_STAGES[2].prompt },
  {
    id: "loop",
    kind: "tree",
    accent: "green",
    state: { tab: "skills", step: 3, fallen: 0 },
    text: "Loop: build, test, fix",
  },
  // Grow
  {
    id: "stage-3",
    kind: "tree",
    accent: "violet",
    state: { tab: "skills", step: 4, fallen: 0 },
    text: "Grow",
    sub: SKILL_STAGES[3].result,
  },
  {
    id: "tools-3",
    kind: "tree",
    accent: "violet",
    state: { tab: "skills", step: 4, fallen: 0 },
    label: "Grow",
    names: SKILL_STAGES[3].projectorLabels,
  },
  { id: "type-3", kind: "prompt", accent: "violet", label: "Grow", text: SKILL_STAGES[3].prompt },
  // Closing
  {
    id: "whole",
    kind: "tree",
    accent: "orange",
    state: { tab: "skills", step: 5, fallen: 0 },
    text: "Any field",
    sub: "Save your own rules as a skill.",
  },
  { id: "setup", kind: "line", text: "Free to start with Antigravity" },
  { id: "advice", kind: "line", text: "Start with Superpowers only. Add one tool at a time." },
];

export const PROJECTOR_TOTAL_BEATS = PROJECTOR_BEATS.length;

interface ProjectorStageProps {
  beat: number;
  theme: "dark" | "light";
  onNext: () => void;
  onExit: () => void;
}

export function ProjectorStage({ beat, theme, onNext, onExit }: ProjectorStageProps) {
  const b = PROJECTOR_BEATS[Math.min(beat, PROJECTOR_BEATS.length - 1)];
  const accent: Accent = b.accent ?? "orange";

  return (
    <div
      data-look="v3"
      data-accent={accent}
      onClick={() => {
        if (beat < PROJECTOR_TOTAL_BEATS - 1) onNext();
        else onExit();
      }}
      className="relative flex h-dvh w-full cursor-pointer select-none items-center justify-center overflow-clip"
    >
      {b.kind === "line" && (
        <h1 key={b.id} className="v3-moment v3-appear max-w-[82rem] px-12 text-center text-ink">
          {b.text}
        </h1>
      )}

      {b.kind === "prompt" && (
        <div
          key={b.id}
          className="v3-from flex max-w-[74rem] flex-col items-center gap-6 px-12 text-center"
        >
          <span className="v3-title text-lit">{b.label}</span>
          <p
            className={`font-mono leading-snug text-ink ${
              (b.text?.length ?? 0) > 120 ? "text-[2.1rem]" : "text-[2.75rem]"
            }`}
          >
            {b.text}
          </p>
        </div>
      )}

      {b.kind === "tree" && b.state && (
        <div className="relative h-full w-full">
          {/* Shared persistent 3D particle tree canvas positioned per tab */}
          <div className="pointer-events-none absolute inset-0">
            <ParticleTree
              tab={b.state.tab}
              step={b.state.step}
              fallen={b.state.fallen}
              theme={theme}
              origin={b.state.tab === "skills" ? { x: 460, y: 616 } : { x: 1000, y: 540 }}
              hideLabels={b.state.tab === "skills"}
            />
          </div>

          <div
            className={`pointer-events-none absolute inset-y-0 flex items-center ${
              b.state.tab === "skills" ? "left-[54%] max-w-[38rem]" : "left-[10%] max-w-[38rem]"
            }`}
          >
            <div
              key={b.id}
              style={{ "--from": "0 0.75rem" } as React.CSSProperties}
              className="v3-from flex flex-col gap-4"
            >
              {b.label && <span className="v3-title text-lit">{b.label}</span>}
              {b.text && <h2 className="v3-hero text-ink">{b.text}</h2>}
              {b.names && (
                <div className="flex flex-col gap-2">
                  {b.names.map((name) => (
                    <div key={name} className="v3-hero text-muted">
                      {name}
                    </div>
                  ))}
                </div>
              )}
              {b.sub && <p className="v3-key text-muted">{b.sub}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
