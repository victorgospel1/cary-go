import { formatNaira, formatNairaFull } from "@/lib/format";

export default function DailySalesCard({
  totalQuantity,
  entryCount,
}: {
  totalQuantity: number;
  entryCount: number;
}) {
  return (
    <div className="stat-card group">
      <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <div className="w-11 h-11 rounded-2xl gradient-violet flex items-center justify-center shadow-lg shadow-violet-500/20">
            <svg
              className="w-5 h-5 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
              />
            </svg>
          </div>
          <span className="badge bg-violet-50 text-violet-600">Daily</span>
        </div>
        <div className="font-display text-3xl font-bold text-surface-900 tracking-tight">
          {totalQuantity.toLocaleString()}
          <span className="text-lg font-medium text-surface-400 ml-1">
            {totalQuantity === 1 ? "item" : "items"}
          </span>
        </div>
        <p className="text-surface-400 text-sm mt-1.5">
          {entryCount} {entryCount === 1 ? "sale" : "sales"} today
        </p>
      </div>
    </div>
  );
}
