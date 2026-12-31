import { SETUP_GROUPS } from "../data/buildData";
import { CopyButton } from "./CopyButton";

export function SetupTab() {
  return (
    <div className="flex h-full flex-col justify-between">
      <div>
        <h3 className="v3-title">Free to start with Antigravity</h3>
        <p className="mt-0.5 text-lead text-muted">
          The free plan has a weekly quota. Needs Node.js 22.20 or newer.
          Graphify also needs uv.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {SETUP_GROUPS.map((group) => (
          <section
            key={group.stage}
            data-accent={group.accent}
            className="grid grid-cols-[8rem_1fr] items-center rounded-card border border-shape/45 bg-panel/70 py-2 pr-3 pl-5"
          >
            <h4 className="v3-title text-lit">{group.stage}</h4>

            <ul className="flex flex-col gap-1.5">
              {group.rows.map((row, idx) => (
                <li key={`${group.stage}-${idx}`} className="flex h-10 items-center">
                  <strong className="w-46 shrink-0 text-lead">
                    {row.tool ?? ""}
                  </strong>

                  <p className="mr-auto text-lead whitespace-nowrap">
                    {row.prefix && <span>{row.prefix}</span>}
                    <code className="font-mono text-lead [font-variant-ligatures:none]">
                      {row.command}
                    </code>
                    {row.suffix && <span>{row.suffix}</span>}
                  </p>

                  <CopyButton text={row.copyText} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
