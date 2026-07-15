"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/components/AuthProvider";
import EntryForm from "@/components/EntryForm";
import EntryList from "@/components/EntryList";
import DailySalesChart from "@/components/DailySalesChart";
import ImageSlideshow from "@/components/ImageSlideshow";
import { todayKey, formatDateLabel, formatTimeWAT, formatNaira } from "@/lib/format";

export default function TodayPage() {
  const { user } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const today = todayKey();
  const entries = useQuery(
    api.entries.listByDate,
    user ? { userId: user.userId as any, date: today } : "skip"
  );
  const summary = useQuery(
    api.entries.todaySummary,
    user ? { userId: user.userId as any, date: today } : "skip"
  );
  const allSummaries = useQuery(
    api.entries.dailySummaries,
    user ? { userId: user.userId as any } : "skip"
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-surface-900">
            Today&apos;s Cash Book
          </h1>
          <p className="text-surface-400 text-sm mt-1">
            {formatDateLabel(today)} &mdash; Welcome back, {user?.name}
          </p>
        </div>
        <div className="hidden sm:block">
          <div className="badge bg-surface-100 text-surface-500">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {formatTimeWAT()} WAT
          </div>
        </div>
      </div>

      <ImageSlideshow />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-2xl gradient-emerald flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className="badge bg-emerald-50 text-emerald-600">Money In</span>
            </div>
            <div className="font-display text-2xl font-bold text-emerald-600 tracking-tight">
              {summary ? formatNaira(summary.totalSales) : "\u2014"}
            </div>
            <p className="text-surface-400 text-xs mt-1">Total sales today</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-2xl gradient-rose flex items-center justify-center shadow-lg shadow-rose-500/20">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
                </svg>
              </div>
              <span className="badge bg-rose-50 text-rose-600">Money Out</span>
            </div>
            <div className="font-display text-2xl font-bold text-rose-600 tracking-tight">
              {summary ? formatNaira(summary.totalExpenses) : "\u2014"}
            </div>
            <p className="text-surface-400 text-xs mt-1">Total expenses today</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-2xl gradient-brand flex items-center justify-center shadow-lg shadow-brand-500/20">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                </svg>
              </div>
              <span className="badge bg-brand-50 text-brand-600">Net</span>
            </div>
            <div
              className={`font-display text-2xl font-bold tracking-tight ${
                summary && summary.net >= 0 ? "text-emerald-600" : "text-rose-600"
              }`}
            >
              {summary ? formatNaira(summary.net) : "\u2014"}
            </div>
            <p className="text-surface-400 text-xs mt-1">Sales - Expenses</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z" />
                </svg>
              </div>
              <span className="badge bg-amber-50 text-amber-600">Credit</span>
            </div>
            <div className="font-display text-2xl font-bold text-amber-600 tracking-tight">
              {summary ? formatNaira(summary.creditSales) : "\u2014"}
            </div>
            <p className="text-surface-400 text-xs mt-1">Not yet collected</p>
          </div>
        </div>
      </div>

      {summary && (summary.cashSales > 0 || summary.transferSales > 0 || summary.posSales > 0) && (
        <div className="glass-card p-5">
          <h3 className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-3">Sales by Payment Method</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center">
                <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" />
                </svg>
              </div>
              <div>
                <div className="text-sm font-bold text-surface-900">{formatNaira(summary.cashSales)}</div>
                <div className="text-xs text-surface-400">Cash</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
                <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
                </svg>
              </div>
              <div>
                <div className="text-sm font-bold text-surface-900">{formatNaira(summary.transferSales)}</div>
                <div className="text-xs text-surface-400">Transfer</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-violet-50 flex items-center justify-center">
                <svg className="w-4 h-4 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5z" />
                </svg>
              </div>
              <div>
                <div className="text-sm font-bold text-surface-900">{formatNaira(summary.posSales)}</div>
                <div className="text-xs text-surface-400">POS</div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <button
            onClick={() => setShowForm(true)}
            className="btn-primary w-full"
          >
            <span className="flex items-center justify-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              Record Transaction
            </span>
          </button>

          <div className="flex items-center gap-3 mt-6 mb-5">
            <div className="w-10 h-10 rounded-2xl bg-surface-100 flex items-center justify-center">
              <svg className="w-5 h-5 text-surface-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 010 3.75H5.625a1.875 1.875 0 010-3.75z" />
              </svg>
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-surface-900">
                Today&apos;s Ledger
                {entries && entries.length > 0 && (
                  <span className="ml-2 text-xs font-normal text-surface-400 bg-surface-100 px-2 py-0.5 rounded-full">
                    {entries.length}
                  </span>
                )}
              </h2>
              <p className="text-xs text-surface-400">All transactions recorded today</p>
            </div>
          </div>
          <EntryList entries={entries ?? []} user={user!} />
        </div>

        <div className="glass-card p-6 hidden lg:block">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-2xl gradient-brand flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-surface-900">Quick Entry</h2>
              <p className="text-xs text-surface-400">Record a sale or expense</p>
            </div>
          </div>
          <EntryForm onSaved={() => setShowForm(false)} />
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm lg:hidden">
          <div
            className="w-full max-w-xl mx-4 rounded-2xl bg-white shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl gradient-brand flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-surface-900">Quick Entry</h2>
                  <p className="text-xs text-surface-400">Record a sale or expense</p>
                </div>
              </div>
              <button
                onClick={() => setShowForm(false)}
                className="w-8 h-8 rounded-xl flex items-center justify-center text-surface-400 hover:text-surface-900 hover:bg-surface-100 transition-colors"
              >
                &times;
              </button>
            </div>
            <EntryForm onSaved={() => setShowForm(false)} />
          </div>
        </div>
      )}

      {allSummaries && allSummaries.length > 1 && (
        <DailySalesChart key={`daily-${allSummaries.length}-${allSummaries[0]?.sales}`} summaries={allSummaries} />
      )}
    </div>
  );
}
