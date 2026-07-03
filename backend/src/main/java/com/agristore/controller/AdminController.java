package com.agristore.controller;

import com.agristore.domain.enums.OrderStatus;
import com.agristore.dto.common.PageResponse;
import com.agristore.dto.dashboard.DashboardStatsResponse;
import com.agristore.dto.order.OrderDetailResponse;
import com.agristore.dto.product.CreateProductRequest;
import com.agristore.dto.product.ProductResponse;
import com.agristore.dto.user.DeliveryBoyResponse;
import com.agristore.domain.enums.RoleType;
import com.agristore.repository.UserRepository;
import com.agristore.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
@Tag(name = "Admin")
public class AdminController {

    private final DashboardService dashboardService;
    private final OrderService orderService;
    private final DeliveryService deliveryService;
    private final InvoiceService invoiceService;
    private final ReportService reportService;
    private final AuditService auditService;
    private final CloudinaryService cloudinaryService;
    private final ProductService productService;
    private final UserRepository userRepository;

    @GetMapping("/dashboard")
    @Operation(summary = "Get admin dashboard analytics")
    public ResponseEntity<DashboardStatsResponse> dashboard() {
        return ResponseEntity.ok(dashboardService.getStats());
    }

    @GetMapping("/orders")
    @Operation(summary = "List all orders")
    public ResponseEntity<PageResponse<OrderDetailResponse>> listOrders(
            @PageableDefault(size = 100) Pageable pageable) {
        return ResponseEntity.ok(PageResponse.from(orderService.getAllOrders(pageable)));
    }

    @GetMapping("/delivery-boys")
    @Operation(summary = "List active delivery personnel")
    public ResponseEntity<List<DeliveryBoyResponse>> deliveryBoys() {
        var boys = userRepository.findByRolesContaining(RoleType.ROLE_DELIVERY_BOY).stream()
                .map(u -> new DeliveryBoyResponse(u.getId(), u.getFullName(), u.getPhone(), u.isActive()))
                .toList();
        return ResponseEntity.ok(boys);
    }

    @PostMapping("/products")
    @Operation(summary = "Create a new product with variants")
    public ResponseEntity<ProductResponse> createProduct(@Valid @RequestBody CreateProductRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.createProduct(request));
    }

    @PatchMapping("/orders/{id}/status")
    @Operation(summary = "Update order status")
    public ResponseEntity<?> updateOrderStatus(@PathVariable Long id, @RequestParam OrderStatus status) {
        return ResponseEntity.ok(orderService.updateStatus(id, status));
    }

    @PostMapping("/delivery/assign")
    @Operation(summary = "Assign delivery boy to order")
    public ResponseEntity<?> assignDelivery(@RequestBody Map<String, Object> body) {
        Long orderId = Long.valueOf(body.get("orderId").toString());
        Long deliveryBoyId = Long.valueOf(body.get("deliveryBoyId").toString());
        String notes = body.getOrDefault("notes", "").toString();
        return ResponseEntity.ok(deliveryService.assignDelivery(orderId, deliveryBoyId, notes));
    }

    @GetMapping("/orders/{id}/invoice")
    @Operation(summary = "Download order invoice PDF")
    public ResponseEntity<byte[]> downloadInvoice(@PathVariable Long id) {
        byte[] pdf = invoiceService.generateInvoicePdf(id);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=invoice-" + id + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }

    @GetMapping("/reports/orders/excel")
    @Operation(summary = "Export orders report as Excel")
    public ResponseEntity<byte[]> exportOrders(@PageableDefault(size = 1000) Pageable pageable) throws IOException {
        byte[] excel = reportService.exportOrdersExcel(pageable);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=orders-report.xlsx")
                .contentType(MediaType.parseMediaType(
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(excel);
    }

    @GetMapping("/audit-logs")
    @Operation(summary = "Get audit logs")
    public ResponseEntity<?> auditLogs(@PageableDefault(size = 50) Pageable pageable) {
        return ResponseEntity.ok(auditService.getLogs(pageable));
    }

    @PostMapping("/upload")
    @Operation(summary = "Upload image to Cloudinary")
    public ResponseEntity<Map<String, String>> upload(
            @RequestParam("file") MultipartFile file,
            @RequestParam(defaultValue = "products") String folder) throws IOException {
        String url = cloudinaryService.uploadImage(file, folder);
        return ResponseEntity.ok(Map.of("url", url));
    }

    @PatchMapping("/inventory/{variantId}")
    @Operation(summary = "Adjust inventory stock")
    public ResponseEntity<?> adjustStock(
            @PathVariable Long variantId,
            @RequestParam int quantityChange) {
        return ResponseEntity.ok(productService.updateStock(variantId, quantityChange));
    }
}
