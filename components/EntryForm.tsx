"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/components/AuthProvider";
import { todayKey } from "@/lib/format";

export default function EntryForm({ onSaved }: { onSaved?: () => void }) {
  const { user } = useAuth();
  const createEntry = useMutation(api.entries.create);

  const [date, setDate] = useState(todayKey());
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [quantity, setQuantity] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (!name.trim()) {
      setError("Enter the person's name.");
      return;
    }
    if (!user) return;

    setSaving(true);
    try {
      await createEntry({
        userId: user.userId as any,
        date,
        name: name.trim(),
        amount: Number(amount) || 0,
        quantity: Number(quantity) || 0,
        note: note.trim() || undefined,
      });
      setName("");
      setAmount("");
      setQuantity("");
      setNote("");
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2000);
      onSaved?.();
    } catch {
      setError("Couldn't save this entry. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-surface-500 mb-2 uppercase tracking-wider">
            Date
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-surface-500 mb-2 uppercase tracking-wider">
            Name
          </label>
          <input
            type="text"
            placeholder="Person's name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-field"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-surface-500 mb-2 uppercase tracking-wider">
            Amount (₦)
          </label>
          <input
            type="number"
            inputMode="decimal"
            placeholder="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="input-field font-semibold text-brand-600"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-surface-500 mb-2 uppercase tracking-wider">
            Quantity
          </label>
          <input
            type="number"
            inputMode="numeric"
            placeholder="0"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="input-field font-semibold"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-surface-500 mb-2 uppercase tracking-wider">
          Note (optional)
        </label>
        <input
          type="text"
          placeholder="Any detail worth remembering"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="input-field"
        />
      </div>

      {error && (
        <div className="flex items-center gap-2 text-rose-600 text-sm bg-rose-50 border border-rose-200 rounded-xl px-4 py-3 animate-slide-down">
          <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 text-emerald-600 text-sm bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 animate-slide-down">
          <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Entry saved successfully!
        </div>
      )}

      <button type="submit" disabled={saving} className="btn-primary">
        {saving ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Saving...
          </span>
        ) : (
          <span className="flex items-center justify-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Save Entry
          </span>
        )}
      </button>
    </form>
  );
}
