"use client";

import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { formatNaira } from "@/lib/format";

type Summary = {
  date: string;
  sales: number;
  expenses: number;
  cashSales: number;
  transferSales: number;
  posSales: number;
  creditSales: number;
  cashExpenses: number;
  transferExpenses: number;
  totalQuantity: number;
  salesCount: number;
  expenseCount: number;
};

function formatNairaAxis(amount: number) {
  if (amount >= 1_000_000_000) return `₦${(amount / 1_000_000_000).toFixed(1)}B`;
  if (amount >= 1_000_000) return `₦${(amount / 1_000_000).toFixed(1)}M`;
  if (amount >= 1_000) return `₦${(amount / 1_000).toFixed(1)}K`;
  return `₦${amount}`;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/95 backdrop-blur-xl border border-surface-200 rounded-xl px-4 py-3 shadow-glass">
        <p className="text-xs font-medium text-surface-500 mb-1">{label}</p>
        {payload.map((entry: any, i: number) => (
          <p key={i} className="text-sm font-semibold" style={{ color: entry.color }}>
            {entry.name}: {formatNaira(entry.value)}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function DailySalesChart({ summaries }: { summaries: Summary[] }) {
  const chartData = useMemo(() => {
    return summaries
      .slice(0, 14)
      .reverse()
      .map((s) => {
        const d = new Date(s.date + "T00:00:00");
        const label = d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Africa/Lagos" });
        return {
          date: label,
          Sales: s.sales,
          Expenses: s.expenses,
          Net: s.sales - s.expenses,
        };
      });
  }, [summaries]);

  if (chartData.length === 0) return null;

  return (
    <div className="glass-card p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-2xl gradient-cyan flex items-center justify-center">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
          </svg>
        </div>
        <div>
          <h3 className="font-display text-lg font-bold text-surface-900">Daily Cash Book</h3>
          <p className="text-sm text-surface-400">Sales vs Expenses (last 14 days)</p>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={chartData} barGap={4}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: "#a1a1aa" }}
            axisLine={false}
            tickLine={false}
            angle={-45}
            textAnchor="end"
            height={60}
          />
          <YAxis
            tick={{ fontSize: 12, fill: "#a1a1aa" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={formatNairaAxis}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Bar dataKey="Sales" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={32} />
          <Bar dataKey="Expenses" fill="#f43f5e" radius={[6, 6, 0, 0]} maxBarSize={32} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
