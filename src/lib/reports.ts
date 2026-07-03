import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { Order } from "@/lib/types";
import { inr } from "@/lib/format";

export function exportOrdersExcel(orders: Order[]) {
  const rows = orders.map((o) => ({
    Code: o.code,
    Customer: o.customerName,
    Date: new Date(o.createdAt).toLocaleString("en-IN"),
    Status: o.status,
    Items: o.items.length,
    Subtotal: o.subtotal,
    Shipping: o.shipping,
    Tax: o.tax,
    Total: o.total,
    Payment: o.paymentMethod,
    City: o.address.city,
    Pincode: o.address.pincode,
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Orders");
  XLSX.writeFile(wb, `orders-${Date.now()}.xlsx`);
}

export function exportOrdersPdf(orders: Order[]) {
  const doc = new jsPDF({ orientation: "landscape" });
  doc.setFontSize(14);
  doc.text("AgriStore — Orders Report", 14, 15);
  autoTable(doc, {
    startY: 22,
    head: [["Code", "Customer", "Date", "Status", "Payment", "Total"]],
    body: orders.map((o) => [
      o.code, o.customerName,
      new Date(o.createdAt).toLocaleDateString("en-IN"),
      o.status, o.paymentMethod, inr(o.total),
    ]),
    styles: { fontSize: 9 },
    headStyles: { fillColor: [40, 90, 55] },
  });
  doc.save(`orders-${Date.now()}.pdf`);
}
