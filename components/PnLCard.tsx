import { formatNaira, formatNairaFull } from "@/lib/format";

export default function PnLCard({
  label,
  revenue,
  cost,
  profit,
  count,
}: {
  label: string;
  revenue: number;
  cost: number;
  profit: number;
  count?: number;
}) {
  const isProfit = profit >= 0;
  const profitDisplay = formatNaira(profit);
  const isLarge = profitDisplay.length > 14;

  return (
    <div
      className={`rounded-2xl border p-6 bg-base-800/60 backdrop-blur-sm shadow-sm transition-all hover:shadow-lg ${
        isProfit ? "border-profit/20" : "border-loss/20"
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs uppercase tracking-widest text-white/40">
          {label}
        </span>
        {count !== undefined && (
          <span className="text-xs text-white/30">
            {count} {count === 1 ? "entry" : "entries"}
          </span>
        )}
      </div>

      <div
        className={`font-display font-bold mb-4 ${
          isProfit ? "text-profit" : "text-loss"
        }`}
        title={`${isProfit ? "+" : ""}${formatNairaFull(profit)}`}
      >
        <span className={isLarge ? "text-xl sm:text-2xl" : "text-3xl"}>
          {isProfit ? "+" : ""}
          {profitDisplay}
        </span>
        <span className="text-sm font-mono font-normal text-white/30 ml-2">
          {isProfit ? "profit" : "loss"}
        </span>
      </div>

      <div className="flex gap-6 text-sm">
        <div>
          <div className="text-white/40 text-xs mb-1">Revenue</div>
          <div className="text-cyan-glow font-medium">
            {formatNaira(revenue)}
          </div>
        </div>
        <div>
          <div className="text-white/40 text-xs mb-1">Cost</div>
          <div className="text-violet-glow font-medium">
            {formatNaira(cost)}
          </div>
        </div>
      </div>
    </div>
  );
}
