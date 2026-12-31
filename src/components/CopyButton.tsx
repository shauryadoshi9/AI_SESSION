import { useState, useCallback, useRef, useEffect } from "react";

interface CopyButtonProps {
  text: string;
  className?: string;
}

export function CopyButton({ text, className = "" }: CopyButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation();
      try {
        await navigator.clipboard.writeText(text);
        setStatus("copied");
      } catch {
        try {
          const area = document.createElement("textarea");
          area.value = text;
          area.style.position = "fixed";
          area.style.opacity = "0";
          document.body.appendChild(area);
          area.select();
          document.execCommand("copy");
          document.body.removeChild(area);
          setStatus("copied");
        } catch {
          setStatus("error");
        }
      }
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setStatus("idle"), 2000);
    },
    [text]
  );

  const label =
    status === "copied" ? "Copied" : status === "error" ? "Not copied" : "Copy";

  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={handleCopy}
      className={`h-10 shrink-0 cursor-pointer rounded-control border-[0.09375rem] border-shape bg-panel px-3 text-note font-semibold whitespace-nowrap text-lit transition-colors hover:bg-lit hover:text-stage disabled:cursor-not-allowed ${className}`}
    >
      <span aria-live="polite" className="inline-block w-24 text-lead">
        {label}
      </span>
    </button>
  );
}
