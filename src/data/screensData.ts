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
  batch: string;
  question: string;
  normalAnswer: string;
  normalTruncated?: string;
  industryAnswer: string;
  industrySource?: string;
  industryExactWords?: string;
  industryBadge?: string;
  checkResult: string;
  normalMetrics: { chunks: string; tokens: string; cache: string; cost: string; time: string };
  industryMetrics: { chunks: string; tokens: string; cache: string; cost: string; time: string };
  quiz: QuizStripConfig;
}

export const RAG_PRESETS: RagPreset[] = [
  {
    id: "sem3",
    label: "Sem 3",
    batch: "IT 2022-26",
    question: "How many credits are there in sem 3?",
    normalAnswer:
      "Semester III has 22 credits in the 2022–26 syllabus and 22 credits in the 2025–29 syllabus.",
    industryAnswer: "Semester 3 has 27 credits (IT syllabus 2022-26, page 3).",
    industrySource: "Source: IT syllabus 2022-26, page 3",
    industryExactWords: 'Exact words: “Semester total: 27 credits, 800 marks.”',
    checkResult: "Passed: 1 citation, and every number is in a cited chunk",
    normalMetrics: { chunks: "4", tokens: "1,698", cache: "0", cost: "$0.00022", time: "2.1 s" },
    industryMetrics: { chunks: "4", tokens: "2,249", cache: "1,642", cost: "$0.00010", time: "3.7 s" },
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
    batch: "IT 2025-29",
    question: "How many total credits are in Semester I?",
    normalAnswer:
      "The context doesn’t show the complete Semester I credit total, so I can’t determine it from the provided information.",
    industryAnswer: "Semester 1 has 20.5 credits in the IT syllabus 2025-29, page 2.",
    industrySource: "Source: IT syllabus 2025-29, page 2",
    industryExactWords: 'Exact words: “Semester total: 20.5 credits, 600 marks.”',
    checkResult: "Passed: 1 citation, and every number is in a cited chunk",
    normalMetrics: { chunks: "4", tokens: "1,681", cache: "1,642", cost: "$0.00003", time: "2.1 s" },
    industryMetrics: { chunks: "4", tokens: "2,245", cache: "1,642", cost: "$0.00010", time: "4.1 s" },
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
    batch: "IT 2025-29",
    question: "What is the punishment if I am caught copying in an exam?",
    normalTruncated:
      "The provided syllabus context does not specify the punishment for copying in an exam. Check DDU’s examination rules or ask the university",
    normalAnswer:
      "The provided syllabus context does not specify the punishment for copying in an exam. Check DDU’s examination rules or ask the university administration for the applicable penalty.",
    industryAnswer:
      'The punishment is "To cancel the result in all subject examination in their respective Heads ,& not to permit in the ensuing examination for it" (Punitive action against unfair means in examinations, rule a).',
    industrySource: "Source: Punitive action against unfair means in examinations, page 1, rule a",
    checkResult: "Passed: 1 citation, and every number is in a cited chunk",
    normalMetrics: { chunks: "4", tokens: "1,701", cache: "1,650", cost: "$0.00003", time: "2.3 s" },
    industryMetrics: { chunks: "4", tokens: "2,296", cache: "1,642", cost: "$0.00012", time: "3.5 s" },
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
    batch: "IT 2025-29",
    question: "What is the library fine per day?",
    normalAnswer: "The context does not specify the library fine per day.",
    industryAnswer:
      "I don't know. I could not find this in the documents I have. Please ask your department office.",
    industryBadge: "Not in the documents",
    checkResult: "Nothing to check, because it did not give an answer",
    normalMetrics: { chunks: "4", tokens: "1,315", cache: "0", cost: "$0.00017", time: "2.0 s" },
    industryMetrics: { chunks: "4", tokens: "2,506", cache: "1,642", cost: "$0.00011", time: "3.0 s" },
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
    batch: "IT 2024-28",
    question: "How many total credits are in Semester I?",
    normalAnswer:
      "The context doesn’t show the complete Semester I credit total, so I can’t determine it from the provided information.",
    industryAnswer:
      "I don't have the syllabus for IT 2024-28. The only syllabuses I have are IT 2022-26 and IT 2025-29. Please ask your department office.",
    industryBadge: "Syllabus not loaded",
    checkResult: "Nothing to check, because it did not give an answer",
    normalMetrics: { chunks: "4", tokens: "1,681", cache: "1,642", cost: "$0.00003", time: "1.9 s" },
    industryMetrics: { chunks: "4", tokens: "2,090", cache: "1,642", cost: "$0.00007", time: "2.8 s" },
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

export const QDRANT_CANDIDATES = [
  { rank: 1, title: "Semester 3 table", meta: "2022-26, page 3" },
  { rank: 2, title: "Full Stack Development", meta: "2022-26, page 111" },
  { rank: 3, title: "Professional Elective Course - 3", meta: "2022-26, page 84" },
  { rank: 4, title: "Exam rule f", meta: "page 1" },
  { rank: 5, title: "Semester 7 table", meta: "2022-26, page 5" },
  { rank: 6, title: "Semester 2 table", meta: "2022-26, page 2" },
  { rank: 7, title: "Exam rule e", meta: "page 1" },
  { rank: 8, title: "Communication Systems", meta: "2022-26, page 3" },
];

export const RERANKER_KEPT = [
  { title: "Semester 3 table", search: 1, rerank: 1, combined: 1, score: "0.7232" },
  { title: "Professional Elective Course - 3", search: 3, rerank: 5, combined: 2, score: "0.1538" },
  { title: "Semester 2 table", search: 6, rerank: 4, combined: 3, score: "0.1603" },
  { title: "Semester 7 table", search: 5, rerank: 8, combined: 4, score: "0.0851" },
];

export const RERANKER_DROPPED = [
  { title: "Semester 4 table", search: 13, rerank: 2, combined: 5, score: "0.2376" },
  { title: "Full Stack Development", search: 2, rerank: 16, combined: 6, score: "0.0129" },
  { title: "Semester 1 table", search: 16, rerank: 3, combined: 7, score: "0.1987" },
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
