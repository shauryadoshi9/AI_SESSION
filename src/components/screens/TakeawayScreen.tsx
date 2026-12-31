import { useState } from "react";
import { TAKEAWAY_DAYS, TAKEAWAY_RULES } from "../../data/screensData";

export function TakeawayScreen() {
  const [activeDay, setActiveDay] = useState(0);

  // Ascending S-curve node coordinates in 1400x400 logical SVG space
  const nodes = [
    { x: 100, y: 245 },
    { x: 280, y: 205 },
    { x: 460, y: 185 },
    { x: 640, y: 170 },
    { x: 820, y: 125 },
    { x: 1000, y: 92 },
    { x: 1180, y: 65 },
  ];

  // Ambient emerald glow dots rising along the curve
  const sparkles = Array.from({ length: 38 }, (_, i) => {
    const t = i / 37;
    const x = 100 + t * 1120 + Math.sin(i * 4.3) * 28;
    const base = 240 - t * 185;
    const y = base - 16 - ((i * 23) % 58);
    const r = 1.6 + (i % 3) * 0.9;
    return { x, y, r, o: 0.25 + (i % 4) * 0.16 };
  });

  const pathD = nodes
    .map((n, i) => {
      if (i === 0) return `M ${n.x} ${n.y}`;
      const prev = nodes[i - 1];
      const mx = (prev.x + n.x) * 0.5;
      return `C ${mx} ${prev.y}, ${mx} ${n.y}, ${n.x} ${n.y}`;
    })
    .join(" ");

  return (
    <div className="relative flex h-full flex-col justify-between py-2">
      <h2 className="v3-key">One small step a day.</h2>

      {/* Ascending 7-day roadmap curve */}
      <div className="relative my-auto flex flex-col justify-center">
        <svg viewBox="0 0 1300 350" className="h-[24rem] w-full">
          {/* Ambient rising emerald dots */}
          {sparkles.map((s, idx) => (
            <circle
              key={idx}
              cx={s.x}
              cy={s.y}
              r={s.r}
              fill="var(--v3-green-shape)"
              opacity={s.o}
            />
          ))}

          {/* Connecting roadmap curve */}
          <path
            d={pathD}
            fill="none"
            stroke="var(--v3-line-strong)"
            strokeWidth="2.5"
          />

          {/* 7 clickable day nodes */}
          {nodes.map((n, idx) => {
            const num = idx + 1;
            const active = activeDay === num;
            const lines = TAKEAWAY_DAYS[idx].split(" ");
            const mid = Math.ceil(lines.length / 2);
            const line1 = lines.slice(0, mid).join(" ");
            const line2 = lines.slice(mid).join(" ");

            return (
              <g
                key={num}
                className="cursor-pointer"
                onClick={() => setActiveDay(active ? 0 : num)}
              >
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={active ? 26 : 22}
                  fill={active ? "var(--v3-green-shape)" : "var(--v3-panel)"}
                  stroke={active ? "var(--v3-green-shape)" : "var(--v3-line-strong)"}
                  strokeWidth="2.5"
                  style={active ? { filter: "drop-shadow(0 0 14px var(--v3-green-shape))" } : undefined}
                />
                <text
                  x={n.x}
                  y={n.y + 7}
                  textAnchor="middle"
                  fill={active ? "var(--v3-on-accent)" : "var(--v3-ink)"}
                  fontSize="20"
                  fontWeight="500"
                >
                  {num}
                </text>
                <text
                  x={n.x}
                  y={n.y + 52}
                  textAnchor="middle"
                  fill={active ? "var(--v3-green)" : "var(--v3-ink)"}
                  fontSize="18"
                  fontWeight={active ? "500" : "400"}
                >
                  {line1}
                </text>
                {line2 && (
                  <text
                    x={n.x}
                    y={n.y + 76}
                    textAnchor="middle"
                    fill={active ? "var(--v3-green)" : "var(--v3-ink)"}
                    fontSize="18"
                    fontWeight={active ? "500" : "400"}
                  >
                    {line2}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Rules row + divider */}
      <div className="border-t border-line pt-6 pb-2">
        <ul className="flex items-center justify-between px-4 text-large font-medium text-ink">
          {TAKEAWAY_RULES.map((rule) => (
            <li key={rule} className="flex items-center gap-3">
              <svg
                viewBox="0 0 16 16"
                className="size-5 text-green"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m2.5 8.5 3.5 4 7.5-9" />
              </svg>
              <span>{rule}</span>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex justify-end text-small text-muted">
          Backup: tokens
        </div>
      </div>
    </div>
  );
}
