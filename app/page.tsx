"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/components/AuthProvider";
import EntryForm from "@/components/EntryForm";
import EntryList from "@/components/EntryList";
import RevenueCard from "@/components/RevenueCard";
import ProfitCard from "@/components/ProfitCard";
import DailySalesCard from "@/components/DailySalesCard";
import DailySalesChart from "@/components/DailySalesChart";
import ImageSlideshow from "@/components/ImageSlideshow";
import { todayKey, formatDateLabel, formatTimeWAT, formatNairaFull } from "@/lib/format";

export default function TodayPage() {
  const { user } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const today = todayKey();
  const entries = useQuery(
    api.entries.listByDate,
    user ? { userId: user.userId as any, date: today } : "skip"
  );
  const allSummaries = useQuery(
    api.entries.dailySummaries,
    user ? { userId: user.userId as any } : "skip"
  );

  const totals = (entries ?? []).reduce(
    (acc, e) => {
      acc.amount += e.amount;
      acc.quantity += e.quantity;
      return acc;
    },
    { amount: 0, quantity: 0 }
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-surface-900">
            Today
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

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <RevenueCard amount={totals.amount} />
        <ProfitCard totalAmount={totals.amount} totalQuantity={totals.quantity} />
        <DailySalesCard
          totalQuantity={totals.quantity}
          entryCount={entries?.length ?? 0}
        />
      </div>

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
              Log an Entry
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
                Today&apos;s Entries
                {entries && entries.length > 0 && (
                  <span className="ml-2 text-xs font-normal text-surface-400 bg-surface-100 px-2 py-0.5 rounded-full">
                    {entries.length}
                  </span>
                )}
              </h2>
              <p className="text-xs text-surface-400">Transactions logged today</p>
            </div>
          </div>
          <EntryList entries={entries ?? []} />
        </div>

        <div className="glass-card p-6 hidden lg:block">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-2xl gradient-brand flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-surface-900">Log an Entry</h2>
              <p className="text-xs text-surface-400">Record a new sale</p>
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
                  <h2 className="font-display text-base font-bold text-surface-900">Log an Entry</h2>
                  <p className="text-xs text-surface-400">Record a new sale</p>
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
        <DailySalesChart key={`daily-${allSummaries.length}-${allSummaries[0]?.totalAmount}`} summaries={allSummaries} />
      )}
    </div>
  );
}
