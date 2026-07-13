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

export default function OrderList({ orders }: { orders: Order[] }) {
  const removeOrder = useMutation(api.orders.remove);
  const togglePaid = useMutation(api.orders.togglePaid);
  const [filter, setFilter] = useState<"all" | "paid" | "unpaid">("all");

  const filtered = orders.filter((o) => {
    if (filter === "paid") return o.paid;
    if (filter === "unpaid") return !o.paid;
    return true;
  });

  const unpaidCount = orders.filter((o) => !o.paid).length;
  const paidCount = orders.filter((o) => o.paid).length;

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

      {/* Order List */}
      <div className="space-y-2">
        {filtered.map((order) => (
          <div
            key={order._id}
            className={`glass-card px-5 py-4 flex items-center justify-between gap-4 group hover:shadow-card-hover transition-all duration-300 ${
              order.paid ? "border-l-4 border-l-emerald-400" : "border-l-4 border-l-rose-400"
            }`}
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2.5">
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

            <div className="flex items-center gap-3 shrink-0">
              <div className="text-right">
                <div className="text-brand-600 font-bold text-sm">
                  {formatNaira(order.amount)}
                </div>
              </div>
              <button
                onClick={() => togglePaid({ id: order._id, paid: !order.paid })}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 border ${
                  order.paid
                    ? "bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100"
                    : "bg-rose-50 text-rose-600 border-rose-200 hover:bg-rose-100"
                }`}
              >
                {order.paid ? "Paid" : "Mark Paid"}
              </button>
              <button
                onClick={() => removeOrder({ id: order._id })}
                aria-label={`Delete order: ${order.customerName}`}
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
    </div>
  );
}
