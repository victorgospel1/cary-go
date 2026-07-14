"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/components/AuthProvider";
import { todayKey } from "@/lib/format";
import Toast from "@/components/Toast";

export default function OrderForm({ onSaved }: { onSaved?: () => void }) {
  const { user } = useAuth();
  const createOrder = useMutation(api.orders.create);

  const [customerName, setCustomerName] = useState("");
  const [item, setItem] = useState("");
  const [amount, setAmount] = useState("");
  const [quantity, setQuantity] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  function sanitizeAmount(v: string) {
    return v.replace(/[^0-9.]/g, "").replace(/(\..*)\./g, "$1");
  }
  function sanitizeQty(v: string) {
    return v.replace(/[^0-9]/g, "");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!customerName.trim()) {
      setToast({ message: "Enter the customer's name.", type: "error" });
      return;
    }
    if (!item.trim()) {
      setToast({ message: "Enter the item name.", type: "error" });
      return;
    }
    if (!user) return;

    setSaving(true);
    try {
      await createOrder({
        userId: user.userId as any,
        customerName: customerName.trim(),
        item: item.trim(),
        amount: Number(amount) || 0,
        quantity: Number(quantity) || 1,
        note: note.trim() || undefined,
      });
      setCustomerName("");
      setItem("");
      setAmount("");
      setQuantity("");
      setNote("");
      setToast({ message: "Order added successfully!", type: "success" });
      onSaved?.();
    } catch {
      setToast({ message: "Couldn't save this order. Try again.", type: "error" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-surface-500 mb-2 uppercase tracking-wider">
              Customer Name
            </label>
            <input
              type="text"
              placeholder="Who ordered?"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-surface-500 mb-2 uppercase tracking-wider">
              Item
            </label>
            <input
              type="text"
              placeholder="What was ordered?"
              value={item}
              onChange={(e) => setItem(e.target.value)}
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
              type="text"
              inputMode="decimal"
              placeholder="0"
              value={amount}
              onChange={(e) => setAmount(sanitizeAmount(e.target.value))}
              className="input-field font-semibold text-brand-600"
            />
          </div>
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
        </div>

        <div>
          <label className="block text-xs font-semibold text-surface-500 mb-2 uppercase tracking-wider">
            Note (optional)
          </label>
          <input
            type="text"
            placeholder="Extra details..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="input-field"
          />
        </div>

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
              Add Order
            </span>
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
