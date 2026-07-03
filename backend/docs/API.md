# AgriStore API Specification

Base URL: `/api/v1`

## Authentication

All protected endpoints require `Authorization: Bearer <access_token>` header.

### POST /auth/register

Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123",
  "fullName": "John Doe",
  "phone": "9876543210"
}
```

**Response:** `201 Created` — `AuthResponse`

### POST /auth/login

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123"
}
```

**Response:** `200 OK` — `AuthResponse`

### POST /auth/refresh

**Request Body:**
```json
{
  "refreshToken": "<refresh_token>"
}
```

### POST /auth/otp/send

**Request Body:**
```json
{
  "phone": "9876543210",
  "purpose": "PHONE_VERIFY"
}
```

### POST /auth/otp/verify

**Request Body:**
```json
{
  "phone": "9876543210",
  "otp": "123456",
  "purpose": "PHONE_VERIFY"
}
```

## Products

### GET /products

Query params: `page`, `size`, `categoryId`, `search`

Header: `Accept-Language: en|hi|mr`

**Response:** `PageResponse<ProductResponse>`

### GET /products/featured

**Response:** `PageResponse<ProductResponse>`

### GET /products/{slug}

**Response:** `ProductResponse` with variants array

## Categories

### GET /categories

**Response:** `Category[]`

## Orders

### POST /orders (Authenticated)

**Request Body:**
```json
{
  "items": [{ "variantId": 1, "quantity": 2 }],
  "shippingLine1": "Farm Road 12",
  "shippingCity": "Pune",
  "shippingState": "Maharashtra",
  "shippingPincode": "411001",
  "shippingPhone": "9876543210",
  "shippingLatitude": 18.5204,
  "shippingLongitude": 73.8567
}
```

### GET /orders (Authenticated)

**Response:** `PageResponse<OrderResponse>`

## Pincode

### GET /pincodes/check/{pincode}

**Response:**
```json
{
  "serviceable": true,
  "pincode": "411001",
  "city": "Pune",
  "state": "Maharashtra",
  "deliveryCharge": 30.00,
  "estimatedDeliveryDays": 2
}
```

## Payments

### POST /payments/create/{orderId}

Creates Razorpay order. Returns mock response if keys not configured.

### POST /payments/verify

Verifies Razorpay payment signature.

### POST /payments/mock/{orderId}

Test-only payment capture.

## Admin (ROLE_ADMIN required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /admin/dashboard | Analytics stats |
| PATCH | /admin/orders/{id}/status | Update order status |
| POST | /admin/delivery/assign | Assign delivery boy |
| GET | /admin/orders/{id}/invoice | Download PDF invoice |
| GET | /admin/reports/orders/excel | Export orders Excel |
| GET | /admin/audit-logs | View audit trail |
| POST | /admin/upload | Upload image to Cloudinary |
| PATCH | /admin/inventory/{variantId} | Adjust stock |

## Delivery (ROLE_DELIVERY_BOY or ADMIN)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /delivery/assignments | My delivery assignments |
| PATCH | /delivery/assignments/{id}/status | Update delivery status |

## Error Response Format

```json
{
  "status": 400,
  "code": "VALIDATION_ERROR",
  "message": "Validation failed",
  "timestamp": "2026-07-02T10:00:00Z",
  "fieldErrors": { "email": "must be a valid email" }
}
```
