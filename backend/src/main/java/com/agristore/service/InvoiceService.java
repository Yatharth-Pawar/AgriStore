package com.agristore.service;

import com.agristore.domain.entity.Invoice;
import com.agristore.domain.entity.Order;
import com.agristore.exception.AgriStoreException;
import com.agristore.repository.InvoiceRepository;
import com.agristore.repository.OrderRepository;
import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.time.Year;
import java.util.concurrent.atomic.AtomicInteger;

@Service
@RequiredArgsConstructor
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final OrderRepository orderRepository;

    @Value("${agristore.invoice.company-name:AgriStore Pvt. Ltd.}")
    private String companyName;

    @Value("${agristore.invoice.company-address:Pune, Maharashtra, India}")
    private String companyAddress;

    private static final AtomicInteger INVOICE_SEQ = new AtomicInteger(1);

    @Transactional
    public byte[] generateInvoicePdf(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> AgriStoreException.notFound("Order not found"));

        Invoice invoice = invoiceRepository.findByOrderId(orderId)
                .orElseGet(() -> {
                    Invoice inv = Invoice.builder()
                            .invoiceNumber(generateInvoiceNumber())
                            .order(order)
                            .generated(true)
                            .build();
                    return invoiceRepository.save(inv);
                });

        return buildPdf(order, invoice.getInvoiceNumber());
    }

    private byte[] buildPdf(Order order, String invoiceNumber) {
        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4);
            PdfWriter.getInstance(document, baos);
            document.open();

            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18);
            Font normalFont = FontFactory.getFont(FontFactory.HELVETICA, 10);

            document.add(new Paragraph(companyName, titleFont));
            document.add(new Paragraph(companyAddress, normalFont));
            document.add(Chunk.NEWLINE);
            document.add(new Paragraph("INVOICE: " + invoiceNumber, titleFont));
            document.add(new Paragraph("Order: " + order.getOrderNumber(), normalFont));
            document.add(new Paragraph("Date: " + order.getCreatedAt(), normalFont));
            document.add(Chunk.NEWLINE);

            PdfPTable table = new PdfPTable(4);
            table.setWidthPercentage(100);
            addHeader(table, "Item");
            addHeader(table, "Qty");
            addHeader(table, "Price");
            addHeader(table, "Total");

            order.getItems().forEach(item -> {
                table.addCell(new PdfPCell(new Phrase(item.getProductName() + " (" + item.getVariantLabel() + ")", normalFont)));
                table.addCell(new PdfPCell(new Phrase(String.valueOf(item.getQuantity()), normalFont)));
                table.addCell(new PdfPCell(new Phrase("₹" + item.getUnitPrice(), normalFont)));
                table.addCell(new PdfPCell(new Phrase("₹" + item.getTotalPrice(), normalFont)));
            });

            document.add(table);
            document.add(Chunk.NEWLINE);
            document.add(new Paragraph("Subtotal: ₹" + order.getSubtotal(), normalFont));
            document.add(new Paragraph("Tax: ₹" + order.getTaxAmount(), normalFont));
            document.add(new Paragraph("Delivery: ₹" + order.getDeliveryCharge(), normalFont));
            document.add(new Paragraph("Total: ₹" + order.getTotalAmount(), titleFont));

            document.close();
            return baos.toByteArray();
        } catch (Exception e) {
            throw AgriStoreException.badRequest("Failed to generate invoice PDF");
        }
    }

    private void addHeader(PdfPTable table, String text) {
        Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10);
        PdfPCell cell = new PdfPCell(new Phrase(text, headerFont));
        cell.setBackgroundColor(new java.awt.Color(220, 220, 220));
        table.addCell(cell);
    }

    private String generateInvoiceNumber() {
        return "INV-" + Year.now().getValue() + "-" + String.format("%06d", INVOICE_SEQ.getAndIncrement());
    }
}
