"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { formatNaira } from "@/lib/format";
import { Id } from "@/convex/_generated/dataModel";
import EditEntryModal from "@/components/EditEntryModal";

type Entry = {
  _id: Id<"entries">;
  date: string;
  type: "sale" | "expense";
  description: string;
  amount: number;
  quantity: number;
  paymentMethod: "cash" | "transfer" | "pos" | "credit";
  note?: string;
};

const METHOD_LABELS: Record<string, string> = {
  cash: "Cash",
  transfer: "Transfer",
  pos: "POS",
  credit: "Credit",
};

export default function EntryList({ entries, user }: { entries: Entry[]; user: { userId: string } }) {
  const removeEntry = useMutation(api.entries.remove);
  const [editing, setEditing] = useState<Entry | null>(null);
  const [deleting, setDeleting] = useState<Id<"entries"> | null>(null);
  const [search, setSearch] = useState("");

  const filtered = entries.filter((e) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      e.description.toLowerCase().includes(q) ||
      (e.note && e.note.toLowerCase().includes(q))
    );
  });

  function confirmDelete(id: Id<"entries">) {
    setDeleting(id);
  }

  async function doDelete() {
    if (!deleting) return;
    await removeEntry({ id: deleting, userId: user.userId as any });
    setDeleting(null);
  }

  if (entries.length === 0) {
    return (
      <div className="glass-card p-12 text-center">
        <div className="w-16 h-16 rounded-3xl bg-surface-100 flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-surface-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
          </svg>
        </div>
        <p className="text-surface-400 text-sm font-medium">No transactions yet</p>
        <p className="text-surface-300 text-xs mt-1">Record your first sale or expense above</p>
      </div>
    );
  }

  return (
    <>
      {entries.length > 3 && (
        <div className="relative mb-3">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            type="text"
            placeholder="Search by description or note..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-10"
          />
        </div>
      )}

      <div className="space-y-2">
        {filtered.map((entry, index) => (
          <div
            key={entry._id}
            className="glass-card px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 group hover:shadow-card-hover transition-all duration-300"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    entry.type === "sale"
                      ? "bg-emerald-50"
                      : "bg-rose-50"
                  }`}
                >
                  {entry.type === "sale" ? (
                    <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
                    </svg>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-surface-900 font-semibold text-sm truncate">
                      {entry.description}
                    </span>
                    <span
                      className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                        entry.type === "sale"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-rose-100 text-rose-700"
                      }`}
                    >
                      {entry.type}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-surface-400">
                      {METHOD_LABELS[entry.paymentMethod]}
                    </span>
                    {entry.type === "sale" && entry.quantity > 0 && (
                      <>
                        <span className="text-surface-300">&middot;</span>
                        <span className="text-xs text-surface-400">
                          {entry.quantity} {entry.quantity === 1 ? "item" : "items"}
                        </span>
                      </>
                    )}
                    {entry.note && (
                      <>
                        <span className="text-surface-300">&middot;</span>
                        <span className="text-xs text-surface-400 truncate">{entry.note}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-2 shrink-0 sm:text-right">
              <div
                className={`font-bold text-sm ${
                  entry.type === "sale" ? "text-emerald-600" : "text-rose-600"
                }`}
              >
                {entry.type === "sale" ? "+" : "-"}{formatNaira(entry.amount)}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setEditing(entry)}
                  aria-label={`Edit: ${entry.description}`}
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-surface-300 hover:text-brand-500 hover:bg-brand-50 transition-all duration-200 sm:opacity-0 sm:group-hover:opacity-100"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                  </svg>
                </button>
                <button
                  onClick={() => confirmDelete(entry._id)}
                  aria-label={`Delete: ${entry.description}`}
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-surface-300 hover:text-rose-500 hover:bg-rose-50 transition-all duration-200 sm:opacity-0 sm:group-hover:opacity-100"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && search && (
        <div className="glass-card p-8 text-center">
          <p className="text-surface-400 text-sm">No entries match &ldquo;{search}&rdquo;</p>
        </div>
      )}

      {editing && (
        <EditEntryModal entry={editing} onClose={() => setEditing(null)} user={user} />
      )}

      {deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="w-full max-w-sm mx-4 rounded-2xl bg-white shadow-2xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 flex items-center justify-center shrink-0">
                <svg className="w-5 h-5 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                </svg>
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-surface-900">Delete Entry?</h3>
                <p className="text-xs text-surface-400">This cannot be undone.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleting(null)}
                className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium border border-surface-200 bg-white hover:bg-surface-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={doDelete}
                className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium bg-rose-600 text-white hover:bg-rose-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
