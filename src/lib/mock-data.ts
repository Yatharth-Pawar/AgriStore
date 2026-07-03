import type { Category, Product, Order, DeliveryBoy } from "./types";

export const categories: Category[] = [
  { id: "c1", name: "Pesticides", slug: "pesticides" },
  { id: "c2", name: "Fertilizers", slug: "fertilizers" },
  { id: "c3", name: "Seeds", slug: "seeds" },
  { id: "c4", name: "Tools", slug: "tools" },
  { id: "c5", name: "Irrigation", slug: "irrigation" },
];

const img = (seed: string) =>
  `https://images.unsplash.com/photo-${seed}?w=800&q=80&auto=format&fit=crop`;

export const products: Product[] = [
  {
    id: "p1",
    name: "NeemGuard Bio-Pesticide",
    slug: "neemguard-bio-pesticide",
    categoryId: "c1",
    brand: "AgriPure",
    shortDescription: "Cold-pressed neem oil concentrate for organic pest control.",
    description:
      "NeemGuard is a broad-spectrum bio-pesticide derived from cold-pressed neem seed kernels. Safe for beneficial insects when used as directed. Approved for organic farming.",
    images: [img("1592982537447-6f2a6a0c66db"), img("1500937386664-56d1dfef3854")],
    rating: 4.6,
    reviews: 128,
    tags: ["organic", "bio"],
    variants: [
      { id: "p1v1", sku: "NG-010", label: "10 ml", price: 49, mrp: 60, stock: 240, lowStockAt: 30 },
      { id: "p1v2", sku: "NG-050", label: "50 ml", price: 199, mrp: 240, stock: 80, lowStockAt: 20 },
      { id: "p1v3", sku: "NG-100", label: "100 ml", price: 349, mrp: 420, stock: 45, lowStockAt: 15 },
      { id: "p1v4", sku: "NG-500", label: "500 ml", price: 1499, mrp: 1800, stock: 12, lowStockAt: 10 },
    ],
  },
  {
    id: "p2",
    name: "GrowMax NPK 19-19-19",
    slug: "growmax-npk-191919",
    categoryId: "c2",
    brand: "FarmRich",
    shortDescription: "Balanced water-soluble fertilizer for all crop stages.",
    description:
      "Fully water-soluble balanced NPK fertilizer. Ideal for drip and foliar application across vegetables, fruits, and field crops.",
    images: [img("1416879595882-3373a0480b5b")],
    rating: 4.8,
    reviews: 342,
    variants: [
      { id: "p2v1", sku: "GM-500", label: "500 g", price: 220, mrp: 260, stock: 150, lowStockAt: 25 },
      { id: "p2v2", sku: "GM-1K", label: "1 kg", price: 399, mrp: 480, stock: 90, lowStockAt: 20 },
      { id: "p2v3", sku: "GM-5K", label: "5 kg", price: 1799, mrp: 2100, stock: 25, lowStockAt: 10 },
    ],
  },
  {
    id: "p3",
    name: "Tomato Hybrid Seeds — Ruby F1",
    slug: "tomato-ruby-f1",
    categoryId: "c3",
    brand: "SeedCraft",
    shortDescription: "High-yield determinate hybrid, disease resistant.",
    description: "Determinate hybrid tomato with excellent shelf life. Resistant to TYLCV and Fusarium wilt.",
    images: [img("1592841200221-a6898f307baa")],
    rating: 4.5,
    reviews: 210,
    variants: [
      { id: "p3v1", sku: "TR-10", label: "10 g", price: 149, mrp: 180, stock: 300, lowStockAt: 40 },
      { id: "p3v2", sku: "TR-50", label: "50 g", price: 599, mrp: 720, stock: 60, lowStockAt: 15 },
    ],
  },
  {
    id: "p4",
    name: "Stainless Pruning Shears",
    slug: "pruning-shears",
    categoryId: "c4",
    brand: "AgriPure",
    shortDescription: "Ergonomic bypass pruners with sap groove.",
    description: "Forged stainless bypass pruners with cushioned grip. Ideal for orchards and nurseries.",
    images: [img("1416879595882-3373a0480b5b")],
    rating: 4.7,
    reviews: 96,
    variants: [
      { id: "p4v1", sku: "PS-STD", label: "Standard", price: 549, mrp: 699, stock: 40, lowStockAt: 10 },
      { id: "p4v2", sku: "PS-PRO", label: "Pro", price: 899, mrp: 1100, stock: 18, lowStockAt: 8 },
    ],
  },
  {
    id: "p5",
    name: "Drip Irrigation Starter Kit",
    slug: "drip-irrigation-kit",
    categoryId: "c5",
    brand: "AquaFarm",
    shortDescription: "Complete drip kit for 1/4 acre with emitters.",
    description: "Includes mainline, laterals, pressure-compensating emitters, filter, and connectors. Field-tested for 3 seasons.",
    images: [img("1500937386664-56d1dfef3854")],
    rating: 4.4,
    reviews: 74,
    variants: [
      { id: "p5v1", sku: "DK-Q", label: "1/4 Acre", price: 4999, mrp: 5800, stock: 8, lowStockAt: 5 },
      { id: "p5v2", sku: "DK-H", label: "1/2 Acre", price: 8999, mrp: 10500, stock: 4, lowStockAt: 3 },
    ],
  },
  {
    id: "p6",
    name: "SulphurShield Fungicide",
    slug: "sulphurshield",
    categoryId: "c1",
    brand: "FarmRich",
    shortDescription: "Wettable sulphur 80% WDG for mite and mildew control.",
    description: "Broad-spectrum contact fungicide-cum-acaricide. Safe interval 5 days.",
    images: [img("1592982537447-6f2a6a0c66db")],
    rating: 4.3,
    reviews: 55,
    variants: [
      { id: "p6v1", sku: "SS-250", label: "250 g", price: 189, mrp: 220, stock: 60, lowStockAt: 20 },
      { id: "p6v2", sku: "SS-1K", label: "1 kg", price: 649, mrp: 780, stock: 22, lowStockAt: 10 },
    ],
  },
];

export const deliveryBoys: DeliveryBoy[] = [
  { id: "d1", name: "Ravi Patil", phone: "+91 98200 11111", active: true },
  { id: "d2", name: "Suresh Kadam", phone: "+91 98200 22222", active: true },
  { id: "d3", name: "Amit Jadhav", phone: "+91 98200 33333", active: false },
];

// Serviceable pincodes for demo
export const serviceablePincodes = new Set([
  "400001", "400002", "400020", "411001", "411014", "411045",
  "422001", "431001", "440001", "560001", "500001",
]);

export const orders: Order[] = [
  {
    id: "o1",
    code: "AGS-2411-0001",
    customerId: "u2",
    customerName: "Priya Sharma",
    items: [
      { productId: "p1", variantId: "p1v2", name: "NeemGuard Bio-Pesticide", variantLabel: "50 ml", price: 199, qty: 2 },
      { productId: "p2", variantId: "p2v2", name: "GrowMax NPK 19-19-19", variantLabel: "1 kg", price: 399, qty: 1 },
    ],
    subtotal: 797,
    shipping: 60,
    tax: 40,
    total: 897,
    status: "ASSIGNED",
    address: {
      fullName: "Priya Sharma",
      phone: "+91 90000 12345",
      line1: "12 Green Fields Society",
      line2: "Kothrud",
      city: "Pune",
      state: "Maharashtra",
      pincode: "411014",
      lat: 18.5074,
      lng: 73.8077,
    },
    createdAt: new Date(Date.now() - 3600_000 * 6).toISOString(),
    assignedTo: "d1",
    assignedToName: "Ravi Patil",
    paymentMethod: "RAZORPAY",
    paymentStatus: "PAID",
  },
  {
    id: "o2",
    code: "AGS-2411-0002",
    customerId: "u3",
    customerName: "Vikas Deshmukh",
    items: [
      { productId: "p5", variantId: "p5v1", name: "Drip Irrigation Starter Kit", variantLabel: "1/4 Acre", price: 4999, qty: 1 },
    ],
    subtotal: 4999,
    shipping: 0,
    tax: 250,
    total: 5249,
    status: "PENDING",
    address: {
      fullName: "Vikas Deshmukh",
      phone: "+91 90000 99999",
      line1: "Plot 44 MIDC",
      city: "Nashik",
      state: "Maharashtra",
      pincode: "422001",
      lat: 19.9975,
      lng: 73.7898,
    },
    createdAt: new Date(Date.now() - 3600_000 * 2).toISOString(),
    paymentMethod: "COD",
    paymentStatus: "PENDING",
  },
  {
    id: "o3",
    code: "AGS-2411-0003",
    customerId: "u2",
    customerName: "Priya Sharma",
    items: [
      { productId: "p3", variantId: "p3v1", name: "Tomato Hybrid Seeds — Ruby F1", variantLabel: "10 g", price: 149, qty: 3 },
    ],
    subtotal: 447,
    shipping: 40,
    tax: 22,
    total: 509,
    status: "DELIVERED",
    address: {
      fullName: "Priya Sharma",
      phone: "+91 90000 12345",
      line1: "12 Green Fields Society",
      city: "Pune",
      state: "Maharashtra",
      pincode: "411014",
      lat: 18.5074,
      lng: 73.8077,
    },
    createdAt: new Date(Date.now() - 3600_000 * 72).toISOString(),
    assignedTo: "d2",
    assignedToName: "Suresh Kadam",
    paymentMethod: "RAZORPAY",
    paymentStatus: "PAID",
  },
];
