export function downloadCSV(headers: string[], rows: (string | number)[][], filename: string) {
  const csvContent = [
    headers.join(","),
    ...rows.map((row) =>
      row
        .map((cell) => {
          const str = String(cell);
          if (str.includes(",") || str.includes('"') || str.includes("\n")) {
            return `"${str.replace(/"/g, '""')}"`;
          }
          return str;
        })
        .join(",")
    ),
  ].join("\n");

  const BOM = "\uFEFF";
  const blob = new Blob([BOM + csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportOrdersCSV(
  orders: {
    customerName: string;
    item: string;
    amount: number;
    quantity: number;
    paid: boolean;
    note?: string;
  }[]
) {
  const headers = ["Customer", "Item", "Quantity", "Amount (₦)", "Status", "Note"];
  const rows = orders.map((o) => [
    o.customerName,
    o.item,
    o.quantity,
    o.amount,
    o.paid ? "Paid" : "Not Paid",
    o.note || "",
  ]);
  const date = new Date().toISOString().slice(0, 10);
  downloadCSV(headers, rows, `carygo-orders-${date}.csv`);
}

export function exportEntriesCSV(
  entries: {
    name: string;
    amount: number;
    quantity: number;
    date: string;
    note?: string;
  }[]
) {
  const headers = ["Name", "Date", "Amount (₦)", "Quantity", "Note"];
  const rows = entries.map((e) => [
    e.name,
    e.date,
    e.amount,
    e.quantity,
    e.note || "",
  ]);
  const date = new Date().toISOString().slice(0, 10);
  downloadCSV(headers, rows, `carygo-entries-${date}.csv`);
}
