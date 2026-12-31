import { NAV_SCREENS } from "../data/buildData";

interface HeaderProps {
  activeScreenId: string;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  onNavigate: (path: string) => void;
}

export function Header({
  activeScreenId,
  theme,
  onToggleTheme,
  onNavigate,
}: HeaderProps) {
  const active =
    NAV_SCREENS.find((s) => s.id === activeScreenId) ?? NAV_SCREENS[5];

  return (
    <header className="flex h-13 items-center gap-5 px-14 pt-2">
      <span className="text-lead font-medium">Practical AI for Students</span>

      <h1 className="v3-pill v3-label" aria-label={active.title}>
        <span aria-hidden="true" className="v3-dot" />
        <span>
          {active.num} {active.label}
        </span>
      </h1>

      <nav aria-label="Screens" className="ml-auto">
        <ul className="flex text-lead">
          {NAV_SCREENS.map((screen) => {
            const isActive = screen.id === active.id;
            return (
              <li key={screen.id} data-accent={screen.accent}>
                <button
                  type="button"
                  title={`${screen.num} ${screen.title}`}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => onNavigate(screen.path)}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative flex h-10 w-11 cursor-pointer items-center justify-center rounded-control transition-colors ${
                    isActive
                      ? "font-medium text-ink"
                      : "text-muted hover:text-lit"
                  }`}
                >
                  {screen.num}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-2 bottom-0.5 h-[3px] rounded-full bg-shape shadow-[0_0_0.75rem_var(--v3-lit-shape)]"
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={onToggleTheme}
        title="Dark or light: L"
        aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
        className="flex size-9 cursor-pointer items-center justify-center rounded-control border border-line-strong text-muted hover:text-ink"
      >
        <svg viewBox="0 0 20 20" className="size-4.5" aria-hidden="true">
          <circle
            cx="10"
            cy="10"
            r="7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path d="M10 3a7 7 0 0 1 0 14z" fill="currentColor" />
        </svg>
      </button>
    </header>
  );
}
