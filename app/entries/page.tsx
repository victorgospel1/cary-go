"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/components/AuthProvider";
import { formatNaira } from "@/lib/format";
import EntryForm from "@/components/EntryForm";
import EntryList from "@/components/EntryList";

export default function EntriesPage() {
  const { user } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const entries = useQuery(
    api.entries.listAll,
    user ? { userId: user.userId as any } : "skip"
  );

  const totals = (entries ?? []).reduce(
    (acc, e) => {
      if (e.type === "sale") {
        acc.sales += e.amount;
        acc.salesCount += 1;
      } else {
        acc.expenses += e.amount;
        acc.expenseCount += 1;
      }
      return acc;
    },
    { sales: 0, expenses: 0, salesCount: 0, expenseCount: 0 }
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl font-bold text-surface-900">
          All Transactions
        </h1>
        <p className="text-surface-400 text-sm mt-1">
          Every sale and expense you&apos;ve recorded.
        </p>
      </div>

      {entries && entries.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="stat-card">
            <div className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-2">Total Sales</div>
            <div className="font-display text-xl font-bold text-emerald-600">
              {formatNaira(totals.sales)}
            </div>
            <div className="text-xs text-surface-400 mt-1">{totals.salesCount} transactions</div>
          </div>
          <div className="stat-card">
            <div className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-2">Total Expenses</div>
            <div className="font-display text-xl font-bold text-rose-600">
              {formatNaira(totals.expenses)}
            </div>
            <div className="text-xs text-surface-400 mt-1">{totals.expenseCount} transactions</div>
          </div>
          <div className="stat-card">
            <div className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-2">Net Position</div>
            <div className={`font-display text-xl font-bold ${totals.sales - totals.expenses >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
              {formatNaira(totals.sales - totals.expenses)}
            </div>
            <div className="text-xs text-surface-400 mt-1">All time</div>
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex-1"
        >
          <span className="flex items-center justify-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Record Transaction
          </span>
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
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
                  <h2 className="font-display text-base font-bold text-surface-900">New Transaction</h2>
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

      <div>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-surface-100 flex items-center justify-center">
            <svg className="w-5 h-5 text-surface-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 010 3.75H5.625a1.875 1.875 0 010-3.75z" />
            </svg>
          </div>
          <h2 className="font-display text-base font-bold text-surface-900">
            {entries ? `${entries.length} Total Entries` : "Loading..."}
          </h2>
        </div>
        <EntryList entries={entries ?? []} user={user!} />
      </div>
    </div>
  );
}
