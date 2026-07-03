import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { Order } from "@/lib/types";
import { inr } from "@/lib/format";

export function generateInvoice(order: Order): jsPDF {
  const doc = new jsPDF();
  doc.setFontSize(20);
  doc.setTextColor(40, 90, 55);
  doc.text("AgriStore", 14, 20);
  doc.setFontSize(10);
  doc.setTextColor(90);
  doc.text("Tax Invoice", 14, 27);

  doc.setFontSize(9);
  doc.text(`Invoice #: ${order.code}`, 140, 20);
  doc.text(`Date: ${new Date(order.createdAt).toLocaleDateString("en-IN")}`, 140, 25);
  doc.text(`Payment: ${order.paymentMethod}`, 140, 30);

  doc.setFontSize(10);
  doc.setTextColor(30);
  doc.text("Bill to:", 14, 42);
  doc.setFontSize(9);
  doc.setTextColor(70);
  const a = order.address;
  doc.text(
    [a.fullName, a.phone, a.line1, a.line2 ?? "", `${a.city}, ${a.state} ${a.pincode}`]
      .filter(Boolean).join("\n"),
    14, 48
  );

  autoTable(doc, {
    startY: 80,
    head: [["#", "Item", "Variant", "Qty", "Price", "Total"]],
    body: order.items.map((it, i) => [
      String(i + 1), it.name, it.variantLabel, String(it.qty),
      inr(it.price), inr(it.price * it.qty),
    ]),
    styles: { fontSize: 9 },
    headStyles: { fillColor: [40, 90, 55] },
  });

  const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;
  doc.setFontSize(10);
  doc.text(`Subtotal: ${inr(order.subtotal)}`, 140, finalY);
  doc.text(`Shipping: ${inr(order.shipping)}`, 140, finalY + 6);
  doc.text(`Tax: ${inr(order.tax)}`, 140, finalY + 12);
  doc.setFontSize(12);
  doc.setTextColor(40, 90, 55);
  doc.text(`Total: ${inr(order.total)}`, 140, finalY + 22);

  doc.setFontSize(8);
  doc.setTextColor(120);
  doc.text("Thank you for shopping with AgriStore. For support: support@agristore.in",
    14, 285);
  return doc;
}

export function downloadInvoice(order: Order) {
  generateInvoice(order).save(`invoice-${order.code}.pdf`);
}
