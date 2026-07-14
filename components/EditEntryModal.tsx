"use client";

import { useState, useEffect } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

type Entry = {
  _id: Id<"entries">;
  date: string;
  name: string;
  amount: number;
  quantity: number;
  note?: string;
};

export default function EditEntryModal({
  entry,
  onClose,
}: {
  entry: Entry;
  onClose: () => void;
}) {
  const updateEntry = useMutation(api.entries.update);

  const [date, setDate] = useState(entry.date);
  const [name, setName] = useState(entry.name);
  const [amount, setAmount] = useState(String(entry.amount || ""));
  const [quantity, setQuantity] = useState(String(entry.quantity || ""));
  const [note, setNote] = useState(entry.note ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function sanitizeAmount(v: string) {
    return v.replace(/[^0-9.]/g, "").replace(/(\..*)\./g, "$1");
  }
  function sanitizeQty(v: string) {
    return v.replace(/[^0-9]/g, "");
  }

  useEffect(() => {
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Name is required.");
      return;
    }

    setSaving(true);
    try {
      await updateEntry({
        id: entry._id,
        date,
        name: name.trim(),
        amount: Number(amount) || 0,
        quantity: Number(quantity) || 0,
        note: note.trim() || undefined,
      });
      onClose();
    } catch {
      setError("Failed to update. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
      <div
        className="w-full max-w-xl mx-4 rounded-2xl border border-orange-200 bg-white shadow-2xl p-8 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-neutral-900">
            Edit entry
          </h2>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-900 text-lg leading-none px-1 transition-colors"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="block text-xs uppercase tracking-widest text-neutral-400 mb-1.5">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-orange-50/50 border border-orange-200/60 rounded-lg px-3 py-2.5 text-sm text-neutral-900 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 outline-none transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-widest text-neutral-400 mb-1.5">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-orange-50/50 border border-orange-200/60 rounded-lg px-3 py-2.5 text-sm text-neutral-900 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 outline-none transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="block text-xs uppercase tracking-widest text-neutral-400 mb-1.5">
                Amount (₦)
              </label>
              <input
                type="text"
                inputMode="decimal"
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(sanitizeAmount(e.target.value))}
                className="w-full bg-orange-50/50 border border-orange-200/60 rounded-lg px-3 py-2.5 text-sm text-orange-600 placeholder:text-neutral-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 outline-none transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-widest text-neutral-400 mb-1.5">
                Quantity
              </label>
              <input
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={quantity}
                onChange={(e) => setQuantity(sanitizeQty(e.target.value))}
                className="w-full bg-orange-50/50 border border-orange-200/60 rounded-lg px-3 py-2.5 text-sm text-orange-600 placeholder:text-neutral-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 outline-none transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-widest text-neutral-400 mb-1.5">
              Note
            </label>
            <input
              type="text"
              placeholder="Optional note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full bg-orange-50/50 border border-orange-200/60 rounded-lg px-3 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 outline-none transition-colors"
            />
          </div>

          {error && <p className="text-rose-600 text-sm">{error}</p>}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-neutral-100 border border-neutral-200 text-neutral-600 rounded-lg py-2.5 text-sm hover:bg-neutral-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-orange-600 text-white rounded-lg py-2.5 text-sm font-medium hover:bg-orange-500 transition-colors disabled:opacity-50"
            >
              {saving ? "Saving..." : "Update entry"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
