import { useCallback, useEffect, useState } from "react";
import { Header } from "./components/Header";
import { ParticleTree } from "./components/ParticleTree";
import { PlainTab } from "./components/PlainTab";
import { ProjectorStage, PROJECTOR_TOTAL_BEATS } from "./components/ProjectorStage";
import { QuizStrip } from "./components/QuizStrip";
import { AskScreen } from "./components/screens/AskScreen";
import { RagScreen } from "./components/screens/RagScreen";
import { TakeawayScreen } from "./components/screens/TakeawayScreen";
import { ToolScreen } from "./components/screens/ToolScreen";
import { WelcomeScreen } from "./components/screens/WelcomeScreen";
import { SetupTab } from "./components/SetupTab";
import { SkillsTab } from "./components/SkillsTab";
import { UnlockScreen } from "./components/UnlockScreen";
import { NAV_SCREENS, QUIZ_DATA } from "./data/buildData";
import {
  ASK_QUIZ,
  RAG_PRESETS,
  ROUTE_PROJECTOR_LINES,
  TAKEAWAY_QUIZ,
  TOOL_SCREENS,
  WELCOME_QUIZ,
  type QuizStripConfig,
} from "./data/screensData";

type BuildTabId = "plain" | "skills" | "setup";

const BUILD_QUIZ: QuizStripConfig = {
  mode: "quiz",
  label: QUIZ_DATA.label,
  questions: [
    {
      question: QUIZ_DATA.question,
      explanation: QUIZ_DATA.explanation,
      options: QUIZ_DATA.options.map((o) => ({ ...o })),
    },
  ],
};

function getScreenByPath(pathname: string) {
  if (pathname === "/" || pathname === "") {
    return NAV_SCREENS.find((s) => s.id === "welcome")!;
  }
  return NAV_SCREENS.find((s) => s.path === pathname) ?? NAV_SCREENS[5];
}

export function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const [theme, setTheme] = useState<"dark" | "light">(() =>
    localStorage.getItem("theme") === "light" ? "light" : "dark"
  );
  const [mode, setMode] = useState<"interactive" | "projector">("interactive");
  const [projectorBeat, setProjectorBeat] = useState(0);
  const [blackout, setBlackout] = useState(false);

  // Per-screen interactive states
  const [askExample, setAskExample] = useState<"presentation" | "app">("presentation");
  const [askPart, setAskPart] = useState(1);
  const [askHabit, setAskHabit] = useState(0);
  const [toolStep, setToolStep] = useState(1);

  const [buildTab, setBuildTab] = useState<BuildTabId>("plain");
  const [plainRisk, setPlainRisk] = useState(0);
  const [skillStep, setSkillStep] = useState(0);

  const [ragQuiz, setRagQuiz] = useState<QuizStripConfig>(RAG_PRESETS[0].quiz);
  const [quizRevealed, setQuizRevealed] = useState(false);
  const [quizIdx, setQuizIdx] = useState(0);

  const screen = getScreenByPath(pathname);

  const navigate = useCallback((nextPath: string) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, "", nextPath);
    }
    setPathname(nextPath);
    setProjectorBeat(0);
    setToolStep(1);
    setQuizRevealed(false);
    setQuizIdx(0);
  }, []);

  useEffect(() => {
    const onPop = () => {
      setPathname(window.location.pathname);
      setProjectorBeat(0);
      setQuizRevealed(false);
      setQuizIdx(0);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Update <title> per route
  useEffect(() => {
    document.title =
      pathname === "/unlock"
        ? "Unlock | Practical AI for Students"
        : `${screen.title} | Practical AI for Students`;
  }, [pathname, screen.title]);

  // Apply theme attribute to <html> and persist
  useEffect(() => {
    if (theme === "light") {
      document.documentElement.dataset.theme = "light";
    } else {
      delete document.documentElement.dataset.theme;
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const handleRagQuizChange = useCallback((quiz: QuizStripConfig) => {
    setRagQuiz(quiz);
    setQuizRevealed(false);
    setQuizIdx(0);
  }, []);

  const activeQuiz: QuizStripConfig =
    screen.id === "welcome"
      ? WELCOME_QUIZ
      : screen.id === "ask"
      ? ASK_QUIZ
      : screen.id === "research"
      ? TOOL_SCREENS.research.quiz
      : screen.id === "present"
      ? TOOL_SCREENS.present.quiz
      : screen.id === "study"
      ? TOOL_SCREENS.study.quiz
      : screen.id === "build"
      ? BUILD_QUIZ
      : screen.id === "rag"
      ? ragQuiz
      : screen.id === "jobs"
      ? TOOL_SCREENS.jobs.quiz
      : TAKEAWAY_QUIZ;

  // Global keyboard shortcuts across all 9 routes
  useEffect(() => {
    if (pathname === "/unlock") return;

    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key.toLowerCase();

      if (key === "escape") {
        if (blackout) {
          setBlackout(false);
        } else if (document.fullscreenElement) {
          void document.exitFullscreen().catch(() => {});
        } else if (mode === "projector") {
          setMode("interactive");
        }
        return;
      }

      if (key === "b") {
        e.preventDefault();
        setBlackout((prev) => !prev);
        return;
      }

      if (blackout) return;

      // 1-9 jump directly between all 9 screens
      if (/^[1-9]$/.test(key)) {
        const targetScreen = NAV_SCREENS[Number(key) - 1];
        if (targetScreen) {
          e.preventDefault();
          navigate(targetScreen.path);
        }
        return;
      }

      if (key === "l") {
        e.preventDefault();
        toggleTheme();
        return;
      }

      if (key === "d") {
        e.preventDefault();
        setMode((prev) => (prev === "interactive" ? "projector" : "interactive"));
        return;
      }

      if (key === "f") {
        e.preventDefault();
        if (!document.fullscreenElement) {
          void document.documentElement.requestFullscreen?.().catch(() => {});
        } else {
          void document.exitFullscreen?.().catch(() => {});
        }
        return;
      }

      if (mode === "projector") {
        const lines = ROUTE_PROJECTOR_LINES[screen.id] ?? [];
        const total = screen.id === "build" ? PROJECTOR_TOTAL_BEATS : lines.length;
        if (e.key === "ArrowRight" || e.key === "PageDown" || key === " ") {
          e.preventDefault();
          if (projectorBeat >= total - 1) {
            const idx = NAV_SCREENS.findIndex((s) => s.id === screen.id);
            if (idx < NAV_SCREENS.length - 1) {
              navigate(NAV_SCREENS[idx + 1].path);
            } else {
              setMode("interactive");
            }
          } else {
            setProjectorBeat((b) => b + 1);
          }
        } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
          e.preventDefault();
          if (projectorBeat <= 0) {
            const idx = NAV_SCREENS.findIndex((s) => s.id === screen.id);
            if (idx > 0) navigate(NAV_SCREENS[idx - 1].path);
          } else {
            setProjectorBeat((b) => Math.max(0, b - 1));
          }
        }
        return;
      }

      // Quiz shortcuts
      if (key === "q" && activeQuiz.mode === "quiz") {
        e.preventDefault();
        setQuizRevealed((prev) => !prev);
        return;
      }
      if (key === "n" && activeQuiz.questions.length > 1) {
        e.preventDefault();
        setQuizIdx((i) => (i + 1) % activeQuiz.questions.length);
        setQuizRevealed(false);
        return;
      }

      // Route-specific shortcuts
      if (screen.id === "ask" && key === "e") {
        e.preventDefault();
        setAskExample((prev) => (prev === "presentation" ? "app" : "presentation"));
        setAskPart(1);
        return;
      }

      if (screen.id === "build") {
        if (key === "p") {
          e.preventDefault();
          setBuildTab("plain");
        } else if (key === "s") {
          e.preventDefault();
          setBuildTab("skills");
        } else if (key === "i") {
          e.preventDefault();
          setBuildTab("setup");
        } else if (key === " ") {
          e.preventDefault();
          if (buildTab === "plain") setPlainRisk((r) => (r >= 4 ? 0 : r + 1));
          else if (buildTab === "skills") setSkillStep((s) => (s >= 5 ? 0 : s + 1));
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          if (buildTab === "plain") setPlainRisk((r) => Math.min(4, r + 1));
          else if (buildTab === "skills") setSkillStep((s) => Math.min(5, s + 1));
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          if (buildTab === "plain") setPlainRisk((r) => Math.max(0, r - 1));
          else if (buildTab === "skills") setSkillStep((s) => Math.max(0, s - 1));
        }
        return;
      }

      if (
        screen.id === "research" ||
        screen.id === "present" ||
        screen.id === "study" ||
        screen.id === "jobs"
      ) {
        if (key === " " || e.key === "ArrowRight") {
          e.preventDefault();
          setToolStep((s) => (s >= 4 ? 1 : s + 1));
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          setToolStep((s) => (s <= 1 ? 4 : s - 1));
        }
        return;
      }

      if (screen.id === "ask") {
        if (key === " " || e.key === "ArrowRight") {
          e.preventDefault();
          setAskPart((p) => (p >= 5 ? 1 : p + 1));
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          setAskPart((p) => (p <= 1 ? 5 : p - 1));
        }
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [
    pathname,
    mode,
    screen.id,
    projectorBeat,
    buildTab,
    blackout,
    activeQuiz,
    navigate,
    toggleTheme,
  ]);

  // Passcode Gate route
  if (pathname === "/unlock") {
    return (
      <UnlockScreen
        onUnlock={() => {
          sessionStorage.setItem("ddu-unlocked", "1");
          navigate("/welcome");
        }}
      />
    );
  }

  // Presenter black screen
  if (blackout) {
    return (
      <div
        onClick={() => setBlackout(false)}
        className="fixed inset-0 z-50 cursor-pointer bg-black"
        aria-label="Black screen. Press B or Escape to return."
      />
    );
  }

  // Projector Mode (toggle with D key on any route)
  if (mode === "projector") {
    if (screen.id === "build") {
      return (
        <ProjectorStage
          beat={projectorBeat}
          theme={theme}
          onNext={() => {
            if (projectorBeat >= PROJECTOR_TOTAL_BEATS - 1) navigate("/rag");
            else setProjectorBeat((b) => b + 1);
          }}
          onExit={() => setMode("interactive")}
        />
      );
    }

    const lines = ROUTE_PROJECTOR_LINES[screen.id] ?? [screen.title];
    const currentLine = lines[Math.min(projectorBeat, lines.length - 1)];
    return (
      <div
        data-look="v3"
        data-accent={screen.accent}
        onClick={() => {
          if (projectorBeat >= lines.length - 1) {
            const idx = NAV_SCREENS.findIndex((s) => s.id === screen.id);
            if (idx < NAV_SCREENS.length - 1) navigate(NAV_SCREENS[idx + 1].path);
            else setMode("interactive");
          } else {
            setProjectorBeat((b) => b + 1);
          }
        }}
        className="relative flex h-dvh w-full cursor-pointer select-none flex-col items-center justify-center gap-6 overflow-clip px-12 text-center"
      >
        <span className="v3-pill v3-label">
          <span aria-hidden="true" className="v3-dot" />
          <span>
            {screen.num} {screen.label}
          </span>
        </span>
        <h1 key={`${screen.id}-${projectorBeat}`} className="v3-moment v3-appear max-w-[82rem] text-ink">
          {currentLine}
        </h1>
      </div>
    );
  }

  const buildHeading =
    buildTab === "setup"
      ? "Start with Superpowers only. Add one tool at a time."
      : "The same idea, built two ways.";

  const buildTabs: { id: BuildTabId; shortcut: string; label: string }[] = [
    { id: "plain", shortcut: "P", label: "Plain prompt" },
    { id: "skills", shortcut: "S", label: "With skills" },
    { id: "setup", shortcut: "I", label: "Set it up" },
  ];

  return (
    <div data-look="v3" data-accent={screen.accent} className="flex min-h-dvh flex-col">
      <Header
        activeScreenId={screen.id}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={navigate}
      />

      {screen.id === "build" ? (
        <main
          data-fit-screen="true"
          className="mx-auto grid h-[48.5rem] w-[100rem] grid-rows-[3rem_minmax(0,1fr)] gap-4 px-14 pt-5 pb-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="v3-key">{buildHeading}</h2>
            <div className="flex gap-2" role="tablist" aria-label="Build view">
              {buildTabs.map((tab) => {
                const isActive = buildTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => setBuildTab(tab.id)}
                    className={`flex h-11 cursor-pointer items-center gap-3 rounded-control border px-4 text-lead transition-colors ${
                      isActive
                        ? "border-shape bg-shape/15 font-medium text-ink"
                        : "border-line-strong text-muted hover:text-ink"
                    }`}
                  >
                    <kbd className="font-sans font-medium text-lit">
                      {tab.shortcut}
                    </kbd>
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative min-h-0">
            {buildTab !== "setup" && (
              <div className="pointer-events-none absolute inset-0">
                <ParticleTree
                  tab={buildTab === "skills" ? "skills" : "plain"}
                  step={buildTab === "skills" ? skillStep : 0}
                  fallen={buildTab === "plain" ? plainRisk : 0}
                  theme={theme}
                />
              </div>
            )}

            {buildTab === "plain" && (
              <PlainTab riskStep={plainRisk} onSelectRisk={setPlainRisk} />
            )}
            {buildTab === "skills" && (
              <SkillsTab step={skillStep} onSelectStep={setSkillStep} />
            )}
            {buildTab === "setup" && <SetupTab />}
          </div>
        </main>
      ) : (
        <main
          data-fit-screen="true"
          className="mx-auto h-[48.5rem] w-[100rem] px-14 pt-5 pb-4"
        >
          {screen.id === "welcome" && <WelcomeScreen onNavigate={navigate} />}
          {screen.id === "ask" && (
            <AskScreen
              exampleId={askExample}
              onChangeExample={setAskExample}
              activePart={askPart}
              onSelectPart={setAskPart}
              activeHabit={askHabit}
              onSelectHabit={setAskHabit}
            />
          )}
          {screen.id === "research" && (
            <ToolScreen
              data={TOOL_SCREENS.research}
              activeStep={toolStep}
              onSelectStep={setToolStep}
            />
          )}
          {screen.id === "present" && (
            <ToolScreen
              data={TOOL_SCREENS.present}
              activeStep={toolStep}
              onSelectStep={setToolStep}
            />
          )}
          {screen.id === "study" && (
            <ToolScreen
              data={TOOL_SCREENS.study}
              activeStep={toolStep}
              onSelectStep={setToolStep}
            />
          )}
          {screen.id === "rag" && <RagScreen onQuizChange={handleRagQuizChange} />}
          {screen.id === "jobs" && (
            <ToolScreen
              data={TOOL_SCREENS.jobs}
              activeStep={toolStep}
              onSelectStep={setToolStep}
            />
          )}
          {screen.id === "takeaway" && <TakeawayScreen />}
        </main>
      )}

      <div className="mt-auto">
        <QuizStrip
          config={activeQuiz}
          revealed={quizRevealed}
          questionIndex={quizIdx}
          onToggle={() => setQuizRevealed((prev) => !prev)}
          onNext={() => {
            setQuizIdx((i) => (i + 1) % activeQuiz.questions.length);
            setQuizRevealed(false);
          }}
        />
      </div>
    </div>
  );
}

export default App;
