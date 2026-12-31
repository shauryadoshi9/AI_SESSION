import { useEffect, useState } from "react";
import {
  RAG_BREAK_STAGES,
  RAG_EVALS,
  RAG_PRESETS,
  type QuizStripConfig,
} from "../../data/screensData";

interface RagScreenProps {
  onQuizChange: (quiz: QuizStripConfig) => void;
}

const NODE_INFO: Record<string, { title: string; group: string; body: string }> = {
  question: {
    title: "Question",
    group: "Industry RAG",
    body: "The text that travels through the whole system.",
  },
  embedding: {
    title: "Embedding",
    group: "Query",
    body: "Converts the text into a vector so similar meaning can be matched.",
  },
  qdrant: {
    title: "Qdrant",
    group: "Vector store",
    body: "Finds the chunks that match best. Recorded on 26 Dec 2026.",
  },
  llm: {
    title: "GPT-6 Luna",
    group: "Model",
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
    body: "If the exact question for the same batch was answered before, it skips every later step.",
  },
  filter: {
    title: "Batch filter",
    group: "Query",
    body: "Keeps only chunks matching the selected branch and batch before ranking.",
  },
  reranker: {
    title: "BGE reranker",
    group: "Query",
    body: "Scores candidate chunks carefully and pushes the most relevant pages to the top.",
  },
  context: {
    title: "Context",
    group: "Query",
    body: "Compact ordered context window sent to GPT-6 Luna with page citations attached.",
  },
  cite: {
    title: "Check and cite",
    group: "Industry RAG",
    body: "Verifies the answer stays grounded in the retrieved chunks and displays the exact source page.",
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

function IsoNode({
  id,
  label,
  x,
  y,
  active,
  selected,
  color = "var(--v3-cyan-shape)",
  onClick,
}: {
  id: string;
  label: string;
  x: number;
  y: number;
  active: boolean;
  selected: boolean;
  color?: string;
  onClick: (id: string) => void;
}) {
  const stroke = selected || active ? color : "var(--v3-line-strong)";
  const fill = selected || active ? `color-mix(in srgb, ${color} 18%, var(--v3-panel))` : "var(--v3-panel)";
  const isCylinder = id === "qdrant";

  return (
    <g className="cursor-pointer" onClick={() => onClick(id)}>
      {isCylinder ? (
        <g
          transform={`translate(${x}, ${y})`}
          style={active || selected ? { filter: `drop-shadow(0 0 8px ${color})` } : undefined}
        >
          <path
            d="M -20 -8 L -20 12 A 20 8 0 0 0 20 12 L 20 -8 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="2"
          />
          <ellipse cx="0" cy="-8" rx="20" ry="8" fill={fill} stroke={stroke} strokeWidth="2" />
          <ellipse cx="0" cy="-8" rx="8" ry="3.2" fill={active || selected ? color : "var(--v3-rose-shape)"} opacity="0.9" />
        </g>
      ) : (
        <g
          transform={`translate(${x}, ${y})`}
          style={active || selected ? { filter: `drop-shadow(0 0 8px ${color})` } : undefined}
        >
          <polygon
            points="0,-16 24,-4 0,8 -24,-4"
            fill={fill}
            stroke={stroke}
            strokeWidth="2"
          />
          <polygon
            points="-24,-4 0,8 0,16 -24,4"
            fill="var(--v3-bar)"
            stroke={stroke}
            strokeWidth="1.6"
          />
          <polygon
            points="24,-4 0,8 0,16 24,4"
            fill="var(--v3-panel)"
            stroke={stroke}
            strokeWidth="1.6"
          />
        </g>
      )}
      <text
        x={x}
        y={y + 34}
        textAnchor="middle"
        fill={active || selected ? "var(--v3-ink)" : "var(--v3-muted)"}
        fontSize="13.5"
        fontWeight={active || selected ? "500" : "400"}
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

  // Controls drawer states
  const [branch, setBranch] = useState<"IT" | "CE">("IT");
  const [batch, setBatch] = useState("2022-26");
  const [speed, setSpeed] = useState<"Slow" | "Normal" | "Fast">("Slow");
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
    setQuestion(next.question);
    setRunStep(0);
    setIsPlaying(false);
    setSelectedNode("question");
  };

  const handleAskBoth = () => {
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
  const normalActiveIdx = Math.min(runStep, NORMAL_STEPS.length);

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
      <div className="grid min-h-0 flex-1 grid-cols-[21rem_1fr_19rem] gap-4">
        {/* Left column: Active question + Normal / Industry answer cards */}
        <div className="flex min-h-0 flex-col gap-3">
          <h2 className="v3-title leading-snug text-ink">{question}</h2>

          {/* Normal RAG Card */}
          <section
            data-accent="orange"
            className="flex flex-1 flex-col rounded-card border border-shape/55 bg-panel/75 p-4"
          >
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="shrink-0 whitespace-nowrap text-lead font-medium text-lit">
                Normal RAG
              </h3>
              <span className="truncate text-small text-muted">
                No student, no source, no check
              </span>
            </div>
            <p className="mt-2.5 text-note leading-relaxed text-ink">
              {runStep === 0
                ? "Press Ask both, or Next step."
                : done || normalActiveIdx >= NORMAL_STEPS.length
                ? preset.normalAnswer
                : `Running: ${NODE_INFO[NORMAL_STEPS[normalActiveIdx - 1]]?.title ?? ""}…`}
            </p>
          </section>

          {/* Industry RAG Card */}
          <section
            data-accent="cyan"
            className="flex flex-1 flex-col rounded-card border border-shape/55 bg-panel/75 p-4"
          >
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="shrink-0 whitespace-nowrap text-lead font-medium text-lit">
                Industry RAG
              </h3>
              <span className="truncate text-small text-muted">
                Student: {branch} {batch}
              </span>
            </div>
            <p className="mt-2.5 text-note leading-relaxed text-ink">
              {runStep === 0
                ? "Press Ask both, or Next step."
                : done
                ? industryFinalAnswer
                : `Running: ${NODE_INFO[INDUSTRY_STEPS[Math.max(0, runStep - 1)]]?.title ?? ""}…`}
            </p>
            {done && (
              <p className="mt-auto pt-2 text-small font-medium text-lit">
                {preset.industrySource}
              </p>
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
              <span className="rounded-full border border-[var(--v3-amber-shape)]/60 bg-[var(--v3-amber-shape)]/10 px-2.5 py-0.5 text-[var(--v3-amber)]">
                {branch} {batch}
              </span>
              <span className="rounded-full border border-shape/60 bg-shape/10 px-2.5 py-0.5 text-lit">
                {speed}
              </span>
            </div>
          </div>

          {/* Normal pipeline box */}
          <div
            data-accent="orange"
            className="rounded-card border border-shape/40 bg-panel/65 px-4 py-2.5"
          >
            <div className="text-lead font-medium text-lit">Normal pipeline</div>
            <svg viewBox="0 0 600 98" className="mt-1 h-[6.2rem] w-full">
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
                      x1={n.x + 28}
                      y1={40}
                      x2={arr[i + 1].x - 28}
                      y2={40}
                      stroke={runStep > i ? "var(--v3-orange-shape)" : "var(--v3-line-strong)"}
                      strokeWidth="2"
                    />
                  )}
                  <IsoNode
                    id={n.id}
                    label={n.label}
                    x={n.x}
                    y={40}
                    active={runStep > i}
                    selected={selectedNode === n.id}
                    color="var(--v3-orange-shape)"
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
                      x1={n.x + 28}
                      y1={42}
                      x2={arr[i + 1].x - 28}
                      y2={42}
                      stroke="var(--v3-cyan-shape)"
                      strokeWidth="2"
                      opacity="0.7"
                    />
                  )}
                  <IsoNode
                    id={n.id}
                    label={n.label}
                    x={n.x}
                    y={42}
                    active={n.id === "qdrant" ? runStep >= 5 : true}
                    selected={selectedNode === n.id}
                    onClick={setSelectedNode}
                  />
                </g>
              ))}

              {/* Vertical links embedding -> Qdrant -> BGE reranker */}
              <line x1={346} y1={134} x2={388} y2={62} stroke={runStep >= 5 ? "var(--v3-cyan-shape)" : "var(--v3-line-strong)"} strokeWidth="2" />
              <line x1={420} y1={62} x2={462} y2={134} stroke={runStep >= 6 ? "var(--v3-cyan-shape)" : "var(--v3-line-strong)"} strokeWidth="2" />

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
                      x1={n.x + 24}
                      y1={146}
                      x2={arr[i + 1].x - 24}
                      y2={146}
                      stroke={runStep >= arr[i + 1].stepIdx ? "var(--v3-cyan-shape)" : "var(--v3-line-strong)"}
                      strokeWidth="2"
                    />
                  )}
                  <IsoNode
                    id={n.id}
                    label={n.label}
                    x={n.x}
                    y={146}
                    active={runStep >= n.stepIdx}
                    selected={selectedNode === n.id}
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

        {/* Right column: Stage Details Inspector */}
        <aside className="flex min-h-0 flex-col rounded-card border border-shape/45 bg-panel/75 p-4">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="v3-title text-lit">{info.title}</h3>
            <span className="text-small text-muted">{info.group}</span>
          </div>
          <p className="mt-2 text-note leading-snug text-ink">{info.body}</p>

          {selectedNode === "qdrant" ? (
            <div className="mt-4">
              <div className="text-small font-medium text-muted">
                Chunks from each file
              </div>
              <ul className="mt-2 flex flex-col gap-1.5 text-note">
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
          ) : (
            <p className="mt-3 text-note text-muted">
              {runStep === 0
                ? "Not reached yet."
                : done
                ? "Completed for this run. Click any node in the pipeline to inspect it."
                : "Active in current step…"}
            </p>
          )}
        </aside>
      </div>

      {/* Bottom Metrics Strip */}
      <div className="grid grid-cols-2 gap-4 rounded-card border border-line bg-panel/75 px-4 py-2 text-small">
        <div className="flex items-center justify-between gap-2 whitespace-nowrap">
          <span className="font-medium text-[var(--v3-orange)]">Normal</span>
          <span>Chunks sent <strong>{done ? preset.normalMetrics.chunks : "—"}</strong></span>
          <span>Tokens <strong>{done ? preset.normalMetrics.tokens : "—"}</strong></span>
          <span>Prompt cache <strong>{done ? preset.normalMetrics.cache : "—"}</strong></span>
          <span>Cost <strong>{done ? preset.normalMetrics.cost : "—"}</strong></span>
          <span>Real time <strong>{done ? preset.normalMetrics.time : "—"}</strong></span>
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
        <div className="v3-from absolute top-14 right-0 bottom-0 z-30 flex w-[22rem] flex-col gap-4 rounded-card border border-shape/60 bg-panel/98 p-5 shadow-panel backdrop-blur-md">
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
                className="flex-1 rounded-control border border-line-strong bg-bar px-2.5 py-1.5 text-note text-ink"
              >
                <option value="Slow">Slow</option>
                <option value="Normal">Normal</option>
                <option value="Fast">Fast</option>
              </select>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleAskBoth}
                className="cursor-pointer rounded-control border border-shape px-3 py-1.5 text-note text-lit hover:bg-shape/15"
              >
                Replay
              </button>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setSelectedNode("qdrant")}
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
