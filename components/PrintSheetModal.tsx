"use client";

import { useEffect } from "react";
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

export default function PrintSheetModal({
  orders,
  onClose,
}: {
  orders: Order[];
  onClose: () => void;
}) {
  useEffect(() => {
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  const paidOrders = orders.filter((o) => o.paid);
  const unpaidOrders = orders.filter((o) => !o.paid);
  const totalRevenue = orders.reduce((s, o) => s + o.amount, 0);
  const totalPaid = paidOrders.reduce((s, o) => s + o.amount, 0);
  const totalUnpaid = unpaidOrders.reduce((s, o) => s + o.amount, 0);

  const uniqueCustomers = [...new Set(orders.map((o) => o.customerName))];
  const unpaidCustomers = [...new Set(unpaidOrders.map((o) => o.customerName))];
  const paidCustomers = [...new Set(paidOrders.map((o) => o.customerName))];

  const now = new Date().toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Lagos",
  }) + " WAT";

  function escapeHtml(str: string): string {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function handlePrint() {
    const w = window.open("", "_blank", "width=800,height=900");
    if (!w) return;

    const allRows = orders.map((o, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${escapeHtml(o.customerName)}</td>
        <td>${escapeHtml(o.item)}</td>
        <td>${o.quantity}</td>
        <td>${formatNaira(o.amount)}</td>
        <td style="color:${o.paid ? "#059669" : "#dc2626"};font-weight:600">${o.paid ? "Paid" : "Owing"}</td>
      </tr>
    `).join("");

    const customerRows = uniqueCustomers.map((name) => {
      const customerOrders = orders.filter((o) => o.customerName === name);
      const customerTotal = customerOrders.reduce((s, o) => s + o.amount, 0);
      const hasUnpaid = customerOrders.some((o) => !o.paid);
      return `<tr><td>${escapeHtml(name)}</td><td>${formatNaira(customerTotal)}</td><td style="color:${hasUnpaid ? "#dc2626" : "#059669"};font-weight:600">${hasUnpaid ? "Has Owing" : "Fully Paid"}</td></tr>`;
    }).join("");

    const unpaidRows = unpaidCustomers.map((name) => {
      const owing = unpaidOrders.filter((o) => o.customerName === name);
      const owedTotal = owing.reduce((s, o) => s + o.amount, 0);
      return `<tr><td>${escapeHtml(name)}</td><td style="color:#dc2626;font-weight:600">${formatNaira(owedTotal)}</td><td>${owing.map((o) => escapeHtml(o.item)).join(", ")}</td></tr>`;
    }).join("");

    const paidRows = paidCustomers.map((name) => {
      const paidList = paidOrders.filter((o) => o.customerName === name);
      const paidTotal = paidList.reduce((s, o) => s + o.amount, 0);
      return `<tr><td>${escapeHtml(name)}</td><td style="color:#059669;font-weight:600">${formatNaira(paidTotal)}</td><td>${paidList.map((o) => escapeHtml(o.item)).join(", ")}</td></tr>`;
    }).join("");

    w.document.write(`
      <html><head><title>CaryGo - Payment Report</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 24px; color: #18181b; }
        h1 { font-size: 22px; margin-bottom: 4px; }
        h2 { font-size: 16px; margin-top: 24px; margin-bottom: 8px; border-bottom: 2px solid #18181b; padding-bottom: 4px; }
        .meta { font-size: 12px; color: #666; margin-bottom: 16px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
        th, td { border: 1px solid #d4d4d8; padding: 8px 12px; text-align: left; font-size: 13px; }
        th { background: #f4f4f5; font-weight: 600; }
        .summary-box { display: flex; gap: 24px; margin-bottom: 20px; }
        .summary-item { flex: 1; border: 1px solid #d4d4d8; border-radius: 8px; padding: 12px; text-align: center; }
        .summary-item .label { font-size: 11px; color: #666; text-transform: uppercase; }
        .summary-item .value { font-size: 20px; font-weight: 700; margin-top: 4px; }
        .paid { color: #059669; }
        .unpaid { color: #dc2626; }
        .total { color: #c2410c; }
        @media print { body { padding: 12px; } }
      </style></head><body>
      <h1>CaryGo Payment Report</h1>
      <p class="meta">Generated: ${escapeHtml(now)} | Total Orders: ${orders.length}</p>
      <div class="summary-box">
        <div class="summary-item"><div class="label">Total Revenue</div><div class="value total">${formatNaira(totalRevenue)}</div></div>
        <div class="summary-item"><div class="label">Paid (${paidOrders.length})</div><div class="value paid">${formatNaira(totalPaid)}</div></div>
        <div class="summary-item"><div class="label">Owing (${unpaidOrders.length})</div><div class="value unpaid">${formatNaira(totalUnpaid)}</div></div>
      </div>
      <h2>All Orders (${orders.length})</h2>
      ${orders.length > 0 ? `<table><thead><tr><th>#</th><th>Customer</th><th>Item</th><th>Qty</th><th>Amount</th><th>Status</th></tr></thead><tbody>${allRows}</tbody></table>` : "<p>No orders found.</p>"}
      <h2>Customers Summary</h2>
      <table><thead><tr><th>Customer</th><th>Total Spent</th><th>Status</th></tr></thead><tbody>${customerRows}</tbody></table>
      ${unpaidCustomers.length > 0 ? `<h2>People Owing (${unpaidCustomers.length})</h2><table><thead><tr><th>Customer</th><th>Owed Amount</th><th>Items</th></tr></thead><tbody>${unpaidRows}</tbody></table>` : ""}
      ${paidCustomers.length > 0 ? `<h2>People Who Paid (${paidCustomers.length})</h2><table><thead><tr><th>Customer</th><th>Amount Paid</th><th>Items</th></tr></thead><tbody>${paidRows}</tbody></table>` : ""}
      <p class="meta" style="margin-top:24px">Total Revenue: ${formatNaira(totalRevenue)} | Paid: ${formatNaira(totalPaid)} | Owing: ${formatNaira(totalUnpaid)}</p>
      </body></html>
    `);
    w.document.close();
    setTimeout(() => w.print(), 300);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
      <div
        className="w-full max-w-2xl mx-4 rounded-2xl bg-white shadow-2xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-100">
          <h2 className="font-display text-lg font-bold text-surface-900">
            Payment Report
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-brand-600 text-white hover:bg-brand-700 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0110.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0l.229 2.523a1.125 1.125 0 01-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0021 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 00-1.913-.247M6.34 18H5.25A2.25 2.25 0 013 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 011.913-.247m10.5 0a48.536 48.536 0 00-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5zm-3 0h.008v.008H15V10.5z" />
              </svg>
              Print
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-xl flex items-center justify-center text-surface-400 hover:text-surface-900 hover:bg-surface-100 transition-colors"
            >
              &times;
            </button>
          </div>
        </div>

        <div className="overflow-y-auto p-6">
          <div id="print-sheet-content">
            <h1>CaryGo Payment Report</h1>
            <p className="meta">Generated: {now} | Total Orders: {orders.length}</p>

            <div className="summary-box">
              <div className="summary-item">
                <div className="label">Total Revenue</div>
                <div className="value total">{formatNaira(totalRevenue)}</div>
              </div>
              <div className="summary-item">
                <div className="label">Paid ({paidOrders.length})</div>
                <div className="value paid">{formatNaira(totalPaid)}</div>
              </div>
              <div className="summary-item">
                <div className="label">Owing ({unpaidOrders.length})</div>
                <div className="value unpaid">{formatNaira(totalUnpaid)}</div>
              </div>
            </div>

            <h2>All Orders ({orders.length})</h2>
            {orders.length > 0 ? (
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Customer</th>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o, i) => (
                    <tr key={o._id}>
                      <td>{i + 1}</td>
                      <td>{o.customerName}</td>
                      <td>{o.item}</td>
                      <td>{o.quantity}</td>
                      <td>{formatNaira(o.amount)}</td>
                      <td style={{ color: o.paid ? "#059669" : "#dc2626", fontWeight: 600 }}>
                        {o.paid ? "Paid" : "Owing"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>No orders found.</p>
            )}

            <h2>Customers Summary</h2>
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Total Spent</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {uniqueCustomers.map((name) => {
                  const customerOrders = orders.filter((o) => o.customerName === name);
                  const customerTotal = customerOrders.reduce((s, o) => s + o.amount, 0);
                  const hasUnpaid = customerOrders.some((o) => !o.paid);
                  return (
                    <tr key={name}>
                      <td>{name}</td>
                      <td>{formatNaira(customerTotal)}</td>
                      <td style={{ color: hasUnpaid ? "#dc2626" : "#059669", fontWeight: 600 }}>
                        {hasUnpaid ? "Has Owing" : "Fully Paid"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {unpaidCustomers.length > 0 && (
              <>
                <h2>People Owing ({unpaidCustomers.length})</h2>
                <table>
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>Owed Amount</th>
                      <th>Items</th>
                    </tr>
                  </thead>
                  <tbody>
                    {unpaidCustomers.map((name) => {
                      const owing = unpaidOrders.filter((o) => o.customerName === name);
                      const owedTotal = owing.reduce((s, o) => s + o.amount, 0);
                      return (
                        <tr key={name}>
                          <td>{name}</td>
                          <td style={{ color: "#dc2626", fontWeight: 600 }}>{formatNaira(owedTotal)}</td>
                          <td>{owing.map((o) => o.item).join(", ")}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </>
            )}

            {paidCustomers.length > 0 && (
              <>
                <h2>People Who Paid ({paidCustomers.length})</h2>
                <table>
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>Amount Paid</th>
                      <th>Items</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paidCustomers.map((name) => {
                      const paidList = paidOrders.filter((o) => o.customerName === name);
                      const paidTotal = paidList.reduce((s, o) => s + o.amount, 0);
                      return (
                        <tr key={name}>
                          <td>{name}</td>
                          <td style={{ color: "#059669", fontWeight: 600 }}>{formatNaira(paidTotal)}</td>
                          <td>{paidList.map((o) => o.item).join(", ")}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </>
            )}

            <p className="meta" style={{ marginTop: 24 }}>
              Total Revenue: {formatNaira(totalRevenue)} | Paid: {formatNaira(totalPaid)} | Owing: {formatNaira(totalUnpaid)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
