import type { DashboardWeek } from "../queries";

/** Twelve weeks of Fan Pulse as a simple line, with new scores per week as bars underneath. */
export function PulseTrend({ weeks }: { weeks: DashboardWeek[] }) {
  const w = 600;
  const h = 180;
  const pad = 24;
  const barH = 40;
  const pts = weeks.map((x, i) => ({ x: pad + (i * (w - pad * 2)) / Math.max(weeks.length - 1, 1), ...x }));
  const pulses = pts.filter((p) => p.pulse != null);
  const lo = Math.max(0, Math.min(...pulses.map((p) => p.pulse!), 60) - 5);
  const hi = Math.min(100, Math.max(...pulses.map((p) => p.pulse!), 80) + 5);
  const y = (v: number) => pad + ((hi - v) / (hi - lo)) * (h - pad * 2 - barH);
  const maxNew = Math.max(1, ...weeks.map((x) => x.new_scores));
  const line = pulses.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)},${y(p.pulse!).toFixed(1)}`).join(" ");
  const label = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

  return (
    <figure>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label="Fan Pulse by week for the last twelve weeks, with new scores per week">
        {[lo, (lo + hi) / 2, hi].map((v) => (
          <g key={v}>
            <line x1={pad} x2={w - pad} y1={y(v)} y2={y(v)} className="stroke-line" strokeDasharray="2 4" />
            <text x={0} y={y(v) + 4} className="fill-mist text-[10px]">
              {Math.round(v)}
            </text>
          </g>
        ))}
        {pts.map((p) => {
          const bh = (p.new_scores / maxNew) * barH;
          return <rect key={p.week} x={p.x - 8} y={h - pad - bh} width={16} height={bh} rx={2} className="fill-mist/30" />;
        })}
        {line && <path d={line} fill="none" className="stroke-emerald" strokeWidth={2.5} strokeLinejoin="round" />}
        {pulses.map((p) => (
          <circle key={p.week} cx={p.x} cy={y(p.pulse!)} r={3.5} className="fill-emerald">
            <title>{`Week of ${label(p.week)}: Fan Pulse ${p.pulse}, ${p.new_scores} new scores`}</title>
          </circle>
        ))}
        {[pts[0], pts[pts.length - 1]].filter(Boolean).map((p, i) => (
          <text key={p.week} x={p.x} y={h - 4} textAnchor={i ? "end" : "start"} className="fill-mist text-[10px]">
            {label(p.week)}
          </text>
        ))}
      </svg>
      <figcaption className="mt-2 flex gap-4 text-xs text-mist">
        <span className="flex items-center gap-1.5"><span className="inline-block h-0.5 w-4 bg-emerald" /> Fan Pulse at the end of each week</span>
        <span className="flex items-center gap-1.5"><span className="inline-block size-2.5 rounded-sm bg-mist/30" /> New scores that week</span>
      </figcaption>
    </figure>
  );
}
