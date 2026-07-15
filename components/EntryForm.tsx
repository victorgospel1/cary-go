"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/components/AuthProvider";
import { todayKey } from "@/lib/format";
import Toast from "@/components/Toast";

type EntryType = "sale" | "expense";
type PaymentMethod = "cash" | "transfer" | "pos" | "credit";

const SALE_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: "cash", label: "Cash" },
  { value: "transfer", label: "Transfer" },
  { value: "pos", label: "POS" },
  { value: "credit", label: "Credit" },
];
const EXPENSE_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: "cash", label: "Cash" },
  { value: "transfer", label: "Transfer" },
];

export default function EntryForm({ onSaved }: { onSaved?: () => void }) {
  const { user } = useAuth();
  const createEntry = useMutation(api.entries.create);

  const [type, setType] = useState<EntryType>("sale");
  const [date, setDate] = useState(todayKey());
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  function sanitizeAmount(v: string) {
    return v.replace(/[^0-9.]/g, "").replace(/(\..*)\./g, "$1");
  }
  function sanitizeQty(v: string) {
    return v.replace(/[^0-9]/g, "");
  }

  function switchType(t: EntryType) {
    setType(t);
    setPaymentMethod("cash");
    setQuantity(t === "sale" ? "1" : "0");
    setDescription("");
    setAmount("");
  }

  const methods = type === "sale" ? SALE_METHODS : EXPENSE_METHODS;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!description.trim()) {
      setToast({
        message: type === "sale" ? "Enter what was sold." : "Enter what was spent on.",
        type: "error",
      });
      return;
    }
    if (!user) return;
    const amt = Number(amount) || 0;
    if (amt <= 0) {
      setToast({ message: "Enter a valid amount.", type: "error" });
      return;
    }

    setSaving(true);
    try {
      await createEntry({
        userId: user.userId as any,
        date,
        type,
        description: description.trim(),
        amount: amt,
        quantity: type === "sale" ? (Number(quantity) || 1) : 0,
        paymentMethod,
        note: note.trim() || undefined,
      });
      setDescription("");
      setAmount("");
      setQuantity(type === "sale" ? "1" : "0");
      setNote("");
      setToast({
        message: type === "sale" ? "Sale recorded!" : "Expense recorded!",
        type: "success",
      });
      onSaved?.();
    } catch {
      setToast({ message: "Couldn't save. Try again.", type: "error" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="flex rounded-xl bg-surface-100 p-1 gap-1">
          {(["sale", "expense"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => switchType(t)}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                type === t
                  ? t === "sale"
                    ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/25"
                    : "bg-rose-500 text-white shadow-md shadow-rose-500/25"
                  : "text-surface-500 hover:text-surface-700"
              }`}
            >
              {t === "sale" ? "Money In (Sale)" : "Money Out (Expense)"}
            </button>
          ))}
        </div>

        <div>
          <label className="block text-xs font-semibold text-surface-500 mb-2 uppercase tracking-wider">
            Payment Method
          </label>
          <div className="flex gap-2">
            {methods.map((m) => (
              <button
                key={m.value}
                type="button"
                onClick={() => setPaymentMethod(m.value)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border transition-all duration-200 ${
                  paymentMethod === m.value
                    ? type === "sale"
                      ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                      : "border-rose-500 bg-rose-50 text-rose-700"
                    : "border-surface-200 bg-white text-surface-500 hover:bg-surface-50"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-surface-500 mb-2 uppercase tracking-wider">
            {type === "sale" ? "What was sold?" : "What was spent on?"}
          </label>
          <input
            type="text"
            placeholder={type === "sale" ? "e.g. Soft drinks, Ankara fabric" : "e.g. Stock purchase, Transport, Rent"}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="input-field"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-surface-500 mb-2 uppercase tracking-wider">
              Amount (&#8358;)
            </label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="0"
              value={amount}
              onChange={(e) => setAmount(sanitizeAmount(e.target.value))}
              className={`input-field font-semibold ${
                type === "sale" ? "text-emerald-600" : "text-rose-600"
              }`}
            />
          </div>
          {type === "sale" && (
            <div>
              <label className="block text-xs font-semibold text-surface-500 mb-2 uppercase tracking-wider">
                Quantity
              </label>
              <input
                type="text"
                inputMode="numeric"
                placeholder="1"
                value={quantity}
                onChange={(e) => setQuantity(sanitizeQty(e.target.value))}
                className="input-field font-semibold"
              />
            </div>
          )}
        </div>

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

        <button type="submit" disabled={saving} className={type === "sale" ? "w-full bg-gradient-to-br from-emerald-500 via-emerald-500 to-emerald-600 text-white rounded-xl py-3 text-sm font-semibold hover:opacity-90 transition-all duration-200 disabled:opacity-50 shadow-lg shadow-emerald-500/25 active:scale-[0.98]" : "w-full bg-gradient-to-br from-rose-500 via-rose-500 to-rose-600 text-white rounded-xl py-3 text-sm font-semibold hover:opacity-90 transition-all duration-200 disabled:opacity-50 shadow-lg shadow-rose-500/25 active:scale-[0.98]"}>
          {saving ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Saving...
            </span>
          ) : (
            type === "sale" ? "Record Sale" : "Record Expense"
          )}
        </button>
      </form>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </>
  );
}
