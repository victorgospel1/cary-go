"use client";

import { useState, useEffect } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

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

const SALE_METHODS = ["cash", "transfer", "pos", "credit"] as const;
const EXPENSE_METHODS = ["cash", "transfer"] as const;

export default function EditEntryModal({
  entry,
  onClose,
  user,
}: {
  entry: Entry;
  onClose: () => void;
  user: { userId: string };
}) {
  const updateEntry = useMutation(api.entries.update);

  const [date, setDate] = useState(entry.date);
  const [type, setType] = useState<"sale" | "expense">(entry.type);
  const [description, setDescription] = useState(entry.description);
  const [amount, setAmount] = useState(String(entry.amount || ""));
  const [quantity, setQuantity] = useState(String(entry.quantity || ""));
  const [paymentMethod, setPaymentMethod] = useState(entry.paymentMethod);
  const [note, setNote] = useState(entry.note ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const methods = type === "sale" ? SALE_METHODS : EXPENSE_METHODS;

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

    if (!description.trim()) {
      setError("Description is required.");
      return;
    }

    setSaving(true);
    try {
      await updateEntry({
        id: entry._id,
        userId: user.userId as any,
        date,
        type,
        description: description.trim(),
        amount: Number(amount) || 0,
        quantity: type === "sale" ? (Number(quantity) || 0) : 0,
        paymentMethod,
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
        className="w-full max-w-xl mx-4 rounded-2xl bg-white shadow-2xl p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-surface-900">
            Edit Transaction
          </h2>
          <button
            onClick={onClose}
            className="text-surface-400 hover:text-surface-900 text-lg leading-none px-1 transition-colors"
          >
            &times;
          </button>
        </div>

        <div className="flex rounded-xl bg-surface-100 p-1 gap-1">
          {(["sale", "expense"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setType(t);
                setPaymentMethod("cash");
              }}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${
                type === t
                  ? t === "sale"
                    ? "bg-emerald-500 text-white shadow"
                    : "bg-rose-500 text-white shadow"
                  : "text-surface-500"
              }`}
            >
              {t === "sale" ? "Sale" : "Expense"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-surface-500 mb-1.5 uppercase tracking-wider">
              Payment Method
            </label>
            <div className="flex gap-2">
              {methods.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPaymentMethod(m)}
                  className={`flex-1 py-2 rounded-xl text-sm font-semibold border transition-all ${
                    paymentMethod === m
                      ? "border-brand-500 bg-brand-50 text-brand-700"
                      : "border-surface-200 bg-white text-surface-500"
                  }`}
                >
                  {m.charAt(0).toUpperCase() + m.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-surface-500 mb-1.5 uppercase tracking-wider">
              Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-surface-500 mb-1.5 uppercase tracking-wider">
                Amount (&#8358;)
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(sanitizeAmount(e.target.value))}
                className="input-field font-semibold"
              />
            </div>
            {type === "sale" && (
              <div>
                <label className="block text-xs font-semibold text-surface-500 mb-1.5 uppercase tracking-wider">
                  Quantity
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={quantity}
                  onChange={(e) => setQuantity(sanitizeQty(e.target.value))}
                  className="input-field font-semibold"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-surface-500 mb-1.5 uppercase tracking-wider">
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
            <label className="block text-xs font-semibold text-surface-500 mb-1.5 uppercase tracking-wider">
              Note
            </label>
            <input
              type="text"
              placeholder="Optional"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="input-field"
            />
          </div>

          {error && <p className="text-rose-600 text-sm">{error}</p>}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 btn-primary"
            >
              {saving ? "Saving..." : "Update"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
