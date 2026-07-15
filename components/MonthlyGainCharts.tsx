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
  PieChart,
  Pie,
  Cell,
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

const COLORS = ["#10b981", "#f43f5e", "#f97316", "#8b5cf6", "#06b6d4", "#eab308"];

function formatNairaAxis(amount: number) {
  if (amount >= 1_000_000_000) return `\u20A6${(amount / 1_000_000_000).toFixed(1)}B`;
  if (amount >= 1_000_000) return `\u20A6${(amount / 1_000_000).toFixed(1)}M`;
  if (amount >= 1_000) return `\u20A6${(amount / 1_000).toFixed(1)}K`;
  return `\u20A6${amount}`;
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

export function MonthlySalesBarChart({ summaries }: { summaries: Summary[] }) {
  const monthlyData = useMemo(() => {
    const byMonth = new Map<string, { sales: number; expenses: number }>();

    for (const s of summaries) {
      const monthKey = s.date.substring(0, 7);
      const existing = byMonth.get(monthKey);
      if (existing) {
        existing.sales += s.sales;
        existing.expenses += s.expenses;
      } else {
        byMonth.set(monthKey, { sales: s.sales, expenses: s.expenses });
      }
    }

    return Array.from(byMonth.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-6)
      .map(([key, data]) => {
        const d = new Date(key + "-01T00:00:00");
        const month = d.toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "Africa/Lagos" });
        return {
          month,
          Sales: data.sales,
          Expenses: data.expenses,
        };
      });
  }, [summaries]);

  if (monthlyData.length === 0) return null;

  return (
    <div className="glass-card p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-2xl gradient-emerald flex items-center justify-center">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
          </svg>
        </div>
        <div>
          <h3 className="font-display text-lg font-bold text-surface-900">Monthly Overview</h3>
          <p className="text-sm text-surface-400">Sales vs Expenses, last 6 months</p>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={monthlyData} barGap={4}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 12, fill: "#a1a1aa" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: "#a1a1aa" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={formatNairaAxis}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Bar dataKey="Sales" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={48} />
          <Bar dataKey="Expenses" fill="#f43f5e" radius={[6, 6, 0, 0]} maxBarSize={48} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MonthlySalesPieChart({ summaries }: { summaries: Summary[] }) {
  const monthlyData = useMemo(() => {
    const byMonth = new Map<string, number>();

    for (const s of summaries) {
      const monthKey = s.date.substring(0, 7);
      const existing = byMonth.get(monthKey) || 0;
      byMonth.set(monthKey, existing + s.sales);
    }

    return Array.from(byMonth.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .slice(0, 6)
      .map(([key, amount]) => {
        const d = new Date(key + "-01T00:00:00");
        const month = d.toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "Africa/Lagos" });
        return {
          name: month,
          value: amount,
        };
      });
  }, [summaries]);

  if (monthlyData.length === 0) return null;

  return (
    <div className="glass-card p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-2xl gradient-violet flex items-center justify-center">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6a7.5 7.5 0 107.5 7.5h-7.5V6z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5H21A7.5 7.5 0 0013.5 3v7.5z" />
          </svg>
        </div>
        <div>
          <h3 className="font-display text-lg font-bold text-surface-900">Sales by Month</h3>
          <p className="text-sm text-surface-400">Monthly distribution</p>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={320}>
        <PieChart>
          <Pie
            data={monthlyData}
            cx="50%"
            cy="45%"
            innerRadius={65}
            outerRadius={110}
            paddingAngle={4}
            dataKey="value"
            strokeWidth={0}
          >
            {monthlyData.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: any) => [formatNaira(Number(value)), "Sales"]}
            contentStyle={{
              background: "rgba(255,255,255,0.95)",
              border: "1px solid #e4e4e7",
              borderRadius: "12px",
              fontSize: "13px",
              boxShadow: "0 8px 32px rgba(0,0,0,0.06)",
            }}
          />
          <Legend
            verticalAlign="bottom"
            height={36}
            formatter={(value) => <span className="text-xs text-surface-600">{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
