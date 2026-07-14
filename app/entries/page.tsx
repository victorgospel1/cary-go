"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/components/AuthProvider";
import EntryForm from "@/components/EntryForm";
import EntryList from "@/components/EntryList";
import { exportEntriesCSV } from "@/lib/export";

export default function EntriesPage() {
  const { user } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const entries = useQuery(
    api.entries.listAll,
    user ? { userId: user.userId as any } : "skip"
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl font-bold text-surface-900">
          All Entries
        </h1>
        <p className="text-surface-400 text-sm mt-1">
          Every record you&apos;ve logged, newest first.
        </p>
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex-1"
        >
          <span className="flex items-center justify-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add an Entry
          </span>
        </button>
        {(entries ?? []).length > 0 && (
          <button
            onClick={() => exportEntriesCSV(entries ?? [])}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold bg-surface-900 text-white hover:bg-surface-800 active:scale-[0.98] transition-all duration-200 shadow-lg"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            Export CSV
          </button>
        )}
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
                  <h2 className="font-display text-base font-bold text-surface-900">Add an Entry</h2>
                  <p className="text-xs text-surface-400">Record a new transaction</p>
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
        <EntryList entries={entries ?? []} />
      </div>
    </div>
  );
}
