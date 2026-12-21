import { formatNumber, formatPercent, formatSignedNumber, pnlTone } from "./format";
import { HoldingRow } from "./portfolio";

interface SummaryCardsProps {
  summary?: HoldingRow;
  holdingCount: number;
}

function Metric({
  label,
  value,
  tone,
  hint,
}: {
  label: string;
  value: string;
  tone?: "up" | "down" | "flat";
  hint?: string;
}) {
  return (
    <article className="metric-card">
      <p className="metric-label">{label}</p>
      <p className={`metric-value ${tone ? `is-${tone}` : ""}`}>{value}</p>
      {hint ? <p className="metric-hint">{hint}</p> : null}
    </article>
  );
}

export default function SummaryCards({ summary, holdingCount }: SummaryCardsProps) {
  const unrealized = summary?.未實現損益 ?? 0;
  const realized = summary?.損益 ?? 0;
  const dividend = summary?.配息 ?? 0;

  return (
    <section className="metric-grid" aria-label="庫存總覽">
      <Metric
        label="總市值"
        value={formatNumber(summary?.市值)}
        hint={`${holdingCount} 檔持股 · ${formatNumber(summary?.股數)} 股`}
      />
      <Metric label="總成本" value={formatNumber(summary?.成本)} hint="含手續費後剩餘成本" />
      <Metric
        label="未實現損益"
        value={formatSignedNumber(unrealized)}
        tone={pnlTone(unrealized)}
        hint={`報酬率 ${formatPercent(summary?.目前損益)}`}
      />
      <Metric
        label="已實現損益"
        value={formatSignedNumber(realized)}
        tone={pnlTone(realized)}
        hint={`配息 ${formatSignedNumber(dividend)}`}
      />
    </section>
  );
}
