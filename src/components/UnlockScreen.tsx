import { useState } from "react";
import { PASSCODE } from "../data/buildData";

interface UnlockScreenProps {
  onUnlock: () => void;
}

export function UnlockScreen({ onUnlock }: UnlockScreenProps) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value === PASSCODE) {
      setError("");
      onUnlock();
    } else {
      setError("Incorrect passcode. Try again.");
    }
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-surface p-10 text-ink">
      <section className="w-full max-w-xl rounded-panel border border-line bg-panel p-10 shadow-panel">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <h1 className="text-title text-ink">
            Unlock Practical AI for Students
          </h1>

          <div className="flex flex-col gap-2">
            <label htmlFor="passcode" className="font-semibold text-ink">
              Passcode
            </label>
            <input
              id="passcode"
              name="passcode"
              type="password"
              required
              autoFocus
              maxLength={500}
              autoComplete="current-password"
              aria-invalid={error ? "true" : "false"}
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                if (error) setError("");
              }}
              className="rounded-control border border-muted bg-panel px-4 py-3 text-ink outline-none focus:border-ink focus:ring-2 focus:ring-ink/20"
            />
            {error && (
              <p className="text-small text-[#b3243f]" role="alert">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="cursor-pointer rounded-control bg-primary px-6 py-3 font-semibold text-panel transition-colors hover:bg-ink"
          >
            Unlock
          </button>
        </form>
      </section>

      <p className="text-small text-muted">
        Built on public documents from Dharmsinh Desai University
      </p>
    </div>
  );
}
