"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/components/AuthProvider";
import { formatNaira, formatDateLabel } from "@/lib/format";
import { MonthlyGainBarChart, MonthlyGainPieChart } from "@/components/MonthlyGainCharts";
import DailySalesChart from "@/components/DailySalesChart";

export default function HistoryPage() {
  const { user } = useAuth();
  const summaries = useQuery(
    api.entries.dailySummaries,
    user ? { userId: user.userId as any } : "skip"
  );

  const grandTotals = (summaries ?? []).reduce(
    (acc, s) => {
      acc.totalAmount += s.totalAmount;
      acc.totalQuantity += s.totalQuantity;
      acc.count += s.count;
      return acc;
    },
    { totalAmount: 0, totalQuantity: 0, count: 0 }
  );

  const monthCount = new Set(
    (summaries ?? []).map((s) => s.date.substring(0, 7))
  ).size;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl font-bold text-surface-900">
          History
        </h1>
        <p className="text-surface-400 text-sm mt-1">Daily sales records, all time.</p>
      </div>

      {summaries && summaries.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="stat-card">
            <div className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-2">All-Time Revenue</div>
            <div className="font-display text-2xl font-bold text-surface-900 leading-tight" title={formatNaira(grandTotals.totalAmount)}>
              {formatNaira(grandTotals.totalAmount)}
            </div>
          </div>
          <div className="stat-card">
            <div className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-2">Total Units</div>
            <div className="font-display text-2xl font-bold text-emerald-600">
              {grandTotals.totalQuantity.toLocaleString()}
            </div>
          </div>
          <div className="stat-card">
            <div className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-2">Total Sales</div>
            <div className="font-display text-2xl font-bold text-violet-600">
              {grandTotals.count.toLocaleString()}
            </div>
          </div>
          <div className="stat-card">
            <div className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-2">Active Months</div>
            <div className="font-display text-2xl font-bold text-cyan-600">
              {monthCount}
            </div>
          </div>
        </div>
      )}

      {summaries && summaries.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <MonthlyGainBarChart key={`bar-${summaries.length}`} summaries={summaries} />
          <MonthlyGainPieChart key={`pie-${summaries.length}`} summaries={summaries} />
        </div>
      )}

      {summaries && summaries.length > 0 && (
        <DailySalesChart key={`daily-${summaries.length}`} summaries={summaries} />
      )}

      <div>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-surface-100 flex items-center justify-center">
            <svg className="w-5 h-5 text-surface-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
            </svg>
          </div>
          <h2 className="font-display text-base font-bold text-surface-900">Daily Breakdown</h2>
        </div>

        <div className="space-y-2">
          {summaries === undefined && (
            <div className="flex items-center justify-center py-16">
              <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-2 border-surface-200 border-t-brand-500 rounded-full animate-spin" />
                <span className="text-sm text-surface-400">Loading history...</span>
              </div>
            </div>
          )}
          {summaries && summaries.length === 0 && (
            <div className="glass-card p-12 text-center">
              <div className="w-16 h-16 rounded-3xl bg-surface-100 flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-surface-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                </svg>
              </div>
              <p className="text-surface-400 text-sm font-medium">No history yet</p>
              <p className="text-surface-300 text-xs mt-1">Log entries to see daily totals here</p>
            </div>
          )}
          {summaries?.map((day, index) => (
            <div
              key={day.date}
              className="glass-card px-5 py-4 flex items-center justify-between hover:shadow-card-hover transition-all duration-300"
              style={{ animationDelay: `${index * 30}ms` }}
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                  </svg>
                </div>
                <div>
                  <div className="text-surface-900 font-semibold text-sm">
                    {formatDateLabel(day.date)}
                  </div>
                  <div className="flex gap-3 mt-1">
                    <span className="text-xs text-emerald-600 font-medium">
                      {day.totalQuantity.toLocaleString()} {day.totalQuantity === 1 ? "unit" : "units"}
                    </span>
                    <span className="text-xs text-surface-400">
                      {day.count.toLocaleString()} {day.count === 1 ? "sale" : "sales"}
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-brand-600 font-bold text-sm" title={formatNaira(day.totalAmount)}>
                  {formatNaira(day.totalAmount)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
