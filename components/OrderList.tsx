"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { formatNaira } from "@/lib/format";
import { Id } from "@/convex/_generated/dataModel";

type Order = {
  _id: Id<"orders">;
  customerName: string;
  item: string;
  amount: number;
  quantity: number;
  note?: string;
  paid: boolean;
  createdAt: number;
};

export default function OrderList({ orders, user }: { orders: Order[]; user: { userId: string } }) {
  const removeOrder = useMutation(api.orders.remove);
  const togglePaid = useMutation(api.orders.togglePaid);
  const bulkMarkPaidMutation = useMutation(api.orders.bulkMarkPaid);
  const [filter, setFilter] = useState<"all" | "paid" | "unpaid">("all");
  const [search, setSearch] = useState("");
  const [deleting, setDeleting] = useState<Id<"orders"> | null>(null);
  const [bulkMode, setBulkMode] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const filtered = orders.filter((o) => {
    if (filter === "paid" && !o.paid) return false;
    if (filter === "unpaid" && o.paid) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      o.customerName.toLowerCase().includes(q) ||
      o.item.toLowerCase().includes(q) ||
      (o.note && o.note.toLowerCase().includes(q))
    );
  });

  const unpaidCount = orders.filter((o) => !o.paid).length;
  const paidCount = orders.filter((o) => o.paid).length;
  const unpaidOrders = orders.filter((o) => !o.paid);
  const selectedUnpaid = unpaidOrders.filter((o) => selected.has(o._id));

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function selectAllUnpaid() {
    if (selected.size === unpaidOrders.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(unpaidOrders.map((o) => o._id)));
    }
  }

  async function bulkMarkPaid() {
    await bulkMarkPaidMutation({
      ids: Array.from(selected) as Id<"orders">[],
      paid: true,
      userId: user.userId as any,
    });
    setSelected(new Set());
    setBulkMode(false);
  }

  function confirmDelete(id: Id<"orders">) {
    setDeleting(id);
  }

  async function doDelete() {
    if (!deleting) return;
    await removeOrder({ id: deleting, userId: user.userId as any });
    setDeleting(null);
  }

  if (orders.length === 0) {
    return (
      <div className="glass-card p-12 text-center">
        <div className="w-16 h-16 rounded-3xl bg-surface-100 flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-surface-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
          </svg>
        </div>
        <p className="text-surface-400 text-sm font-medium">No orders yet</p>
        <p className="text-surface-300 text-xs mt-1">Add your first order above</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filter Tabs */}
      <div className="flex items-center gap-2 bg-surface-100/80 rounded-2xl p-1.5">
        <button
          onClick={() => setFilter("all")}
          className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
            filter === "all"
              ? "bg-white text-surface-900 shadow-sm"
              : "text-surface-500 hover:text-surface-700"
          }`}
        >
          All ({orders.length})
        </button>
        <button
          onClick={() => setFilter("unpaid")}
          className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
            filter === "unpaid"
              ? "bg-white text-rose-600 shadow-sm"
              : "text-surface-500 hover:text-surface-700"
          }`}
        >
          Not Paid ({unpaidCount})
        </button>
        <button
          onClick={() => setFilter("paid")}
          className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
            filter === "paid"
              ? "bg-white text-emerald-600 shadow-sm"
              : "text-surface-500 hover:text-surface-700"
          }`}
        >
          Paid ({paidCount})
        </button>
      </div>

      {/* Search */}
      {orders.length > 3 && (
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            type="text"
            placeholder="Search by customer, item, or note..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-10"
          />
        </div>
      )}

      {/* Bulk Actions Bar */}
      {unpaidOrders.length > 1 && (
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setBulkMode(!bulkMode);
              setSelected(new Set());
            }}
            className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 border ${
              bulkMode
                ? "bg-brand-50 text-brand-600 border-brand-200"
                : "bg-white text-surface-600 border-surface-200 hover:bg-surface-50"
            }`}
          >
            {bulkMode ? "Cancel Bulk" : "Bulk Select"}
          </button>
          {bulkMode && (
            <>
              <button
                onClick={selectAllUnpaid}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-white text-surface-600 border border-surface-200 hover:bg-surface-50 transition-colors"
              >
                {selected.size === unpaidOrders.length ? "Deselect All" : "Select All Unpaid"}
              </button>
              {selected.size > 0 && (
                <button
                  onClick={bulkMarkPaid}
                  className="px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                >
                  Mark {selected.size} as Paid
                </button>
              )}
            </>
          )}
          {bulkMode && (
            <span className="text-xs text-surface-400 ml-auto">
              {selected.size} selected
            </span>
          )}
        </div>
      )}

      {/* Order List */}
      <div className="space-y-2">
        {filtered.map((order) => (
          <div
            key={order._id}
            className={`glass-card px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 group hover:shadow-card-hover transition-all duration-300 ${
              order.paid ? "border-l-4 border-l-emerald-400" : "border-l-4 border-l-rose-400"
            } ${selected.has(order._id) ? "ring-2 ring-brand-400 ring-offset-1" : ""}`}
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2.5">
                {bulkMode && !order.paid && (
                  <button
                    onClick={() => toggleSelect(order._id)}
                    className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                      selected.has(order._id)
                        ? "bg-brand-500 border-brand-500"
                        : "border-surface-300 hover:border-brand-400"
                    }`}
                  >
                    {selected.has(order._id) && (
                      <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                      </svg>
                    )}
                  </button>
                )}
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  order.paid ? "bg-emerald-50" : "bg-rose-50"
                }`}>
                  <span className={`text-xs font-bold ${
                    order.paid ? "text-emerald-600" : "text-rose-600"
                  }`}>
                    {order.customerName.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-surface-900 font-semibold text-sm truncate">
                      {order.customerName}
                    </span>
                    <span className={`badge text-[10px] ${
                      order.paid
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-rose-50 text-rose-600"
                    }`}>
                      {order.paid ? "Paid" : "Not Paid"}
                    </span>
                  </div>
                  <p className="text-surface-400 text-xs mt-0.5">
                    {order.item} &times; {order.quantity}
                    {order.note && <span className="ml-2 text-surface-300">— {order.note}</span>}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-2 shrink-0 sm:text-right">
              <div className="text-brand-600 font-bold text-sm">
                {formatNaira(order.amount)}
              </div>
              {!bulkMode && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => togglePaid({ id: order._id, paid: !order.paid, userId: user.userId as any })}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 border ${
                      order.paid
                        ? "bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100"
                        : "bg-rose-50 text-rose-600 border-rose-200 hover:bg-rose-100"
                    }`}
                  >
                    {order.paid ? "Paid" : "Mark Paid"}
                  </button>
                  <button
                    onClick={() => confirmDelete(order._id)}
                    aria-label={`Delete order: ${order.customerName}`}
                    className="w-8 h-8 rounded-xl flex items-center justify-center text-surface-300 hover:text-rose-500 hover:bg-rose-50 transition-all duration-200 sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && search && (
        <div className="glass-card p-8 text-center">
          <p className="text-surface-400 text-sm">No orders match &ldquo;{search}&rdquo;</p>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="w-full max-w-sm mx-4 rounded-2xl bg-white shadow-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 flex items-center justify-center shrink-0">
                <svg className="w-5 h-5 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                </svg>
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-surface-900">Delete Order?</h3>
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
    </div>
  );
}
