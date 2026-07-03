// Domain types — mirror your Spring Boot DTOs.
// When the real API is ready, only src/lib/api.ts needs to change.

export type Role = "ADMIN" | "CUSTOMER" | "DELIVERY";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  image?: string;
}

export interface ProductVariant {
  id: string;
  sku: string;
  label: string;       // "10 ml", "50 ml", "1 kg"
  price: number;       // INR
  mrp: number;
  stock: number;
  lowStockAt: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  shortDescription: string;
  description: string;
  images: string[];
  variants: ProductVariant[];
  brand?: string;
  rating?: number;
  reviews?: number;
  tags?: string[];
}

export interface CartLine {
  productId: string;
  variantId: string;
  qty: number;
}

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PACKED"
  | "ASSIGNED"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED";

export interface OrderItem {
  productId: string;
  variantId: string;
  name: string;
  variantLabel: string;
  price: number;
  qty: number;
}

export interface Address {
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  lat?: number;
  lng?: number;
}

export interface Order {
  id: string;
  code: string;
  customerId: string;
  customerName: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  status: OrderStatus;
  address: Address;
  createdAt: string;
  assignedTo?: string;      // delivery boy id
  assignedToName?: string;
  paymentMethod: "COD" | "RAZORPAY";
  paymentStatus: "PENDING" | "PAID" | "FAILED";
}

export interface DeliveryBoy {
  id: string;
  name: string;
  phone: string;
  active: boolean;
}
