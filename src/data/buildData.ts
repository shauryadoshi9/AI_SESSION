export type Accent = "cyan" | "green" | "violet" | "amber" | "rose" | "orange";

export interface NavScreen {
  id: string;
  num: string;
  path: string;
  label: string;
  title: string;
  accent: Accent;
}

export const NAV_SCREENS: NavScreen[] = [
  { id: "welcome", num: "01", path: "/welcome", label: "Welcome", title: "Welcome", accent: "cyan" },
  { id: "ask", num: "02", path: "/ask", label: "Ask better", title: "Ask better: prompt and context", accent: "cyan" },
  { id: "research", num: "03", path: "/research", label: "Research", title: "Research with Elicit", accent: "green" },
  { id: "present", num: "04", path: "/present", label: "Slides", title: "Presentations with Gamma", accent: "violet" },
  { id: "study", num: "05", path: "/study", label: "Study", title: "Study with Gemini Notebook", accent: "amber" },
  { id: "build", num: "06", path: "/build", label: "Build", title: "Build it: plain prompt vs skills", accent: "orange" },
  { id: "rag", num: "07", path: "/rag", label: "RAG", title: "Normal RAG vs Industry RAG", accent: "cyan" },
  { id: "jobs", num: "08", path: "/jobs", label: "Jobs", title: "Apply for jobs with Tsenta", accent: "rose" },
  { id: "takeaway", num: "09", path: "/takeaway", label: "Takeaway", title: "Your next 7 days", accent: "green" },
];

export const PASSCODE = "Niral@brij";

export const PLAIN_PROMPT = "Make a quiz app for my subjects.";

export const PLAIN_RISKS = [
  "It never asked what you need.",
  "There is no plan to check.",
  "It may use old documentation.",
  "Nobody tested it.",
] as const;

export interface ToolItem {
  name: string;
  badge?: string;
  description: string;
}

export interface SkillStage {
  step: 1 | 2 | 3 | 4;
  title: string;
  shortTools: string;
  accent: Accent;
  tools: ToolItem[];
  prompt: string;
  result: string;
  why: string;
  projectorLabels: string[];
}

export const SKILL_STAGES: SkillStage[] = [
  {
    step: 1,
    title: "Plan",
    shortTools: "Superpowers, Archify",
    accent: "cyan",
    tools: [
      { name: "Superpowers", description: "asks questions, then writes the plan" },
      { name: "Archify", description: "draws the plan as a diagram" },
    ],
    prompt:
      "I want to build a quiz app for any college subject. Each subject has its own question file. Show the score and the reason for each answer. It must work on a phone and need no API key. Ask me your questions first. Then write a plan in small steps, each with a check. Do not write code until I approve.",
    result: "A plan I can read and change.",
    why: "Changing a plan is easier than changing an app.",
    projectorLabels: ["Superpowers", "Archify"],
  },
  {
    step: 2,
    title: "Build",
    shortTools: "Context7, Frontend Design, Ponytail",
    accent: "orange",
    tools: [
      { name: "Context7", badge: "MCP", description: "gives the AI current documentation" },
      { name: "Frontend Design", description: "gives the app its own look" },
      { name: "Ponytail", description: "writes only the code you need" },
    ],
    prompt: "Build step 1 of the plan only. Then stop.",
    result: "One small feature that works.",
    why: "Small steps are easy to check and undo.",
    projectorLabels: ["Context7", "Frontend Design", "Ponytail"],
  },
  {
    step: 3,
    title: "Check",
    shortTools: "Playwright, Superpowers, Ponytail review",
    accent: "green",
    tools: [
      { name: "Playwright", description: "opens the app and clicks like a user" },
      { name: "Superpowers", description: "runs the tests" },
      { name: "Ponytail review", description: "finds bugs and extra code" },
    ],
    prompt:
      "Test this feature in the browser. If it fails, fix it and test again. Stop after 3 tries and tell me why.",
    result: "A feature that passed its checks.",
    why: "Code can look right and still fail.",
    projectorLabels: ["Playwright", "Superpowers", "Ponytail review"],
  },
  {
    step: 4,
    title: "Grow",
    shortTools: "Graphify, Skill Creator",
    accent: "violet",
    tools: [
      { name: "Graphify", description: "maps the code, so the AI reads less" },
      { name: "Skill Creator", description: "saves your own rules as a skill" },
    ],
    prompt:
      "Save our fixed rules in AGENTS.md and our progress in PLAN.md. Then stop, so I can start a new chat.",
    result: "Two short files the next chat can read.",
    why: "Less to read means better use of context.",
    projectorLabels: ["Graphify", "Skill Creator"],
  },
];

export const GLOSSARY_ITEMS = [
  { term: "Skill", text: "instructions you write once and reuse." },
  { term: "MCP", text: "connects AI to other tools." },
  { term: "Agent", text: "AI that plans and does the steps." },
] as const;

export const SUMMARY_ITEMS = [
  { term: "Any field", text: "save your own rules as a skill." },
  { term: "Commerce", text: "GST rules." },
  { term: "Civil", text: "IS codes." },
  { term: "Pharmacy", text: "storage rules." },
] as const;

export interface SetupRow {
  tool?: string;
  prefix?: string;
  command: string;
  suffix?: string;
  copyText: string;
}

export interface SetupGroup {
  stage: string;
  accent: Accent;
  rows: SetupRow[];
}

export const SETUP_GROUPS: SetupGroup[] = [
  {
    stage: "Plan",
    accent: "cyan",
    rows: [
      {
        tool: "Superpowers",
        command: "agy plugin install https://github.com/obra/superpowers",
        copyText: "agy plugin install https://github.com/obra/superpowers",
      },
      {
        tool: "Archify",
        command: "npx skills add https://archify.si --skill archify -a antigravity -g",
        copyText: "npx skills add https://archify.si --skill archify -a antigravity -g",
      },
    ],
  },
  {
    stage: "Build",
    accent: "orange",
    rows: [
      {
        tool: "Context7",
        prefix: "in Antigravity's MCP settings, add ",
        command: "https://mcp.context7.com/mcp",
        suffix: " with your own free key",
        copyText: "https://mcp.context7.com/mcp",
      },
      {
        tool: "Frontend Design",
        command: "npx skills add anthropics/skills --skill frontend-design -a antigravity -g",
        copyText: "npx skills add anthropics/skills --skill frontend-design -a antigravity -g",
      },
      {
        tool: "Ponytail",
        command: "agy plugin install https://github.com/DietrichGebert/ponytail",
        copyText: "agy plugin install https://github.com/DietrichGebert/ponytail",
      },
    ],
  },
  {
    stage: "Check",
    accent: "green",
    rows: [
      {
        tool: "Playwright",
        command: "npm install -g @playwright/cli@latest",
        copyText: "npm install -g @playwright/cli@latest",
      },
      {
        prefix: "then: ",
        command: "playwright-cli install --skills=agents --global",
        copyText: "playwright-cli install --skills=agents --global",
      },
    ],
  },
  {
    stage: "Grow",
    accent: "violet",
    rows: [
      {
        tool: "Graphify",
        command: "uv tool install graphifyy",
        copyText: "uv tool install graphifyy",
      },
      {
        prefix: "then: ",
        command: "graphify antigravity install",
        copyText: "graphify antigravity install",
      },
      {
        tool: "Skill Creator",
        command: "npx skills add anthropics/skills --skill skill-creator -a antigravity -g",
        copyText: "npx skills add anthropics/skills --skill skill-creator -a antigravity -g",
      },
    ],
  },
];

export const QUIZ_DATA = {
  label: "Quick quiz",
  question: "What should the AI do first on a new project?",
  hint: "Q: show the answer",
  explanation: "A wrong plan costs more to fix than a wrong line.",
  options: [
    { label: "Write code", correct: false },
    { label: "Ask questions and plan", correct: true },
    { label: "Choose colours", correct: false },
  ],
} as const;
