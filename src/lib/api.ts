import type {
  Category, Product, Order, OrderStatus, DeliveryBoy, Address, CartLine, User,
} from "./types";
import {
  mapCategory, mapProduct, mapOrder, mapDeliveryBoy, mapUser, toBackendStatus,
  type PageDto, type BackendCategory, type BackendProduct, type BackendOrder,
  type AuthDto,
} from "./mappers";

const BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";
const API = `${BASE}/api/v1`;

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("agristore.jwt");
}

function setTokens(access: string, refresh: string) {
  localStorage.setItem("agristore.jwt", access);
  localStorage.setItem("agristore.refresh", refresh);
}

function clearTokens() {
  localStorage.removeItem("agristore.jwt");
  localStorage.removeItem("agristore.refresh");
}

async function http<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      ...(init?.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });
  if (res.status === 401 && token) {
    clearTokens();
    throw new Error("Session expired — please sign in again");
  }
  if (!res.ok) {
    const text = await res.text();
    try {
      const json = JSON.parse(text) as { message?: string };
      throw new Error(json.message ?? text);
    } catch {
      throw new Error(text || `API ${res.status}`);
    }
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

function unwrapPage<T>(page: PageDto<T>): T[] {
  return page.content ?? [];
}

export const api = {
  // Auth
  login: async (email: string, password: string): Promise<User> => {
    const dto = await http<AuthDto>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setTokens(dto.accessToken, dto.refreshToken);
    return mapUser(dto);
  },

  register: async (payload: {
    email: string;
    fullName: string;
    phone: string;
    password: string;
    role?: "CUSTOMER" | "DELIVERY";
  }): Promise<User> => {
    const dto = await http<AuthDto>("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        email: payload.email,
        fullName: payload.fullName,
        phone: payload.phone,
        password: payload.password,
        roles: [payload.role === "DELIVERY" ? "ROLE_DELIVERY_BOY" : "ROLE_CUSTOMER"],
      }),
    });
    setTokens(dto.accessToken, dto.refreshToken);
    return mapUser(dto);
  },

  sendOtp: (phone: string) =>
    http<{ message: string }>("/auth/otp/send", {
      method: "POST",
      body: JSON.stringify({ phone: phone.replace(/\D/g, "").slice(-10), purpose: "LOGIN" }),
    }),

  loginWithOtp: async (phone: string, otp: string): Promise<User> => {
    const normalized = phone.replace(/\D/g, "").slice(-10);
    const dto = await http<AuthDto>("/auth/otp/login", {
      method: "POST",
      body: JSON.stringify({ phone: normalized, otp }),
    });
    setTokens(dto.accessToken, dto.refreshToken);
    return mapUser(dto);
  },

  logout: async () => {
    try {
      await http("/auth/logout", { method: "POST" });
    } finally {
      clearTokens();
    }
  },

  // Catalog
  listCategories: async (): Promise<Category[]> => {
    const data = await http<BackendCategory[]>("/categories");
    return data.map(mapCategory);
  },

  listProducts: async (params?: { categoryId?: string; q?: string }): Promise<Product[]> => {
    const qs = new URLSearchParams();
    qs.set("size", "100");
    if (params?.categoryId) qs.set("categoryId", params.categoryId);
    if (params?.q) qs.set("search", params.q);
    const page = await http<PageDto<BackendProduct>>(`/products?${qs}`);
    return unwrapPage(page).map(mapProduct);
  },

  getProduct: async (id: string): Promise<Product> => {
    const p = await http<BackendProduct>(`/products/${id}`);
    return mapProduct(p);
  },

  // Orders
  listOrders: async (filter?: { customerId?: string; deliveryId?: string; status?: OrderStatus }) => {
    if (filter?.deliveryId) {
      const page = await http<PageDto<BackendOrder>>("/orders/delivery/mine?size=100");
      return unwrapPage(page).map(mapOrder);
    }
    const page = await http<PageDto<BackendOrder>>("/orders?size=100");
    return unwrapPage(page).map(mapOrder);
  },

  listAllOrders: async (): Promise<Order[]> => {
    const page = await http<PageDto<BackendOrder>>("/admin/orders?size=200");
    return unwrapPage(page).map(mapOrder);
  },

  getOrder: async (id: string): Promise<Order> => {
    const o = await http<BackendOrder>(`/orders/${id}`);
    return mapOrder(o);
  },

  placeOrder: async (payload: {
    customer: User;
    lines: CartLine[];
    address: Address;
    paymentMethod: "COD" | "RAZORPAY";
  }): Promise<Order> => {
    const body = {
      items: payload.lines.map((l) => ({
        variantId: Number(l.variantId),
        quantity: l.qty,
      })),
      shippingLine1: payload.address.line1,
      shippingLine2: payload.address.line2 ?? "",
      shippingCity: payload.address.city,
      shippingState: payload.address.state,
      shippingPincode: payload.address.pincode,
      shippingPhone: payload.address.phone.replace(/\D/g, "").slice(-10),
      shippingLatitude: payload.address.lat,
      shippingLongitude: payload.address.lng,
      paymentMethod: payload.paymentMethod,
    };
    const o = await http<BackendOrder>("/orders", { method: "POST", body: JSON.stringify(body) });
    return mapOrder(o);
  },

  updateOrderStatus: async (id: string, status: OrderStatus): Promise<Order> => {
    await http(`/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status: toBackendStatus(status) }),
    });
    return api.getOrder(id);
  },

  assignDelivery: async (orderId: string, deliveryBoyId: string): Promise<Order> => {
    await http("/admin/delivery/assign", {
      method: "POST",
      body: JSON.stringify({ orderId: Number(orderId), deliveryBoyId: Number(deliveryBoyId) }),
    });
    return api.getOrder(orderId);
  },

  listDeliveryBoys: async (): Promise<DeliveryBoy[]> => {
    const data = await http<{ id: number; name: string; phone: string; active: boolean }[]>(
      "/admin/delivery-boys"
    );
    return data.map(mapDeliveryBoy);
  },

  checkPincode: async (pincode: string): Promise<{ serviceable: boolean }> => {
    const r = await http<{ serviceable: boolean }>(`/pincodes/check/${pincode}`);
    return { serviceable: r.serviceable };
  },

  // Payments
  createPayment: (orderId: string) =>
    http<{ mock?: boolean; razorpayOrderId?: string; amount?: number; orderId?: number; message?: string }>(
      `/payments/create/${orderId}`,
      { method: "POST" }
    ),

  mockCapturePayment: (orderId: string) =>
    http<{ message: string }>(`/payments/mock/${orderId}`, { method: "POST" }),

  verifyPayment: (payload: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) =>
    http<{ message: string }>("/payments/verify", { method: "POST", body: JSON.stringify(payload) }),

  // Admin
  uploadImage: async (file: File, folder = "products"): Promise<string> => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", folder);
    const r = await http<{ url: string }>("/admin/upload", { method: "POST", body: fd });
    return r.url;
  },

  createProduct: async (payload: {
    nameEn: string;
    descriptionEn: string;
    brand?: string;
    categoryId: string;
    featured?: boolean;
    variants: { sku: string; label: string; price: number; mrp: number; stockQuantity: number; imageUrls: string[] }[];
  }): Promise<Product> => {
    const p = await http<BackendProduct>("/admin/products", {
      method: "POST",
      body: JSON.stringify({
        ...payload,
        categoryId: Number(payload.categoryId),
        featured: payload.featured ?? false,
        variants: payload.variants.map((v) => ({
          ...v,
          lowStockThreshold: 10,
        })),
      }),
    });
    return mapProduct(p);
  },

  adjustStock: (variantId: string, quantityChange: number) =>
    http(`/admin/inventory/${variantId}?quantityChange=${quantityChange}`, { method: "PATCH" }),
};

export { clearTokens, getToken };
