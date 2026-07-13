"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/components/AuthProvider";
import EntryForm from "@/components/EntryForm";
import EntryList from "@/components/EntryList";

export default function EntriesPage() {
  const { user } = useAuth();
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

      <div className="glass-card p-6">
        <div className="flex items-center gap-3 mb-5">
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
        <EntryForm />
      </div>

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
