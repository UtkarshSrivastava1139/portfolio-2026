import { useState } from "react";

export function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-rule-strong bg-basalt/80 px-5 py-3 text-sm font-medium text-ivory transition-colors hover:border-signal hover:text-signal"
    >
      <span>{copied ? "Email copied" : email}</span>
      <span aria-hidden="true" className="font-mono text-xs text-muted">
        {copied ? "✓" : "Copy"}
      </span>
    </button>
  );
}
