"use client";

import { useMemo } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/components/AuthProvider";
import { formatNaira, formatDateLabel } from "@/lib/format";
import DailySalesChart from "@/components/DailySalesChart";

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

export default function HistoryPage() {
  const { user } = useAuth();
  const summaries = useQuery(
    api.entries.dailySummaries,
    user ? { userId: user.userId as any } : "skip"
  );

  const grandTotals = useMemo(() => {
    return (summaries ?? []).reduce(
      (acc, s) => {
        acc.sales += s.sales;
        acc.expenses += s.expenses;
        acc.cashSales += s.cashSales;
        acc.transferSales += s.transferSales;
        acc.posSales += s.posSales;
        acc.creditSales += s.creditSales;
        acc.totalQuantity += s.totalQuantity;
        acc.salesCount += s.salesCount;
        return acc;
      },
      {
        sales: 0,
        expenses: 0,
        cashSales: 0,
        transferSales: 0,
        posSales: 0,
        creditSales: 0,
        totalQuantity: 0,
        salesCount: 0,
      }
    );
  }, [summaries]);

  const monthCount = new Set(
    (summaries ?? []).map((s) => s.date.substring(0, 7))
  ).size;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl font-bold text-surface-900">
          Cash Book History
        </h1>
        <p className="text-surface-400 text-sm mt-1">
          Daily sales and expense records, all time.
        </p>
      </div>

      {summaries && summaries.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="stat-card">
            <div className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-2">Total Sales</div>
            <div className="font-display text-2xl font-bold text-emerald-600 leading-tight">
              {formatNaira(grandTotals.sales)}
            </div>
            <div className="text-xs text-surface-400 mt-1">{grandTotals.salesCount} transactions</div>
          </div>
          <div className="stat-card">
            <div className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-2">Total Expenses</div>
            <div className="font-display text-2xl font-bold text-rose-600">
              {formatNaira(grandTotals.expenses)}
            </div>
          </div>
          <div className="stat-card">
            <div className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-2">Units Sold</div>
            <div className="font-display text-2xl font-bold text-brand-600">
              {grandTotals.totalQuantity.toLocaleString()}
            </div>
          </div>
          <div className="stat-card">
            <div className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-2">Active Days</div>
            <div className="font-display text-2xl font-bold text-cyan-600">
              {summaries.length}
            </div>
          </div>
        </div>
      )}

      {summaries && summaries.length > 0 && (
        <div className="glass-card p-5">
          <h3 className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-3">All-Time by Payment Method</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <div className="text-sm font-bold text-surface-900">{formatNaira(grandTotals.cashSales)}</div>
              <div className="text-xs text-surface-400">Cash Sales</div>
            </div>
            <div>
              <div className="text-sm font-bold text-surface-900">{formatNaira(grandTotals.transferSales)}</div>
              <div className="text-xs text-surface-400">Transfer Sales</div>
            </div>
            <div>
              <div className="text-sm font-bold text-surface-900">{formatNaira(grandTotals.posSales)}</div>
              <div className="text-xs text-surface-400">POS Sales</div>
            </div>
            <div>
              <div className="text-sm font-bold text-amber-600">{formatNaira(grandTotals.creditSales)}</div>
              <div className="text-xs text-surface-400">Credit (Outstanding)</div>
            </div>
          </div>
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
          <h2 className="font-display text-base font-bold text-surface-900">Daily Cash Book</h2>
        </div>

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
            <p className="text-surface-300 text-xs mt-1">Record sales and expenses to see your cash book here</p>
          </div>
        )}

        {/* Desktop Table */}
        <div className="hidden sm:block overflow-x-auto">
          {summaries && summaries.length > 0 && (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold text-surface-400 uppercase tracking-wider">
                  <th className="pb-3 pl-2 pr-4">Date</th>
                  <th className="pb-3 px-4 text-right">Cash</th>
                  <th className="pb-3 px-4 text-right">Transfer</th>
                  <th className="pb-3 px-4 text-right">POS</th>
                  <th className="pb-3 px-4 text-right">Credit</th>
                  <th className="pb-3 px-4 text-right text-emerald-600">Sales</th>
                  <th className="pb-3 px-4 text-right text-rose-600">Expenses</th>
                  <th className="pb-3 px-4 text-right font-bold">Net</th>
                </tr>
              </thead>
              <tbody>
                {summaries.map((day) => {
                  const net = day.sales - day.expenses;
                  return (
                    <tr
                      key={day.date}
                      className="border-t border-surface-100 hover:bg-surface-50/50 transition-colors"
                    >
                      <td className="py-3 pl-2 pr-4">
                        <div className="font-semibold text-surface-900 text-sm">{formatDateLabel(day.date)}</div>
                      </td>
                      <td className="py-3 px-4 text-right text-surface-700">{formatNaira(day.cashSales)}</td>
                      <td className="py-3 px-4 text-right text-surface-700">{formatNaira(day.transferSales)}</td>
                      <td className="py-3 px-4 text-right text-surface-700">{formatNaira(day.posSales)}</td>
                      <td className="py-3 px-4 text-right text-amber-600">{day.creditSales > 0 ? formatNaira(day.creditSales) : "\u2014"}</td>
                      <td className="py-3 px-4 text-right font-semibold text-emerald-600">{formatNaira(day.sales)}</td>
                      <td className="py-3 px-4 text-right font-semibold text-rose-600">{formatNaira(day.expenses)}</td>
                      <td className={`py-3 px-4 text-right font-bold ${net >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
                        {formatNaira(net)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Mobile Cards */}
        <div className="sm:hidden space-y-3">
          {summaries && summaries.map((day) => {
            const net = day.sales - day.expenses;
            return (
              <div key={day.date} className="glass-card p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="font-semibold text-surface-900 text-sm">{formatDateLabel(day.date)}</div>
                  <div className={`font-bold text-sm ${net >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
                    {formatNaira(net)}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-emerald-50 rounded-xl px-3 py-2">
                    <div className="text-surface-400">Sales</div>
                    <div className="font-bold text-emerald-600">{formatNaira(day.sales)}</div>
                  </div>
                  <div className="bg-rose-50 rounded-xl px-3 py-2">
                    <div className="text-surface-400">Expenses</div>
                    <div className="font-bold text-rose-600">{formatNaira(day.expenses)}</div>
                  </div>
                  <div className="bg-white rounded-xl px-3 py-2 border border-surface-100">
                    <div className="text-surface-400">Cash</div>
                    <div className="font-semibold text-surface-700">{formatNaira(day.cashSales)}</div>
                  </div>
                  <div className="bg-white rounded-xl px-3 py-2 border border-surface-100">
                    <div className="text-surface-400">Transfer</div>
                    <div className="font-semibold text-surface-700">{formatNaira(day.transferSales)}</div>
                  </div>
                  {day.posSales > 0 && (
                    <div className="bg-white rounded-xl px-3 py-2 border border-surface-100">
                      <div className="text-surface-400">POS</div>
                      <div className="font-semibold text-surface-700">{formatNaira(day.posSales)}</div>
                    </div>
                  )}
                  {day.creditSales > 0 && (
                    <div className="bg-amber-50 rounded-xl px-3 py-2">
                      <div className="text-surface-400">Credit</div>
                      <div className="font-semibold text-amber-600">{formatNaira(day.creditSales)}</div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
