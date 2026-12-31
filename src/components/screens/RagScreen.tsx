import { useEffect, useState } from "react";
import {
  QDRANT_CANDIDATES,
  RAG_BREAK_STAGES,
  RAG_EVALS,
  RAG_PRESETS,
  RERANKER_DROPPED,
  RERANKER_KEPT,
  type QuizStripConfig,
} from "../../data/screensData";

interface RagScreenProps {
  onQuizChange: (quiz: QuizStripConfig) => void;
}

const NODE_INFO: Record<string, { title: string; group: string; time?: string; body: string }> = {
  question: {
    title: "Question",
    group: "Industry RAG",
    body: "The text that travels through the whole system.",
  },
  embedding: {
    title: "Embedding",
    group: "Query",
    time: "took 0.4 s",
    body: "Converts the text into a vector so similar meaning can be matched.",
  },
  qdrant: {
    title: "Qdrant",
    group: "Industry RAG",
    time: "took 0.6 s",
    body: "Finds the chunks that are closest to the question.",
  },
  llm: {
    title: "GPT-6 Luna",
    group: "Model",
    time: "took 1.3 s",
    body: "Reads only the retrieved context chunks and writes the answer.",
  },
  answer: {
    title: "Answer",
    group: "Normal RAG",
    body: "Returned directly with no batch filter, reranking, or citation check.",
  },
  files: {
    title: "DDU files",
    group: "Indexing",
    body: "Public PDFs: syllabus documents, punitive action notice, fees, and library rules.",
  },
  ocr: {
    title: "OCR",
    group: "Indexing",
    body: "Reads scanned pages into searchable text so notices like copying penalties aren't blank.",
  },
  chunk: {
    title: "Chunk and tag",
    group: "Indexing",
    body: "Splits PDFs into passages and attaches branch, batch, and page number metadata.",
  },
  cache: {
    title: "Answer cache",
    group: "Query",
    time: "took under 0.1 s",
    body: "If the exact question for the same batch was answered before, it skips every later step.",
  },
  filter: {
    title: "Batch filter",
    group: "Query",
    time: "took under 0.1 s",
    body: "Keeps only chunks matching the selected branch and batch before ranking.",
  },
  reranker: {
    title: "BGE reranker",
    group: "Industry RAG",
    time: "took 0.6 s",
    body: "Scores how well each chunk matches the question. Both orders are combined, so a chunk with a low reranker score can still be kept.",
  },
  context: {
    title: "Context",
    group: "Query",
    time: "took under 0.1 s",
    body: "Compact ordered context window sent to GPT-6 Luna with page citations attached.",
  },
  cite: {
    title: "Check and cite",
    group: "Industry RAG",
    time: "took under 0.1 s",
    body: "Plain code, not a model. It compares the answer with its sources.",
  },
};

const QDRANT_TABLE = [
  { file: "IT syllabus 2022-26", count: "184" },
  { file: "IT syllabus 2025-29", count: "206" },
  { file: "Punitive action against...", count: "14" },
  { file: "Programmes and fees", count: "38" },
  { file: "Library", count: "22" },
  { file: "Total", count: "464" },
];

const NORMAL_STEPS = ["question", "embedding", "qdrant", "llm", "answer"];
const INDUSTRY_STEPS = [
  "question",
  "cache",
  "filter",
  "embedding",
  "qdrant",
  "reranker",
  "context",
  "llm",
  "cite",
];

// Clean crisp OpenAI-style swirl emblem path
function SwirlIcon({ color }: { color: string }) {
  return (
    <g stroke={color} strokeWidth="1.25" fill="none" strokeLinecap="round">
      <circle cx="0" cy="-4" r="4.2" />
      <circle cx="3.5" cy="2" r="4.2" />
      <circle cx="-3.5" cy="2" r="4.2" />
    </g>
  );
}

// High-craft custom isometric SVG icons matching production's 13 pipeline symbols
function IsoIcon({
  id,
  label,
  x,
  y,
  active,
  selected,
  accent,
  onClick,
}: {
  id: string;
  label: string;
  x: number;
  y: number;
  active: boolean;
  selected: boolean;
  accent: "orange" | "cyan";
  onClick: (id: string) => void;
}) {
  const color = accent === "orange" ? "var(--v3-orange-shape)" : "var(--v3-cyan-shape)";
  const lit = active || selected;
  const baseStroke = lit ? color : "var(--v3-line-strong)";

  return (
    <g className="cursor-pointer" onClick={() => onClick(id)}>
      {/* Isometric diamond baseplate with subtle radial floor glow */}
      <g transform={`translate(${x}, ${y})`}>
        {lit && (
          <polygon
            points="0,-12 34,4 0,20 -34,4"
            fill={color}
            opacity={selected ? "0.28" : "0.14"}
            style={{ filter: "blur(5px)" }}
          />
        )}
        <polygon
          points="0,-10 30,4 0,18 -30,4"
          fill="var(--v3-bar)"
          stroke={baseStroke}
          strokeWidth={selected ? "2" : "1.1"}
          opacity={lit ? "1" : "0.65"}
        />

        {/* Custom Icon Artwork per node */}
        {id === "question" && (
          <g transform="translate(-10,-22)">
            <polygon points="0,4 16,-4 22,22 6,30" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1" />
            <line x1="6" y1="6" x2="15" y2="2" stroke="#3b82f6" strokeWidth="2" />
            <line x1="7" y1="12" x2="16" y2="8" stroke="#64748b" strokeWidth="1.5" />
            <line x1="9" y1="18" x2="18" y2="14" stroke="#64748b" strokeWidth="1.5" />
          </g>
        )}

        {id === "embedding" && (
          <g transform="translate(0,-1)">
            <polygon points="0,-14 22,-4 0,6 -22,-4" fill="#233240" stroke="#94a3b8" strokeWidth="1" />
            <polygon points="-22,-4 0,6 0,12 -22,2" fill="#131c26" />
            <polygon points="22,-4 0,6 0,12 22,2" fill="#192531" />
            <g transform="translate(0,-4) scale(0.85,0.58)">
              <SwirlIcon color="#f1f5f9" />
            </g>
          </g>
        )}

        {id === "llm" && (
          <g transform="translate(0,-2)">
            {/* Gold edge pins */}
            {[-12, -4, 4, 12].map((dx) => (
              <line key={dx} x1={dx} y1="8" x2={dx + 3} y2="12" stroke="#f5c04a" strokeWidth="1.5" />
            ))}
            <polygon points="0,-15 24,-4 0,7 -24,-4" fill="#1f2c38" stroke="#f5c04a" strokeWidth="1.4" />
            <polygon points="-24,-4 0,7 0,13 -24,2" fill="#111923" stroke="#b08a2f" strokeWidth="0.9" />
            <polygon points="24,-4 0,7 0,13 24,2" fill="#18232f" stroke="#b08a2f" strokeWidth="0.9" />
            <g transform="translate(0,-4) scale(0.95,0.62)">
              <SwirlIcon color="#f5c04a" />
            </g>
          </g>
        )}

        {id === "qdrant" && (
          <g transform="translate(0,-4)">
            <path d="M-16,-10 L-16,10 A16,6 0 0 0 16,10 L16,-10 Z" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="0.8" />
            <path d="M-16,3 L-16,10 A16,6 0 0 0 16,10 L16,3 A16,6 0 0 1 -16,3 Z" fill="#dc244c" />
            <ellipse cx="0" cy="-10" rx="16" ry="6.2" fill="#ffffff" stroke="#e2e8f0" strokeWidth="0.8" />
            {/* Red Qdrant hexagon Q emblem */}
            <polygon points="0,-14 6,-11.5 6,-7.5 0,-5 -6,-7.5 -6,-11.5" fill="#dc244c" />
            <ellipse cx="0" cy="-9.5" rx="2.4" ry="1.4" fill="#ffffff" />
            <line x1="2" y1="-8.5" x2="5" y2="-6.5" stroke="#ffffff" strokeWidth="1.2" />
          </g>
        )}

        {id === "answer" && (
          <g transform="translate(-12,-21)">
            <polygon points="0,4 22,-4 26,20 4,28" fill="url(#answer-grad)" stroke="#93c5fd" strokeWidth="1" />
            <line x1="6" y1="7" x2="18" y2="2" stroke="#ffffff" strokeWidth="1.8" />
            <line x1="7" y1="12" x2="19" y2="7" stroke="#dbeafe" strokeWidth="1.4" />
            <line x1="8" y1="17" x2="16" y2="14" stroke="#dbeafe" strokeWidth="1.4" />
          </g>
        )}

        {id === "files" && (
          <g transform="translate(0,-3)">
            {[4, 0, -4, -8].map((dy, i) => (
              <polygon
                key={i}
                points={`0,${dy - 10} 18,${dy - 2} 0,${dy + 6} -18,${dy - 2}`}
                fill={i === 3 ? "#ffffff" : "#e2e8f0"}
                stroke="#94a3b8"
                strokeWidth="0.8"
              />
            ))}
            <line x1="-6" y1="-10" x2="6" y2="-5" stroke="#94a3b8" strokeWidth="1.2" />
            <line x1="-9" y1="-7" x2="2" y2="-2" stroke="#94a3b8" strokeWidth="1.2" />
          </g>
        )}

        {id === "ocr" && (
          <g transform="translate(0,-2)">
            <polygon points="0,-13 22,-3 0,7 -22,-3" fill="#dbeafe" stroke="#3b82f6" strokeWidth="1.2" />
            <polygon points="0,-9 14,-3 0,3 -14,-3" fill="#ffffff" stroke="#93c5fd" strokeWidth="0.8" />
            <line x1="-10" y1="-6" x2="10" y2="1" stroke="#38bdf8" strokeWidth="2.6" opacity="0.95" />
            <polygon points="-22,-3 0,7 0,11 -22,1" fill="#1d4ed8" />
            <polygon points="22,-3 0,7 0,11 22,1" fill="#2563eb" />
          </g>
        )}

        {id === "chunk" && (
          <g transform="translate(0,-4)">
            {[
              [-9, -2],
              [9, -2],
              [0, -9],
              [0, 5],
            ].map(([cx, cy], i) => (
              <g key={i} transform={`translate(${cx},${cy})`}>
                <polygon points="0,-6 8,-2 0,2 -8,-2" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.6" />
                <polygon points="-8,-2 0,2 0,8 -8,4" fill="#cbd5e1" />
                <polygon points="8,-2 0,2 0,8 8,4" fill="#94a3b8" />
              </g>
            ))}
          </g>
        )}

        {id === "cache" && (
          <g transform="translate(0,-1)">
            {[-12, -4, 4, 12].map((dx) => (
              <line key={dx} x1={dx} y1="6" x2={dx + 3} y2="10" stroke="#94a3b8" strokeWidth="1.4" />
            ))}
            <polygon points="0,-12 22,-2 0,8 -22,-2" fill="#1f2937" stroke="#64748b" strokeWidth="1" />
            <polygon points="-11,-5 -3,-1 -11,3 -19,-1" fill="#334155" />
            <polygon points="3,-9 11,-5 3,-1 -5,-5" fill="#334155" />
            <polygon points="10,-3 16,0 10,3 4,0" fill="#475569" />
          </g>
        )}

        {id === "filter" && (
          <g transform="translate(0,-2)">
            {[6, 0, -6].map((dy, i) => (
              <polygon
                key={i}
                points={`0,${dy - 9} 19,${dy - 1} 0,${dy + 7} -19,${dy - 1}`}
                fill={i === 2 ? "#e0f2fe" : i === 1 ? "#7dd3fc" : "#38bdf8"}
                opacity="0.88"
                stroke="#ffffff"
                strokeWidth="0.7"
              />
            ))}
          </g>
        )}

        {id === "reranker" && (
          <g transform="translate(-2,-2)">
            {/* 3 ascending blue bar steps */}
            <polygon points="-14,6 -7,3 -7,-4 -14,-1" fill="#64748b" />
            <polygon points="-6,6 1,3 1,-9 -6,-6" fill="#60a5fa" />
            <polygon points="2,6 9,3 9,-15 2,-12" fill="#3b82f6" />
            {/* Tiny floating orange Cloudflare badge */}
            <g transform="translate(14,-11)">
              <circle cx="0" cy="0" r="6" fill="#f38020" />
              <path d="M-3,1.5 H3 A1.6,1.6 0 0 0 2.5,-1.5 A2.2,2.2 0 0 0 -1.8,-1 A1.5,1.5 0 0 0 -3,1.5 Z" fill="#fff" />
            </g>
          </g>
        )}

        {id === "context" && (
          <g transform="translate(0,-2)">
            {[6, 0, -6].map((dy, i) => (
              <g key={i}>
                <polygon
                  points={`0,${dy - 9} 19,${dy - 1} 0,${dy + 7} -19,${dy - 1}`}
                  fill={i === 2 ? "#f5c04a" : i === 1 ? "#60a5fa" : "#2563eb"}
                  opacity="0.9"
                  stroke="#fef3c7"
                  strokeWidth={i === 2 ? "0.9" : "0.4"}
                />
              </g>
            ))}
          </g>
        )}

        {id === "cite" && (
          <g transform="translate(-9,-20)">
            <polygon points="0,4 16,-4 22,22 6,30" fill="#cbd5e1" fillOpacity="0.3" stroke="#94a3b8" strokeWidth="1" />
            <path
              d="M 5 14 L 10 20 L 18 6"
              fill="none"
              stroke="var(--v3-green-shape)"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ filter: "drop-shadow(0 0 5px var(--v3-green-shape))" }}
            />
          </g>
        )}

        {/* Active pulsing beacon dot */}
        {selected && (
          <circle
            cx="26"
            cy="4"
            r="4.5"
            fill="#ffffff"
            stroke={color}
            strokeWidth="2.5"
            style={{ filter: `drop-shadow(0 0 6px ${color})` }}
          />
        )}
      </g>

      <text
        x={x}
        y={y + 34}
        textAnchor="middle"
        fill={lit ? "var(--v3-ink)" : "var(--v3-muted)"}
        fontSize="13.5"
        fontWeight={lit ? "500" : "400"}
      >
        {label}
      </text>
    </g>
  );
}

export function RagScreen({ onQuizChange }: RagScreenProps) {
  const [presetId, setPresetId] = useState(RAG_PRESETS[0].id);
  const [question, setQuestion] = useState(RAG_PRESETS[0].question);
  const [runStep, setRunStep] = useState(0); // 0 = idle, 1..9 running/done
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedNode, setSelectedNode] = useState("question");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [evalsOpen, setEvalsOpen] = useState(false);
  const [showFullNormal, setShowFullNormal] = useState(false);

  // Controls drawer states
  const [branch, setBranch] = useState<"IT" | "CE">("IT");
  const [batch, setBatch] = useState("2022-26");
  const [speed, setSpeed] = useState<"Slow" | "Normal" | "Fast">("Slow");
  const [runMode, setRunMode] = useState<"Recorded" | "Live" | "Cache hit" | "Simulated failure">("Recorded");
  const [switches, setSwitches] = useState({
    ocr: true,
    tags: true,
    filter: true,
    reranker: true,
  });
  const [breakKey, setBreakKey] = useState<string | null>(null);

  const preset = RAG_PRESETS.find((p) => p.id === presetId) ?? RAG_PRESETS[0];

  useEffect(() => {
    onQuizChange(preset.quiz);
  }, [preset, onQuizChange]);

  // Step auto-player when "Ask both" is pressed
  useEffect(() => {
    if (!isPlaying) return;
    const delay = speed === "Slow" ? 650 : speed === "Normal" ? 380 : 180;
    const id = window.setTimeout(() => {
      setRunStep((prev) => {
        if (prev >= INDUSTRY_STEPS.length) {
          setIsPlaying(false);
          return prev;
        }
        const next = prev + 1;
        setSelectedNode(INDUSTRY_STEPS[Math.min(next - 1, INDUSTRY_STEPS.length - 1)]);
        return next;
      });
    }, delay);
    return () => window.clearTimeout(id);
  }, [isPlaying, runStep, speed]);

  // Escape closes Evals modal / Controls drawer
  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (evalsOpen) setEvalsOpen(false);
        else if (drawerOpen) setDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [evalsOpen, drawerOpen]);

  const handleSelectPreset = (id: string) => {
    const next = RAG_PRESETS.find((p) => p.id === id);
    if (!next) return;
    setPresetId(id);
    setBreakKey(null);
    setShowFullNormal(false);
    setBatch(next.batch.replace("IT ", ""));
    setQuestion(next.question);
    setRunStep(0);
    setIsPlaying(false);
    setSelectedNode("question");
  };

  const handleAskBoth = () => {
    setShowFullNormal(false);
    setRunStep(1);
    setSelectedNode("question");
    setIsPlaying(true);
  };

  const handleNextStep = () => {
    setIsPlaying(false);
    setRunStep((prev) => {
      const next = prev >= INDUSTRY_STEPS.length ? 0 : prev + 1;
      if (next > 0) setSelectedNode(INDUSTRY_STEPS[next - 1]);
      return next;
    });
  };

  const done = runStep >= INDUSTRY_STEPS.length;
  const info = NODE_INFO[selectedNode] ?? NODE_INFO.question;
  const activeBreak = breakKey ? RAG_BREAK_STAGES[breakKey] : null;
  const normalDone = runStep >= NORMAL_STEPS.length;

  const industryFinalAnswer = activeBreak
    ? switches[activeBreak.offSwitch]
      ? activeBreak.onNote
      : activeBreak.offNote
    : !switches.ocr && preset.id === "copying"
    ? 'It says "I don\'t know" because OCR is turned off.'
    : !switches.tags && preset.id === "sem1"
    ? "Two conflicting totals found, and with Tags off there is no way to choose."
    : !switches.filter
    ? preset.industryAnswer + " (Note: Filter off — results may mix batches.)"
    : preset.industryAnswer;

  const toggleSwitch = (k: keyof typeof switches) =>
    setSwitches((prev) => ({ ...prev, [k]: !prev[k] }));

  return (
    <div className="relative flex h-full flex-col gap-3">
      {/* Top Toolbar */}
      <div className="flex items-center gap-2">
        <div className="flex shrink-0 gap-1.5">
          {RAG_PRESETS.map((p) => {
            const active = p.id === presetId && !breakKey;
            return (
              <button
                key={p.id}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleSelectPreset(p.id)}
                className={`h-10 cursor-pointer rounded-control border px-3 text-note transition-colors ${
                  active
                    ? "border-shape bg-shape/15 font-medium text-ink"
                    : "border-line-strong text-muted hover:text-ink"
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <input
          id="rag-question"
          name="question"
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          aria-label="Ask a question"
          className="h-10 min-w-0 flex-1 rounded-control border border-line-strong bg-panel px-3.5 text-note text-ink outline-none focus:border-shape"
        />

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={handleAskBoth}
          className="h-10 shrink-0 cursor-pointer rounded-control bg-shape px-4 text-note font-medium text-on-accent transition-opacity hover:opacity-90"
        >
          Ask both
        </button>

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={handleNextStep}
          className="h-10 shrink-0 cursor-pointer rounded-control border border-shape bg-panel px-4 text-note font-medium text-lit hover:bg-shape/15"
        >
          Next step
        </button>

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => setDrawerOpen((o) => !o)}
          className="h-10 shrink-0 cursor-pointer rounded-control border border-line-strong bg-panel px-4 text-note text-ink hover:border-shape"
        >
          Controls
        </button>
      </div>

      {/* Main 3-column body */}
      <div className="relative grid min-h-0 flex-1 grid-cols-[21rem_1fr_20rem] gap-4">
        {/* Animated orthogonal glowing cyan Source -> DDU files connector line */}
        {done && preset.industrySource && (
          <svg
            viewBox="0 0 1488 540"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 z-20 size-full"
            aria-hidden="true"
          >
            <path
              d="M 332 456 H 352 V 192 H 374"
              fill="none"
              stroke="var(--v3-cyan-shape)"
              strokeWidth="2.5"
              className="v3-flow-dash"
              strokeDasharray="10 6"
              style={{ filter: "drop-shadow(0 0 6px var(--v3-cyan-shape))" }}
            />
          </svg>
        )}

        {/* Left column: Active question + Normal / Industry answer cards */}
        <div className="flex min-h-0 flex-col gap-2.5 overflow-hidden">
          <h2 className="shrink-0 text-lead font-medium leading-snug text-ink">{question}</h2>

          {/* Normal RAG Card */}
          <section
            data-accent="orange"
            className="flex min-h-0 flex-1 flex-col overflow-y-auto rounded-card border border-shape/55 bg-panel/75 p-3.5"
          >
            <div className="flex flex-col gap-0.5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="shrink-0 whitespace-nowrap text-lead font-medium text-lit">
                  Normal RAG
                </h3>
                <span className="truncate text-[0.78rem] text-muted">
                  No student, no source, no check
                </span>
              </div>
            </div>
            <p className="mt-2 text-small leading-snug text-ink">
              {runStep === 0
                ? "Press Ask both, or Next step."
                : normalDone
                ? preset.normalTruncated && !showFullNormal
                  ? preset.normalTruncated
                  : preset.normalAnswer
                : "Working on it"}
            </p>
            {normalDone && preset.normalTruncated && (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setShowFullNormal((s) => !s)}
                className="mt-2 w-fit shrink-0 cursor-pointer rounded-control border border-shape/80 px-2.5 py-0.5 text-[0.82rem] font-medium text-lit hover:bg-shape/15"
              >
                {showFullNormal ? "Hide full answer" : "Show full answer"}
              </button>
            )}
          </section>

          {/* Industry RAG Card */}
          <section
            data-accent="cyan"
            className="flex min-h-0 flex-1 flex-col overflow-y-auto rounded-card border border-shape/55 bg-panel/75 p-3.5"
          >
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="shrink-0 whitespace-nowrap text-lead font-medium text-lit">
                Industry RAG
              </h3>
              <span className="truncate text-[0.78rem] text-muted">
                Student: {branch} {batch}
              </span>
            </div>
            <p className="mt-2 text-small leading-snug text-ink">
              {runStep === 0
                ? "Press Ask both, or Next step."
                : done
                ? industryFinalAnswer
                : "Working on it"}
            </p>

            {done && preset.industrySource && (
              <div className="mt-auto shrink-0 rounded-card border border-shape/70 bg-shape/10 px-2.5 py-1.5 text-[0.82rem] leading-snug shadow-[0_0_1rem_color-mix(in_srgb,var(--v3-cyan-shape)_20%,transparent)]">
                <div className="font-medium text-lit">{preset.industrySource}</div>
                {preset.industryExactWords && (
                  <div className="mt-0.5 text-ink/90">{preset.industryExactWords}</div>
                )}
              </div>
            )}
            {done && preset.industryBadge && (
              <span className="mt-auto w-fit shrink-0 rounded-control border border-line-strong px-2.5 py-0.5 text-small text-muted">
                {preset.industryBadge}
              </span>
            )}
          </section>
        </div>

        {/* Center column: Dual Isometric Pipelines */}
        <div className="flex min-h-0 flex-col gap-2">
          <div className="flex items-center justify-between text-small text-muted">
            <div>
              <div>Recorded run, 26 Dec 2026</div>
              <div>Slowed down. Real time: {preset.industryMetrics.time}</div>
            </div>
            <div className="flex gap-1.5">
              {runMode !== "Recorded" && (
                <button
                  type="button"
                  onClick={() => setRunMode("Recorded")}
                  className="cursor-pointer rounded-full border border-[var(--v3-amber-shape)]/60 bg-[var(--v3-amber-shape)]/10 px-2.5 py-0.5 text-[var(--v3-amber)]"
                >
                  {runMode} ×
                </button>
              )}
              <span className="rounded-full border border-[var(--v3-amber-shape)]/60 bg-[var(--v3-amber-shape)]/10 px-2.5 py-0.5 text-[var(--v3-amber)]">
                {branch} {batch}
              </span>
              {speed !== "Slow" && (
                <button
                  type="button"
                  onClick={() => setSpeed("Slow")}
                  className="cursor-pointer rounded-full border border-[var(--v3-amber-shape)]/60 bg-[var(--v3-amber-shape)]/10 px-2.5 py-0.5 text-[var(--v3-amber)]"
                >
                  {speed} ×
                </button>
              )}
            </div>
          </div>

          {/* Normal pipeline box */}
          <div
            data-accent="orange"
            className="rounded-card border border-shape/40 bg-panel/65 px-4 py-2.5"
          >
            <div className="text-lead font-medium text-lit">Normal pipeline</div>
            <svg viewBox="0 0 600 98" className="mt-1 h-[6.2rem] w-full">
              <defs>
                <linearGradient id="answer-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#60a5fa" />
                  <stop offset="100%" stopColor="#2563eb" />
                </linearGradient>
              </defs>
              {[
                { id: "question", label: "Question", x: 60 },
                { id: "embedding", label: "Embedding", x: 180 },
                { id: "qdrant", label: "Qdrant", x: 300 },
                { id: "llm", label: "GPT-6 Luna", x: 420 },
                { id: "answer", label: "Answer", x: 540 },
              ].map((n, i, arr) => (
                <g key={n.id}>
                  {i < arr.length - 1 && (
                    <line
                      x1={n.x + 32}
                      y1={42}
                      x2={arr[i + 1].x - 32}
                      y2={42}
                      stroke={runStep > i ? "var(--v3-orange-shape)" : "var(--v3-line-strong)"}
                      strokeWidth="2"
                      className={isPlaying && runStep === i + 1 ? "v3-flow-dash" : undefined}
                      strokeDasharray={isPlaying && runStep === i + 1 ? "6 4" : undefined}
                    />
                  )}
                  <IsoIcon
                    id={n.id}
                    label={n.label}
                    x={n.x}
                    y={40}
                    active={runStep > i}
                    selected={selectedNode === n.id}
                    accent="orange"
                    onClick={setSelectedNode}
                  />
                </g>
              ))}
            </svg>
            <p className="text-small text-muted">
              No tags, no filter and no check. The best 4 chunks go straight to the model.
            </p>
          </div>

          {/* Industry pipeline box */}
          <div
            data-accent="cyan"
            className="min-h-0 flex-1 rounded-card border border-shape/40 bg-panel/65 px-3 py-2.5"
          >
            <div className="px-1 text-lead font-medium text-lit">Industry pipeline</div>
            <svg viewBox="0 0 810 220" className="h-[calc(100%-1.5rem)] w-full">
              {/* Top indexing row */}
              {[
                { id: "files", label: "DDU files", x: 52 },
                { id: "ocr", label: "OCR", x: 154 },
                { id: "chunk", label: "Chunk and tag", x: 268 },
                { id: "qdrant", label: "Qdrant", x: 404 },
              ].map((n, i, arr) => (
                <g key={n.id}>
                  {i < arr.length - 1 && (
                    <line
                      x1={n.x + 32}
                      y1={42}
                      x2={arr[i + 1].x - 32}
                      y2={42}
                      stroke="var(--v3-cyan-shape)"
                      strokeWidth="2"
                      opacity="0.85"
                    />
                  )}
                  <IsoIcon
                    id={n.id}
                    label={n.label}
                    x={n.x}
                    y={42}
                    active={n.id === "qdrant" ? runStep >= 5 : true}
                    selected={selectedNode === n.id}
                    accent="cyan"
                    onClick={setSelectedNode}
                  />
                </g>
              ))}

              {/* Vertical links embedding -> Qdrant -> BGE reranker */}
              <line
                x1={352}
                y1={134}
                x2={390}
                y2={62}
                stroke={runStep >= 5 ? "var(--v3-cyan-shape)" : "var(--v3-line-strong)"}
                strokeWidth="2.2"
              />
              <line
                x1={418}
                y1={62}
                x2={456}
                y2={134}
                stroke={runStep >= 6 ? "var(--v3-cyan-shape)" : "var(--v3-line-strong)"}
                strokeWidth="2.2"
              />

              {/* Bottom query row */}
              {[
                { id: "question", label: "Question", x: 52, stepIdx: 1 },
                { id: "cache", label: "Answer cache", x: 150, stepIdx: 2 },
                { id: "filter", label: "Batch filter", x: 248, stepIdx: 3 },
                { id: "embedding", label: "Embedding", x: 344, stepIdx: 4 },
                { id: "reranker", label: "BGE reranker", x: 464, stepIdx: 6 },
                { id: "context", label: "Context", x: 558, stepIdx: 7 },
                { id: "llm", label: "GPT-6 Luna", x: 646, stepIdx: 8 },
                { id: "cite", label: "Check and cite", x: 746, stepIdx: 9 },
              ].map((n, i, arr) => (
                <g key={n.id}>
                  {i < arr.length - 1 && i !== 3 && (
                    <line
                      x1={n.x + 28}
                      y1={146}
                      x2={arr[i + 1].x - 28}
                      y2={146}
                      stroke={runStep >= arr[i + 1].stepIdx ? "var(--v3-cyan-shape)" : "var(--v3-line-strong)"}
                      strokeWidth="2"
                      className={isPlaying && runStep === arr[i + 1].stepIdx ? "v3-flow-dash" : undefined}
                      strokeDasharray={isPlaying && runStep === arr[i + 1].stepIdx ? "6 4" : undefined}
                    />
                  )}
                  <IsoIcon
                    id={n.id}
                    label={n.label}
                    x={n.x}
                    y={146}
                    active={runStep >= n.stepIdx}
                    selected={selectedNode === n.id}
                    accent="cyan"
                    onClick={setSelectedNode}
                  />
                </g>
              ))}

              {/* Dashed cache bypass line */}
              <path
                d="M 150 184 L 150 206 L 746 206 L 746 184"
                fill="none"
                stroke="var(--v3-line-strong)"
                strokeWidth="1.6"
                strokeDasharray="6 5"
              />
              <rect x="336" y="196" width="222" height="18" fill="var(--v3-panel)" rx="4" />
              <text x="447" y="210" textAnchor="middle" fill="var(--v3-muted)" fontSize="12.5">
                A saved answer skips every step
              </text>
            </svg>
          </div>
        </div>

        {/* Right column: Stage Details Inspector + Qdrant 1..20 box grid */}
        <div className="flex min-h-0 flex-col gap-2">
          <aside className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-card border border-shape/45 bg-panel/75 p-3.5">
            <div className="flex flex-col gap-0.5">
              <h3 className="text-lead font-medium leading-tight text-lit">{info.title}</h3>
              <span className="text-[0.78rem] text-muted">
                {info.group}
                {info.time && runStep > 0 ? `, ${info.time}` : ""}
              </span>
            </div>
            <p className="mt-1.5 text-small leading-snug text-ink">{info.body}</p>

            {/* Qdrant idle vs run candidate list */}
            {selectedNode === "qdrant" && runStep === 0 && (
              <div className="mt-3">
                <div className="text-small font-medium text-muted">
                  Chunks from each file
                </div>
                <ul className="mt-2 flex flex-col gap-1.5 text-small">
                  {QDRANT_TABLE.map((row) => (
                    <li
                      key={row.file}
                      className={`flex justify-between gap-2 ${
                        row.file === "Total"
                          ? "border-t border-line pt-1.5 font-medium text-lit"
                          : "text-ink"
                      }`}
                    >
                      <span className="truncate">{row.file}</span>
                      <span className="font-mono">{row.count}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {selectedNode === "qdrant" && runStep > 0 && (
              <div className="mt-2.5 flex min-h-0 flex-col gap-1">
                <div className="text-small font-medium text-lit">
                  Result: 20 candidates
                </div>
                <ul className="flex flex-col gap-0.5 text-[0.78rem] leading-tight">
                  {QDRANT_CANDIDATES.map((c) => (
                    <li key={c.rank} className="flex justify-between gap-2">
                      <span className="truncate font-medium text-ink">
                        {c.rank}. {c.title}
                      </span>
                      <span className="shrink-0 text-muted">{c.meta}</span>
                    </li>
                  ))}
                </ul>
                <span className="mt-1 text-small text-lit underline decoration-shape/50">
                  12 more chunks
                </span>
              </div>
            )}

            {/* BGE Reranker Kept & Dropped scoring table */}
            {selectedNode === "reranker" && runStep > 0 && (
              <div className="mt-2 flex flex-col gap-1.5 text-[0.76rem]">
                <div className="grid grid-cols-[1fr_2.2rem_2.2rem_2.2rem_3rem] gap-1 border-b border-line pb-0.5 text-muted">
                  <span>Chunk</span>
                  <span className="text-center">S</span>
                  <span className="text-center">R</span>
                  <span className="text-center">C</span>
                  <span className="text-right">Score</span>
                </div>
                <div className="font-medium text-lit">Kept, and sent to the model:</div>
                {RERANKER_KEPT.map((r) => (
                  <div key={r.title} className="grid grid-cols-[1fr_2.2rem_2.2rem_2.2rem_3rem] gap-1 text-ink">
                    <span className="truncate">{r.title}</span>
                    <span className="text-center font-mono">{r.search}</span>
                    <span className="text-center font-mono">{r.rerank}</span>
                    <span className="text-center font-mono">{r.combined}</span>
                    <span className="text-right font-mono">{r.score}</span>
                  </div>
                ))}
                <div className="mt-1 font-medium text-muted">Dropped:</div>
                {RERANKER_DROPPED.map((r) => (
                  <div key={r.title} className="grid grid-cols-[1fr_2.2rem_2.2rem_2.2rem_3rem] gap-1 text-muted">
                    <span className="truncate">{r.title}</span>
                    <span className="text-center font-mono">{r.search}</span>
                    <span className="text-center font-mono">{r.rerank}</span>
                    <span className="text-center font-mono">{r.combined}</span>
                    <span className="text-right font-mono">{r.score}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Check and cite verdict */}
            {selectedNode === "cite" && done && (
              <div className="mt-3 text-small text-ink">
                <span className="font-medium text-lit">Result: </span>
                {preset.checkResult}
              </div>
            )}

            {selectedNode !== "qdrant" &&
              selectedNode !== "reranker" &&
              !(selectedNode === "cite" && done) && (
                <p className="mt-3 text-small text-muted">
                  {runStep === 0
                    ? "Not reached yet."
                    : done
                    ? "Completed for this run. Click Qdrant, BGE reranker, or Check and cite to inspect real scores."
                    : "Active in current step…"}
                </p>
              )}
          </aside>

          {/* Animated 2×10 numbered boxes grid (1..20) when Qdrant is active */}
          {selectedNode === "qdrant" && runStep > 0 && (
            <div className="grid grid-cols-10 gap-1">
              {Array.from({ length: 20 }, (_, i) => (
                <div
                  key={i}
                  className="flex h-6 items-center justify-center rounded border border-shape/60 bg-panel font-mono text-[0.72rem] text-ink shadow-[0_0_0.5rem_color-mix(in_srgb,var(--v3-cyan-shape)_18%,transparent)]"
                >
                  {i + 1}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Metrics Strip */}
      <div className="grid grid-cols-2 gap-4 rounded-card border border-line bg-panel/75 px-4 py-2 text-small">
        <div className="flex items-center justify-between gap-2 whitespace-nowrap">
          <span className="font-medium text-[var(--v3-orange)]">Normal</span>
          <span>Chunks sent <strong>{normalDone ? preset.normalMetrics.chunks : "—"}</strong></span>
          <span>Tokens <strong>{normalDone ? preset.normalMetrics.tokens : "—"}</strong></span>
          <span>Prompt cache <strong>{normalDone ? preset.normalMetrics.cache : "—"}</strong></span>
          <span>Cost <strong>{normalDone ? preset.normalMetrics.cost : "—"}</strong></span>
          <span>Real time <strong>{normalDone ? preset.normalMetrics.time : "—"}</strong></span>
        </div>
        <div className="flex items-center justify-between gap-2 border-l border-line pl-4 whitespace-nowrap">
          <span className="font-medium text-lit">Industry</span>
          <span>Chunks sent <strong>{done ? preset.industryMetrics.chunks : "—"}</strong></span>
          <span>Tokens <strong>{done ? preset.industryMetrics.tokens : "—"}</strong></span>
          <span>Prompt cache <strong>{done ? preset.industryMetrics.cache : "—"}</strong></span>
          <span>Cost <strong>{done ? preset.industryMetrics.cost : "—"}</strong></span>
          <span>Real time <strong>{done ? preset.industryMetrics.time : "—"}</strong></span>
        </div>
      </div>

      {/* Slide-over Controls Drawer */}
      {drawerOpen && (
        <div className="v3-from absolute top-14 right-0 bottom-0 z-30 flex w-[23rem] flex-col gap-4 rounded-card border border-shape/60 bg-panel/98 p-5 shadow-panel backdrop-blur-md">
          <div className="flex items-center justify-between">
            <h3 className="v3-title">Controls</h3>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setDrawerOpen(false)}
              className="cursor-pointer rounded-control border border-shape/70 px-3 py-1 text-note text-lit hover:bg-shape/15"
            >
              Close
            </button>
          </div>

          <div>
            <div className="mb-1.5 text-small text-muted">Student</div>
            <div className="flex gap-2">
              <select
                id="rag-branch"
                name="branch"
                aria-label="Branch"
                value={branch}
                onChange={(e) => setBranch(e.target.value as "IT" | "CE")}
                className="flex-1 rounded-control border border-line-strong bg-bar px-2.5 py-1.5 text-note text-ink"
              >
                <option value="IT">IT</option>
                <option value="CE">CE</option>
              </select>
              <select
                id="rag-batch"
                name="batch"
                aria-label="Batch"
                value={batch}
                onChange={(e) => setBatch(e.target.value)}
                className="flex-1 rounded-control border border-line-strong bg-bar px-2.5 py-1.5 text-note text-ink"
              >
                {["2022-26", "2023-27", "2024-28", "2025-29"].map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="mb-1.5 text-small text-muted">Run</div>
            <div className="flex gap-2">
              <select
                id="rag-speed"
                name="speed"
                aria-label="Speed"
                value={speed}
                onChange={(e) => setSpeed(e.target.value as "Slow" | "Normal" | "Fast")}
                className="w-24 rounded-control border border-line-strong bg-bar px-2 py-1.5 text-note text-ink"
              >
                <option value="Slow">Slow</option>
                <option value="Normal">Normal</option>
                <option value="Fast">Fast</option>
              </select>
              <select
                id="rag-mode"
                name="mode"
                aria-label="Mode"
                value={runMode}
                onChange={(e) => setRunMode(e.target.value as typeof runMode)}
                className="flex-1 rounded-control border border-line-strong bg-bar px-2 py-1.5 text-note text-ink"
              >
                <option value="Recorded">Recorded</option>
                <option value="Live">Live</option>
                <option value="Cache hit">Cache hit</option>
                <option value="Simulated failure">Simulated failure</option>
              </select>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleAskBoth}
                className="cursor-pointer rounded-control border border-shape px-2.5 py-1.5 text-note text-lit hover:bg-shape/15"
              >
                Replay
              </button>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setRunStep(0);
                setSelectedNode("qdrant");
              }}
              className="flex-1 cursor-pointer rounded-control border border-shape/70 py-1.5 text-note text-lit hover:bg-shape/15"
            >
              Load documents
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setEvalsOpen(true)}
              className="flex-1 cursor-pointer rounded-control border border-shape/70 py-1.5 text-note text-lit hover:bg-shape/15"
            >
              Evals
            </button>
          </div>

          <div>
            <div className="mb-1.5 text-small text-muted">Break a stage</div>
            <div className="flex gap-2">
              {Object.keys(RAG_BREAK_STAGES).map((key) => (
                <button
                  key={key}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setBreakKey(key);
                    setQuestion(RAG_BREAK_STAGES[key].question);
                    setRunStep(INDUSTRY_STEPS.length);
                    setIsPlaying(false);
                    onQuizChange({
                      mode: "poll",
                      label: "Your turn",
                      questions: [
                        {
                          question: "What breaks if we switch this stage off?",
                          explanation: "",
                          options: [
                            { label: "Nothing", correct: false },
                            { label: "The answer gets worse", correct: false },
                            { label: 'It says "I don\'t know"', correct: false },
                          ],
                        },
                      ],
                    });
                  }}
                  className={`flex-1 cursor-pointer rounded-control border py-1.5 text-note transition-colors ${
                    breakKey === key
                      ? "border-shape bg-shape/15 text-ink"
                      : "border-line-strong text-muted hover:text-ink"
                  }`}
                >
                  {key}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ["ocr", "OCR"],
                ["tags", "Tags"],
                ["filter", "Filter"],
                ["reranker", "Reranker"],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => toggleSwitch(k)}
                className={`cursor-pointer rounded-control border py-2 text-note font-medium transition-colors ${
                  switches[k]
                    ? "border-shape/70 bg-shape/12 text-ink"
                    : "border-[var(--v3-orange-shape)]/70 bg-[var(--v3-orange-shape)]/12 text-[var(--v3-orange)]"
                }`}
              >
                {lbl} {switches[k] ? "on" : "off"}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Evals Modal Dialog */}
      {evalsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-8 backdrop-blur-sm"
          onClick={() => setEvalsOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[68rem] rounded-panel border border-line-strong bg-panel p-7 shadow-panel"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <h3 className="v3-title">How often is the answer correct?</h3>
                <span className="text-note text-muted">15 questions, 3 runs each</span>
                <span className="rounded-control border border-shape px-2.5 py-0.5 text-note font-medium text-lit">
                  Provisional
                </span>
              </div>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setEvalsOpen(false)}
                className="cursor-pointer rounded-control border border-shape/70 px-3.5 py-1 text-note text-lit hover:bg-shape/15"
              >
                Close
              </button>
            </div>

            <div className="mt-5">
              <h4 className="mb-2 text-note font-medium text-ink">All 15 questions</h4>
              <div className="flex flex-col gap-2">
                {RAG_EVALS.all15.map((row) => (
                  <div key={row.label} className="grid grid-cols-[14rem_1fr_5rem] items-center gap-4 text-note">
                    <span className="font-medium">{row.label}</span>
                    <div className="h-4 overflow-hidden rounded-control bg-bar">
                      <div
                        className="h-full rounded-control"
                        style={{
                          width: `${row.pct}%`,
                          background:
                            row.color === "orange"
                              ? "var(--v3-orange-shape)"
                              : row.color === "cyan"
                              ? "var(--v3-cyan-shape)"
                              : "color-mix(in srgb, var(--v3-cyan-shape) 55%, var(--v3-panel))",
                        }}
                      />
                    </div>
                    <span className="text-right font-medium">{row.score}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <h4 className="mb-2 text-note font-medium text-ink">
                Only the 4 questions that depend on the batch
              </h4>
              <div className="flex flex-col gap-2">
                {RAG_EVALS.batch4.map((row, idx) => (
                  <div key={`${row.label}-${idx}`} className="grid grid-cols-[14rem_1fr_5rem] items-center gap-4 text-note">
                    <span>
                      <strong className="block">{row.label}</strong>
                      {row.sub && <span className="text-small text-muted">{row.sub}</span>}
                    </span>
                    <div className="h-4 overflow-hidden rounded-control bg-bar">
                      <div
                        className="h-full rounded-control"
                        style={{
                          width: `${row.pct}%`,
                          background:
                            row.color === "orange"
                              ? "var(--v3-orange-shape)"
                              : "var(--v3-cyan-shape)",
                        }}
                      />
                    </div>
                    <span className="text-right font-medium">{row.score}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <h4 className="mb-2 text-note font-medium text-ink">
                What each switch changes, on one chosen question
              </h4>
              <table className="w-full border-collapse text-left text-note">
                <thead>
                  <tr className="border-b border-line text-muted">
                    <th className="py-1.5 pr-3 font-normal">Switch</th>
                    <th className="py-1.5 pr-3 font-normal">Question</th>
                    <th className="py-1.5 pr-3 font-normal">Correct when on</th>
                    <th className="py-1.5 pr-3 font-normal">When off</th>
                    <th className="py-1.5 font-normal">What happens when off</th>
                  </tr>
                </thead>
                <tbody>
                  {RAG_EVALS.switches.map((row) => (
                    <tr key={row.sw} className="border-b border-line/60">
                      <td className="py-1.5 pr-3 font-medium">{row.sw}</td>
                      <td className="py-1.5 pr-3">{row.q}</td>
                      <td className="py-1.5 pr-3 font-medium">{row.on}</td>
                      <td className="py-1.5 pr-3 font-medium">{row.off}</td>
                      <td className="py-1.5">{row.what}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-4 text-small text-muted">
              Provisional, because a person has not checked 15 of the 15 expected answers yet.
              This is a small sample, measured on 26 Dec 2026 with the answer cache off.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
