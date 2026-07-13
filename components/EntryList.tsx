"use client";

import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { formatNaira } from "@/lib/format";
import { Id } from "@/convex/_generated/dataModel";

type Entry = {
  _id: Id<"entries">;
  date: string;
  name: string;
  amount: number;
  quantity: number;
  note?: string;
};

export default function EntryList({ entries }: { entries: Entry[] }) {
  const removeEntry = useMutation(api.entries.remove);

  if (entries.length === 0) {
    return (
      <div className="glass-card p-12 text-center">
        <div className="w-16 h-16 rounded-3xl bg-surface-100 flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-surface-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
          </svg>
        </div>
        <p className="text-surface-400 text-sm font-medium">No entries yet</p>
        <p className="text-surface-300 text-xs mt-1">Log your first one above</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {entries.map((entry, index) => (
        <div
          key={entry._id}
          className="glass-card px-5 py-4 flex items-center justify-between gap-4 group hover:shadow-card-hover transition-all duration-300"
          style={{ animationDelay: `${index * 50}ms` }}
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-brand-50 flex items-center justify-center shrink-0">
                <span className="text-xs font-bold text-brand-600">
                  {entry.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-surface-900 font-semibold text-sm truncate">
                    {entry.name}
                  </span>
                </div>
                {entry.note && (
                  <p className="text-surface-400 text-xs mt-0.5 truncate">
                    {entry.note}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="text-right">
              <div className="text-brand-600 font-bold text-sm">
                {formatNaira(entry.amount)}
              </div>
              <div className="text-surface-400 text-xs">
                {entry.quantity} {entry.quantity === 1 ? "item" : "items"}
              </div>
            </div>
            <button
              onClick={() => removeEntry({ id: entry._id })}
              aria-label={`Delete entry: ${entry.name}`}
              className="w-8 h-8 rounded-xl flex items-center justify-center text-surface-300 hover:text-rose-500 hover:bg-rose-50 transition-all duration-200 opacity-0 group-hover:opacity-100"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
              </svg>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
