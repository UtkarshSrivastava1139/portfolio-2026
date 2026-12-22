import type { EvidenceGrade, EvidenceItem } from "../content";

const GRADE_ACCENT: Record<EvidenceGrade, string> = {
  Live: "border-signal/60 text-signal",
  "Measured in testing": "border-signal/40 text-ivory",
  "Team result": "border-rule-strong text-stone",
  "Event record": "border-rule-strong text-ivory",
  Published: "border-signal/70 text-signal",
  "Team estimate": "border-rule-strong text-stone",
  "Leadership record": "border-rule-strong text-stone",
  Presented: "border-signal/40 text-ivory",
};

export function ProofChip({ item }: { item: EvidenceItem }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-rule-strong bg-obsidian/75 px-3.5 py-1.5 text-xs">
      <span
        className={`shrink-0 whitespace-nowrap font-mono text-xs ${
          item.grade === "Live" || item.grade === "Published"
            ? "text-signal"
            : "text-stone"
        }`}
      >
        {item.grade}
      </span>
      <span aria-hidden="true" className="text-muted">
        ·
      </span>
      <span className="font-mono text-xs font-medium text-ivory tabular-nums">
        {item.metric}
      </span>
    </span>
  );
}

export function ProofStatTile({ item }: { item: EvidenceItem }) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-rule bg-obsidian/60 p-5">
      <div>
        <span
          className={`inline-block whitespace-nowrap rounded-full border px-3 py-0.5 font-mono text-xs ${GRADE_ACCENT[item.grade]}`}
        >
          {item.grade}
        </span>
        <div className="mt-4 font-display text-2xl font-bold tracking-tight text-ivory tabular-nums sm:text-3xl">
          {item.metric}
        </div>
        <p className="mt-2 text-sm leading-snug text-ivory">{item.label}</p>
      </div>
      <p className="mt-3 border-t border-rule pt-3 font-mono text-xs leading-relaxed text-muted">
        {item.qualifier}
      </p>
    </div>
  );
}
