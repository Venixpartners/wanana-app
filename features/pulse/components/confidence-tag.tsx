import Link from "next/link";
import { CONFIDENCE_HELP, CONFIDENCE_TEXT, confidence } from "../charts";

const DOT = { low: "bg-mist", fair: "bg-gold", strong: "bg-emerald-bright" } as const;

/** The sample size behind a score: low, fair or strong. Links to the method page. */
export function ConfidenceTag({ n, compact = false }: { n: number; compact?: boolean }) {
  const c = confidence(n);
  return (
    <Link
      href="/method#confidence"
      title={CONFIDENCE_HELP[c]}
      className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs text-mist hover:text-paper"
    >
      <span aria-hidden="true" className={`size-1.5 rounded-full ${DOT[c]}`} />
      {compact ? c[0].toUpperCase() + c.slice(1) : CONFIDENCE_TEXT[c]}
    </Link>
  );
}
