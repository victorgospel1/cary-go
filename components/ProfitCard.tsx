import { formatNaira, formatNairaFull } from "@/lib/format";

export default function ProfitCard({
  totalAmount,
  totalQuantity,
}: {
  totalAmount: number;
  totalQuantity: number;
}) {
  const display = formatNaira(totalAmount);
  const isLarge = display.length > 14;

  return (
    <div className="stat-card group">
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <div className="w-11 h-11 rounded-2xl gradient-emerald flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
            </svg>
          </div>
          <span className="badge bg-emerald-50 text-emerald-600">Summary</span>
        </div>
        <div
          className="font-display font-bold text-surface-900 tracking-tight leading-tight"
          title={formatNairaFull(totalAmount)}
        >
          <span className={isLarge ? "text-xl sm:text-2xl" : "text-3xl"}>
            {display}
          </span>
        </div>
        <p className="text-surface-400 text-sm mt-1.5">
          {totalQuantity.toLocaleString()} {totalQuantity === 1 ? "unit" : "units"} total
        </p>
      </div>
    </div>
  );
}
