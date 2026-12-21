import { useState } from "react";
import { Check, Copy } from "lucide-react";

const EMAIL = "contactme@coachziad.com";

export const CopyEmailButton = ({ className = "" }: { className?: string }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy ${EMAIL}`}
      className={`inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-foreground transition hover:border-foreground hover:-translate-y-0.5 ${className}`}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          Copied
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
          Copy
        </>
      )}
    </button>
  );
};