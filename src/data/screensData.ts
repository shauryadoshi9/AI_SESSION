import type { Accent } from "./buildData";

export interface QuizQuestion {
  prefix?: string;
  question: string;
  explanation: string;
  options: { label: string; correct: boolean }[];
}

export interface QuizStripConfig {
  mode: "quiz" | "poll";
  label: string;
  questions: QuizQuestion[];
}

// --- 01 /welcome ---
export const WELCOME_QUIZ: QuizStripConfig = {
  mode: "poll",
  label: "Your turn",
  questions: [
    {
      question: "What do you use AI for most?",
      explanation: "",
      options: [
        { label: "Study", correct: false },
        { label: "Code", correct: false },
        { label: "Everything", correct: false },
      ],
    },
  ],
};

export const WELCOME_SPEAKERS = [
  {
    name: "Niral Patel",
    role: "Senior AI Engineer",
    org: "Bytes Technolabs",
    initials: "NP",
    bg: "#f07c2e",
  },
  {
    name: "Brijesh",
    role: "iGenerate",
    org: "",
    initials: "BR",
    bg: "#5b7c68",
  },
] as const;

export const WELCOME_ARCS: {
  num: string;
  label: string;
  accent: Accent;
  callout?: { title: string; subtitle: string; corner: "tr" | "br" | "bl" | "tl" };
}[] = [
  {
    num: "02",
    label: "Ask better",
    accent: "cyan",
    callout: { title: "Ask better", subtitle: "Prompts that work", corner: "tr" },
  },
  { num: "03", label: "Research", accent: "green" },
  { num: "04", label: "Slides", accent: "violet" },
  {
    num: "05",
    label: "Study",
    accent: "amber",
    callout: { title: "Study", subtitle: "A study notebook", corner: "br" },
  },
  {
    num: "06",
    label: "Build",
    accent: "orange",
    callout: { title: "Build", subtitle: "A way to build apps", corner: "bl" },
  },
  { num: "07", label: "RAG", accent: "cyan" },
  {
    num: "08",
    label: "Jobs",
    accent: "rose",
    callout: { title: "Jobs", subtitle: "A stronger resume", corner: "tl" },
  },
  { num: "09", label: "Takeaway", accent: "green" },
];

// --- 02 /ask ---
export interface AskExample {
  id: "presentation" | "app";
  label: string;
  weak: string;
  parts: { label: string; text: string }[];
}

export const ASK_EXAMPLES: AskExample[] = [
  {
    id: "presentation",
    label: "Presentation",
    weak: "Make a presentation on normalisation.",
    parts: [
      { label: "Goal", text: "Make a presentation on normalisation" },
      { label: "Who it is for", text: "for 2nd-year students." },
      { label: "Material", text: "Use only my notes." },
      { label: "Format", text: "8 slides, one idea per slide." },
      { label: "Check", text: "Mark anything you are unsure about." },
    ],
  },
  {
    id: "app",
    label: "App",
    weak: "Make a quiz app.",
    parts: [
      { label: "Goal", text: "Build a quiz app" },
      { label: "Who it is for", text: "for students of any subject." },
      { label: "Material", text: "Each subject has its own question file." },
      { label: "Format", text: "One page that works on a phone." },
      { label: "Check", text: "Ask me your questions first, then show me a plan." },
    ],
  },
];

export const CONTEXT_HABITS = [
  {
    num: 1,
    title: "One chat for one topic",
    detail: "Start a new one when the topic changes.",
  },
  {
    num: 2,
    title: "Give only what is needed",
    detail: "One unit, not the whole book.",
  },
  {
    num: 3,
    title: "Save a summary",
    detail: "Then start fresh with it.",
  },
  {
    num: 4,
    title: "Keep fixed rules in one place",
    detail: "A project or an AGENTS.md file.",
  },
] as const;

export const ASK_QUIZ: QuizStripConfig = {
  mode: "quiz",
  label: "Quick quiz",
  questions: [
    {
      question: "You got a vague answer. What do you fix first?",
      explanation: "A clearer request usually helps more than a new tool.",
      options: [
        { label: "The model", correct: false },
        { label: "The prompt and context", correct: true },
        { label: "The app", correct: false },
      ],
    },
  ],
};

// --- 03 /research, 04 /present, 05 /study, 08 /jobs ---
export interface ToolScreenData {
  id: "research" | "present" | "study" | "jobs";
  accent: Accent;
  purpose: string;
  steps: { title: string; detail: string }[];
  flowNodes: string[];
  prompt: string;
  promptBadge?: string;
  freePlan: string;
  checkedDate: string;
  watchOut: string;
  visualKind: "elicit" | "gamma" | "notebook" | "orbital";
  quiz: QuizStripConfig;
}

export const TOOL_SCREENS: Record<ToolScreenData["id"], ToolScreenData> = {
  research: {
    id: "research",
    accent: "green",
    purpose: "Find real papers and check them yourself.",
    steps: [
      { title: "Ask a full question", detail: "Not just keywords." },
      { title: "Pick 3 to 5 papers", detail: "Read the summaries first." },
      { title: "Question a paper", detail: "How many people? What are its limits?" },
      { title: "Open it and check", detail: "Find the claim in the paper itself." },
    ],
    flowNodes: ["Question", "Papers", "Questions to a paper", "Checked claim"],
    prompt: "Does spaced repetition improve exam results for university students?",
    freePlan: "The research agent has a monthly limit. Export is paid.",
    checkedDate: "Checked 29 December 2026",
    watchOut: "Never cite a paper you have not opened.",
    visualKind: "elicit",
    quiz: {
      mode: "quiz",
      label: "Quick quiz",
      questions: [
        {
          question: "An AI summary looks perfect. What do you do before citing it?",
          explanation: "A summary can miss or change a detail.",
          options: [
            { label: "Cite it", correct: false },
            { label: "Open the paper", correct: true },
            { label: "Ask another AI", correct: false },
          ],
        },
      ],
    },
  },
  present: {
    id: "present",
    accent: "violet",
    purpose: "Turn your outline into slides.",
    steps: [
      { title: "Write the outline first", detail: "Use Gemini or ChatGPT." },
      { title: "Paste it into Gamma", detail: "One idea per slide." },
      { title: "Fix the facts and words", detail: "Make it sound like you." },
      { title: "Export and practise", detail: "PDF or PowerPoint." },
    ],
    flowNodes: ["Outline", "Slides", "Your edits", "Export"],
    prompt:
      "Make 8 slides on normalisation for 2nd-year students from this outline. One idea per slide. Do not add new facts.",
    freePlan: "400 credits, once. Up to 10 slides per prompt.",
    checkedDate: "Checked 29 December 2026",
    watchOut: "Credits do not refill, so prepare the outline first.",
    visualKind: "gamma",
    quiz: {
      mode: "quiz",
      label: "Quick quiz",
      questions: [
        {
          question: "What should be ready before you open Gamma?",
          explanation: "Free credits do not refill.",
          options: [
            { label: "The theme", correct: false },
            { label: "The images", correct: false },
            { label: "The outline", correct: true },
          ],
        },
      ],
    },
  },
  study: {
    id: "study",
    accent: "amber",
    purpose: "Learn from your own notes, then test yourself.",
    steps: [
      { title: "Add one unit and its syllabus", detail: "Any subject." },
      { title: "Ask for a simple explanation", detail: "Using only your notes." },
      { title: "Take a 10-question quiz", detail: "Before you feel ready." },
      { title: "Learn from wrong answers", detail: "Ask where each one is in your notes." },
    ],
    flowNodes: ["Notes", "Explanation", "Quiz", "Weak topics"],
    prompt:
      "Explain this topic using only my notes, with a simple example. Then show me where it is in my notes.",
    freePlan: "100 notebooks, with 50 sources in each. Daily limits apply.",
    checkedDate: "Checked 29 December 2026",
    watchOut: "Upload only material you are allowed to use.",
    visualKind: "notebook",
    quiz: {
      mode: "quiz",
      label: "Quick quiz",
      questions: [
        {
          prefix: "DBMS:",
          question: "Which normal form removes transitive dependency?",
          explanation: "In 3NF, non-key columns depend only on a key.",
          options: [
            { label: "1NF", correct: false },
            { label: "2NF", correct: false },
            { label: "3NF", correct: true },
          ],
        },
        {
          prefix: "Data Structures:",
          question: "Which one works last in, first out?",
          explanation: "The last item pushed is the first one popped.",
          options: [
            { label: "Queue", correct: false },
            { label: "Stack", correct: true },
            { label: "Linked list", correct: false },
          ],
        },
        {
          prefix: "Operating Systems:",
          question: "Which is NOT a condition for deadlock?",
          explanation: "The real condition is NO preemption.",
          options: [
            { label: "Mutual exclusion", correct: false },
            { label: "Hold and wait", correct: false },
            { label: "Preemption", correct: true },
          ],
        },
        {
          prefix: "Computer Networks:",
          question: "Which one sets up a connection first?",
          explanation: "TCP uses a three-way handshake.",
          options: [
            { label: "UDP", correct: false },
            { label: "TCP", correct: true },
            { label: "IP", correct: false },
          ],
        },
      ],
    },
  },
  jobs: {
    id: "jobs",
    accent: "rose",
    purpose: "Match your resume to a job, then practise.",
    steps: [
      { title: "Compare first", detail: "Your resume against the job post, in Gemini." },
      { title: "Let Tsenta tailor it", detail: "Choose the jobs yourself." },
      { title: "Review every line", detail: "Remove anything that is not true." },
      { title: "Apply, then practise", detail: "Do a mock interview in Gemini." },
    ],
    flowNodes: [
      "Resume and job post",
      "Tailored resume",
      "Your review",
      "Apply and practise",
    ],
    prompt:
      "Compare my resume with this job post. List what matches, what is missing, and 3 lines to improve. Do not invent any skill or number.",
    promptBadge: "For Gemini",
    freePlan: "25 applications in total, no card needed. Paid after that.",
    checkedDate: "Checked 29 December 2026",
    watchOut: "Check that it covers jobs in India. Connecting your email is optional.",
    visualKind: "orbital",
    quiz: {
      mode: "quiz",
      label: "Quick quiz",
      questions: [
        {
          question: "AI added a skill you don't have to your resume. What now?",
          explanation: "You must be able to explain every line.",
          options: [
            { label: "Keep it", correct: false },
            { label: "Remove it", correct: true },
            { label: "Hope nobody asks", correct: false },
          ],
        },
      ],
    },
  },
};

// --- 07 /rag ---
export interface RagPreset {
  id: string;
  label: string;
  question: string;
  normalAnswer: string;
  industryAnswer: string;
  industrySource: string;
  normalMetrics: { chunks: string; tokens: string; cache: string; cost: string; time: string };
  industryMetrics: { chunks: string; tokens: string; cache: string; cost: string; time: string };
  quiz: QuizStripConfig;
}

export const RAG_PRESETS: RagPreset[] = [
  {
    id: "sem3",
    label: "Sem 3",
    question: "How many credits are there in sem 3?",
    normalAnswer:
      "Semester 3 has 24 credits (pulled from mixed chunks across both the 2022-26 and 2025-29 syllabus PDFs with no source tag).",
    industryAnswer:
      "For your batch, Semester III has 24 total credits across core theory, lab, and seminar courses.",
    industrySource: "Source: IT syllabus 2022-26, Semester III table (p. 11)",
    normalMetrics: { chunks: "4", tokens: "1,840", cache: "0%", cost: "$0.0012", time: "2.1 s" },
    industryMetrics: { chunks: "5", tokens: "1,520", cache: "68%", cost: "$0.0006", time: "3.7 s" },
    quiz: {
      mode: "quiz",
      label: "Quick quiz",
      questions: [
        {
          question: "Two different answers. Which one should you trust?",
          explanation: "You can open the page and check it.",
          options: [
            { label: "The faster one", correct: false },
            { label: "The one that shows its source", correct: true },
            { label: "The longer one", correct: false },
          ],
        },
      ],
    },
  },
  {
    id: "sem1",
    label: "Semester I",
    question: "How many total credits are in Semester I?",
    normalAnswer:
      "Semester I has 20 credits (or 22 credits — two conflicting totals appeared without batch tags).",
    industryAnswer:
      "Filtered strictly to your selected batch before ranking, the exact Semester I total is returned with its page citation.",
    industrySource: "Source: Batch-filtered syllabus PDF, Semester I summary",
    normalMetrics: { chunks: "4", tokens: "1,910", cache: "0%", cost: "$0.0013", time: "2.4 s" },
    industryMetrics: { chunks: "4", tokens: "1,380", cache: "74%", cost: "$0.0005", time: "3.1 s" },
    quiz: {
      mode: "poll",
      label: "Your turn",
      questions: [
        {
          question: "Normal RAG struggled. What went wrong first?",
          explanation: "",
          options: [
            { label: "The model", correct: false },
            { label: "The search", correct: false },
            { label: "The data", correct: false },
          ],
        },
      ],
    },
  },
  {
    id: "copying",
    label: "Copying",
    question: "What is the punishment if I am caught copying in an exam?",
    normalAnswer:
      "I don't know. (The punitive action notice is a scanned PDF, so without OCR the text was empty.)",
    industryAnswer:
      "Depending on severity, penalties range from cancellation of the paper to debarment from future examinations under DDU rules.",
    industrySource: "Source: Punitive action against unfair means (OCR, p. 1)",
    normalMetrics: { chunks: "4", tokens: "1,120", cache: "0%", cost: "$0.0008", time: "1.9 s" },
    industryMetrics: { chunks: "5", tokens: "1,640", cache: "52%", cost: "$0.0007", time: "3.4 s" },
    quiz: {
      mode: "poll",
      label: "Your turn",
      questions: [
        {
          question: "Normal RAG struggled. What went wrong first?",
          explanation: "",
          options: [
            { label: "The model", correct: false },
            { label: "The search", correct: false },
            { label: "The data", correct: false },
          ],
        },
      ],
    },
  },
  {
    id: "library",
    label: "Library fine",
    question: "What is the late return fine at the DDU library?",
    normalAnswer: "I don't know. The loaded documents do not specify the exact library fine amount.",
    industryAnswer:
      "I don't know. The loaded Library document does not state a specific late-return fine rate.",
    industrySource: "Checked: Library.pdf — no matching citation",
    normalMetrics: { chunks: "4", tokens: "980", cache: "0%", cost: "$0.0007", time: "1.7 s" },
    industryMetrics: { chunks: "3", tokens: "890", cache: "60%", cost: "$0.0004", time: "2.2 s" },
    quiz: {
      mode: "poll",
      label: "Your turn",
      questions: [
        {
          question: "Both say they don't know. Is that a good answer?",
          explanation: "",
          options: [
            { label: "Yes", correct: false },
            { label: "No", correct: false },
          ],
        },
      ],
    },
  },
  {
    id: "batch",
    label: "Batch not loaded",
    question: "What are the electives for my batch?",
    normalAnswer:
      "Returns electives from another batch silently without noticing your batch isn't loaded.",
    industryAnswer:
      "Documents for your selected batch are not loaded yet. Please choose a loaded batch or load its syllabus first.",
    industrySource: "Filter check: 0 matching documents for batch",
    normalMetrics: { chunks: "4", tokens: "1,760", cache: "0%", cost: "$0.0012", time: "2.0 s" },
    industryMetrics: { chunks: "0", tokens: "140", cache: "0%", cost: "$0.0001", time: "0.4 s" },
    quiz: {
      mode: "poll",
      label: "Your turn",
      questions: [
        {
          question: "Normal RAG struggled. What went wrong first?",
          explanation: "",
          options: [
            { label: "The model", correct: false },
            { label: "The search", correct: false },
            { label: "The data", correct: false },
          ],
        },
      ],
    },
  },
];

export const RAG_BREAK_STAGES: Record<
  string,
  { question: string; offSwitch: "filter" | "reranker"; onNote: string; offNote: string }
> = {
  Microprocessor: {
    question: "In which semester do we study Microprocessor Programming and Interfacing?",
    offSwitch: "filter",
    onNote: "Found accurately in the batch-filtered syllabus (4 of 4).",
    offNote: "Without batch filter it usually says \"I don't know\" (1 of 5).",
  },
  Workshop: {
    question: "What experiments do we do in Software Workshop?",
    offSwitch: "reranker",
    onNote: "Reranker lifts the exact Software Workshop page to the top (5 of 5).",
    offNote: "Without reranker the right chunk falls below the cutoff (0 of 5).",
  },
};

export const RAG_EVALS = {
  all15: [
    { label: "Normal RAG", score: "18 of 45", pct: 40, color: "orange" as const },
    { label: "Industry RAG", score: "45 of 45", pct: 100, color: "cyan" as const },
    { label: "Industry, filter off", score: "42 of 45", pct: 93, color: "teal" as const },
    { label: "Industry, reranker off", score: "42 of 45", pct: 93, color: "teal" as const },
  ],
  batch4: [
    { label: "Normal RAG", sub: "", score: "0 of 12", pct: 0, color: "orange" as const },
    {
      label: "Normal RAG",
      sub: "with the batch in the question",
      score: "12 of 12",
      pct: 100,
      color: "orange" as const,
    },
    { label: "Industry RAG", sub: "", score: "12 of 12", pct: 100, color: "cyan" as const },
  ],
  switches: [
    {
      sw: "OCR",
      q: "What is the punishment if I am caught copying in an exam?",
      on: "5 of 5",
      off: "0 of 5",
      what: 'It says "I don\'t know"',
    },
    {
      sw: "Tags",
      q: "How many total credits are in Semester I?",
      on: "5 of 5",
      off: "0 of 5",
      what: "Two totals, and no way to choose",
    },
    {
      sw: "Filter",
      q: "In which semester do we study Microprocessor Programming and Interfacing?",
      on: "4 of 4",
      off: "1 of 5",
      what: 'It usually says "I don\'t know"',
    },
    {
      sw: "Reranker",
      q: "What experiments do we do in Software Workshop?",
      on: "5 of 5",
      off: "0 of 5",
      what: 'It says "I don\'t know"',
    },
  ],
};

// --- 09 /takeaway ---
export const TAKEAWAY_DAYS = [
  "Rewrite one weak prompt.",
  "Make a notebook for one subject.",
  "Take its 10-question quiz.",
  "Find 3 papers and open them.",
  "Install Antigravity and Superpowers.",
  "Plan one small app.",
  "Improve your resume.",
] as const;

export const TAKEAWAY_RULES = [
  "Check the answer.",
  "Keep private data out.",
  "Follow your college's rules.",
] as const;

export const TAKEAWAY_QUIZ: QuizStripConfig = {
  mode: "poll",
  label: "Your turn",
  questions: [
    {
      question: "What will you try tonight?",
      explanation: "",
      options: [
        { label: "A notebook", correct: false },
        { label: "A small app", correct: false },
        { label: "My resume", correct: false },
      ],
    },
  ],
};

// Opening Projector beats for all 8 other routes
export const ROUTE_PROJECTOR_LINES: Record<string, string[]> = {
  welcome: [
    "Learn it. Build it. Get the job.",
    "Effective Utilization of Generative AI in Real-World Applications",
    "Niral Patel — Senior AI Engineer, Bytes Technolabs",
    "Brijesh — iGenerate",
    "Learn",
    "Build",
    "Understand AI",
    "Get hired",
  ],
  ask: [
    "Prompt: how you ask",
    "Make a presentation on normalisation.",
    "Goal · Who it is for · Material · Format · Check",
    "Context: what the AI can see",
    "One chat for one topic",
    "Give only what is needed",
    "Save a summary",
    "Keep fixed rules in one place",
  ],
  research: [
    "Find real papers and check them yourself.",
    "Ask a full question",
    "Pick 3 to 5 papers",
    "Question a paper",
    "Open it and check",
    "Never cite a paper you have not opened.",
  ],
  present: [
    "Turn your outline into slides.",
    "Write the outline first",
    "Paste it into Gamma",
    "Fix the facts and words",
    "Export and practise",
    "Credits do not refill, so prepare the outline first.",
  ],
  study: [
    "Learn from your own notes, then test yourself.",
    "Add one unit and its syllabus",
    "Ask for a simple explanation",
    "Take a 10-question quiz",
    "Learn from wrong answers",
  ],
  rag: [
    "Normal RAG vs Industry RAG",
    "No student, no source, no check.",
    "OCR · Chunk and tag · Batch filter · BGE reranker · Check and cite",
    "Two different answers. Which one should you trust?",
    "The one that shows its source.",
  ],
  jobs: [
    "Match your resume to a job, then practise.",
    "Compare first",
    "Let Tsenta tailor it",
    "Review every line",
    "Apply, then practise",
    "You must be able to explain every line.",
  ],
  takeaway: [
    "One small step a day.",
    ...TAKEAWAY_DAYS,
    "Check the answer. Keep private data out. Follow your college's rules.",
  ],
};
