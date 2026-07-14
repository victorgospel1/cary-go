import { formatNaira, formatNairaFull } from "@/lib/format";

export default function RevenueCard({ amount }: { amount: number }) {
  const display = formatNaira(amount);
  const isLarge = display.length > 14;

  return (
    <div className="stat-card group">
      <div className="absolute inset-0 bg-gradient-to-br from-brand-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <div className="w-11 h-11 rounded-2xl gradient-brand flex items-center justify-center shadow-lg shadow-brand-500/20">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <span className="badge bg-brand-50 text-brand-600">Revenue</span>
        </div>
        <div
          className="font-display font-bold text-surface-900 tracking-tight leading-tight"
          title={formatNairaFull(amount)}
        >
          <span className={isLarge ? "text-xl sm:text-2xl" : "text-3xl"}>
            {display}
          </span>
        </div>
        <p className="text-surface-400 text-sm mt-1.5">Total value of goods</p>
      </div>
    </div>
  );
}
