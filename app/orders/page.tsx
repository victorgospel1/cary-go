"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/components/AuthProvider";
import OrderForm from "@/components/OrderForm";
import OrderList from "@/components/OrderList";
import PhotoSection from "@/components/PhotoSection";
import PrintSheetModal from "@/components/PrintSheetModal";
import { formatNaira } from "@/lib/format";
import { exportOrdersCSV } from "@/lib/export";

export default function OrdersPage() {
  const { user } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [showPrint, setShowPrint] = useState(false);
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex-1"
        >
          <span className="flex items-center justify-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            New Order
          </span>
        </button>
        {(orders ?? []).length > 0 && (
          <>
            <button
              onClick={() => exportOrdersCSV(orders ?? [])}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold bg-surface-900 text-white hover:bg-surface-800 active:scale-[0.98] transition-all duration-200 shadow-lg"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
              Export CSV
            </button>
            <button
              onClick={() => setShowPrint(true)}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold bg-surface-900 text-white hover:bg-surface-800 active:scale-[0.98] transition-all duration-200 shadow-lg"
            >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0110.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0l.229 2.523a1.125 1.125 0 01-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0021 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 00-1.913-.247M6.34 18H5.25A2.25 2.25 0 013 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 011.913-.247m10.5 0a48.536 48.536 0 00-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5zm-3 0h.008v.008H15V10.5z" />
            </svg>
            Print Sheet
          </button>
          </>
        )}
      </div>

      {/* New Order Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div
            className="w-full max-w-xl mx-4 rounded-2xl bg-white shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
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
              <button
                onClick={() => setShowForm(false)}
                className="w-8 h-8 rounded-xl flex items-center justify-center text-surface-400 hover:text-surface-900 hover:bg-surface-100 transition-colors"
              >
                &times;
              </button>
            </div>
            <OrderForm onSaved={() => setShowForm(false)} />
          </div>
        </div>
      )}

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
        <OrderList orders={orders ?? []} user={user!} />
      </div>

      {/* Photo Section */}
      <PhotoSection />

      {/* Print Sheet Modal */}
      {showPrint && (
        <PrintSheetModal
          orders={orders ?? []}
          onClose={() => setShowPrint(false)}
        />
      )}
    </div>
  );
}
