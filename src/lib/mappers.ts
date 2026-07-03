import type {
  Category,
  Product,
  ProductVariant,
  Order,
  OrderStatus,
  DeliveryBoy,
  Address,
  User,
  Role,
} from "./types";

// Backend DTO shapes (Spring Boot /api/v1)

export interface PageDto<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface BackendCategory {
  id: number;
  slug: string;
  name: string;
  imageUrl?: string;
  sortOrder?: number;
}

export interface BackendVariant {
  id: number;
  sku: string;
  label: string;
  price: number | string;
  mrp: number | string;
  stockQuantity: number;
  active: boolean;
  imageUrls: string[];
  weightKg?: number | string;
}

export interface BackendProduct {
  id: number;
  slug: string;
  name: string;
  description: string;
  brand?: string;
  categoryId: number;
  categoryName?: string;
  featured: boolean;
  averageRating?: number | string;
  reviewCount: number;
  variants: BackendVariant[];
  createdAt: string;
}

export interface BackendOrderItem {
  id?: number;
  sku: string;
  productName: string;
  variantLabel: string;
  quantity: number;
  unitPrice: number | string;
  totalPrice?: number | string;
  imageUrl?: string;
}

export interface BackendOrder {
  id: number;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  paymentMethod?: string;
  subtotal: number | string;
  taxAmount: number | string;
  deliveryCharge: number | string;
  totalAmount: number | string;
  shippingLine1: string;
  shippingLine2?: string;
  shippingCity: string;
  shippingState: string;
  shippingPincode: string;
  shippingPhone: string;
  shippingLatitude?: number;
  shippingLongitude?: number;
  customerId?: number;
  customerName?: string;
  assignedToId?: number;
  assignedToName?: string;
  items: BackendOrderItem[];
  createdAt: string;
}

export interface AuthDto {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  userId: number;
  email: string;
  fullName: string;
  roles: string[];
}

const num = (v: number | string | undefined | null): number =>
  v == null ? 0 : typeof v === "number" ? v : parseFloat(String(v));

const STATUS_MAP: Record<string, OrderStatus> = {
  PENDING: "PENDING",
  CONFIRMED: "CONFIRMED",
  PROCESSING: "PACKED",
  PACKED: "PACKED",
  ASSIGNED: "ASSIGNED",
  OUT_FOR_DELIVERY: "OUT_FOR_DELIVERY",
  DELIVERED: "DELIVERED",
  CANCELLED: "CANCELLED",
};

export function mapRole(roles: string[]): Role {
  if (roles.includes("ROLE_ADMIN")) return "ADMIN";
  if (roles.includes("ROLE_DELIVERY_BOY")) return "DELIVERY";
  return "CUSTOMER";
}

export function mapUser(dto: AuthDto): User {
  return {
    id: String(dto.userId),
    name: dto.fullName,
    email: dto.email,
    role: mapRole(dto.roles),
    phone: dto.email.includes("@agristore.in") && /^\d+@/.test(dto.email)
      ? dto.email.split("@")[0]
      : undefined,
  };
}

export function mapCategory(c: BackendCategory): Category {
  return {
    id: String(c.id),
    name: c.name,
    slug: c.slug,
    image: c.imageUrl || undefined,
  };
}

function mapVariant(v: BackendVariant, productId: string): ProductVariant {
  return {
    id: String(v.id),
    sku: v.sku,
    label: v.label,
    price: num(v.price),
    mrp: num(v.mrp),
    stock: v.stockQuantity,
    lowStockAt: 10,
  };
}

export function mapProduct(p: BackendProduct): Product {
  const images = p.variants.flatMap((v) => v.imageUrls ?? []).filter(Boolean);
  const uniqueImages = [...new Set(images)];
  return {
    id: String(p.id),
    name: p.name,
    slug: p.slug,
    categoryId: String(p.categoryId),
    shortDescription: p.description.slice(0, 120),
    description: p.description,
    images: uniqueImages.length > 0 ? uniqueImages : ["https://placehold.co/400x400/22c55e/ffffff?text=AgriStore"],
    variants: p.variants.map((v) => mapVariant(v, String(p.id))),
    brand: p.brand,
    rating: num(p.averageRating),
    reviews: p.reviewCount,
    tags: [],
  };
}

function mapAddress(o: BackendOrder): Address {
  return {
    fullName: o.customerName ?? "Customer",
    phone: o.shippingPhone,
    line1: o.shippingLine1,
    line2: o.shippingLine2,
    city: o.shippingCity,
    state: o.shippingState,
    pincode: o.shippingPincode,
    lat: o.shippingLatitude,
    lng: o.shippingLongitude,
  };
}

export function mapOrder(o: BackendOrder): Order {
  const status = STATUS_MAP[o.status] ?? "PENDING";
  const paid = o.paymentStatus === "CAPTURED" || o.paymentStatus === "AUTHORIZED";
  return {
    id: String(o.id),
    code: o.orderNumber,
    customerId: o.customerId != null ? String(o.customerId) : "",
    customerName: o.customerName ?? "Customer",
    items: o.items.map((it) => ({
      productId: "",
      variantId: String(it.id ?? it.sku),
      name: it.productName,
      variantLabel: it.variantLabel,
      price: num(it.unitPrice),
      qty: it.quantity,
    })),
    subtotal: num(o.subtotal),
    shipping: num(o.deliveryCharge),
    tax: num(o.taxAmount),
    total: num(o.totalAmount),
    status,
    address: mapAddress(o),
    createdAt: o.createdAt,
    assignedTo: o.assignedToId != null ? String(o.assignedToId) : undefined,
    assignedToName: o.assignedToName,
    paymentMethod: (o.paymentMethod === "RAZORPAY" ? "RAZORPAY" : "COD") as "COD" | "RAZORPAY",
    paymentStatus: paid ? "PAID" : o.paymentStatus === "FAILED" ? "FAILED" : "PENDING",
  };
}

export function mapDeliveryBoy(d: { id: number; name: string; phone: string; active: boolean }): DeliveryBoy {
  return { id: String(d.id), name: d.name, phone: d.phone, active: d.active };
}

export function toBackendStatus(status: OrderStatus): string {
  if (status === "PACKED") return "PROCESSING";
  return status;
}
