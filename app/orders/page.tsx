"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/components/AuthProvider";
import OrderForm from "@/components/OrderForm";
import OrderList from "@/components/OrderList";
import PhotoSection from "@/components/PhotoSection";
import { formatNaira } from "@/lib/format";

export default function OrdersPage() {
  const { user } = useAuth();
  const orders = useQuery(
    api.orders.listAll,
    user ? { userId: user.userId as any } : "skip"
  );

  const unpaidTotal = (orders ?? [])
    .filter((o) => !o.paid)
    .reduce((sum, o) => sum + o.amount, 0);

  const paidTotal = (orders ?? [])
    .filter((o) => o.paid)
    .reduce((sum, o) => sum + o.amount, 0);

  const unpaidCount = (orders ?? []).filter((o) => !o.paid).length;
  const paidCount = (orders ?? []).filter((o) => o.paid).length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl font-bold text-surface-900">
          Orders & Receipts
        </h1>
        <p className="text-surface-400 text-sm mt-1">
          Track unpaid orders and store receipts.
        </p>
      </div>

      {/* Stats */}
      {orders && orders.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="stat-card">
            <div className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-2">Total Orders</div>
            <div className="font-display text-2xl font-bold text-surface-900">{orders.length}</div>
          </div>
          <div className="stat-card">
            <div className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-2">Not Paid</div>
            <div className="font-display text-2xl font-bold text-rose-600">{unpaidCount}</div>
            <div className="text-xs text-surface-400 mt-1">{formatNaira(unpaidTotal)}</div>
          </div>
          <div className="stat-card">
            <div className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-2">Paid</div>
            <div className="font-display text-2xl font-bold text-emerald-600">{paidCount}</div>
            <div className="text-xs text-surface-400 mt-1">{formatNaira(paidTotal)}</div>
          </div>
          <div className="stat-card">
            <div className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-2">Outstanding</div>
            <div className="font-display text-2xl font-bold text-brand-600">{formatNaira(unpaidTotal)}</div>
          </div>
        </div>
      )}

      {/* Add Order Form */}
      <div className="glass-card p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-2xl gradient-brand flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-surface-900">New Order</h2>
            <p className="text-xs text-surface-400">Log a customer order</p>
          </div>
        </div>
        <OrderForm />
      </div>

      {/* Orders List */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-surface-100 flex items-center justify-center">
            <svg className="w-5 h-5 text-surface-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
            </svg>
          </div>
          <h2 className="font-display text-base font-bold text-surface-900">
            {orders ? `${orders.length} Orders` : "Loading..."}
          </h2>
        </div>
        <OrderList orders={orders ?? []} />
      </div>

      {/* Photo Section */}
      <PhotoSection />
    </div>
  );
}
