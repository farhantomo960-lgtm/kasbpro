// Core domain types for KasbPro — aligned with backend.d.ts canister types

// ── Backend-native types (mirroring backend.d.ts) ────────────────────────────
export type {
  CustomerView,
  ProductView,
  InvoiceView,
  DashboardStats,
  SalesDataPoint,
  ChatMessage,
  CustomerInput,
  ProductInput,
  InvoiceInput,
  InvoiceItem,
  CustomerId,
  ProductId,
  InvoiceId,
  Timestamp,
} from "@/backend";

export { InvoiceStatus, ChatRole } from "@/backend";

// ── UI-layer aliases for convenience ─────────────────────────────────────────
import type { CustomerView, InvoiceView, ProductView } from "@/backend";

export type Customer = CustomerView;
export type Product = ProductView;
export type Invoice = InvoiceView;

// ── Form types ────────────────────────────────────────────────────────────────

export interface CustomerFormData {
  name: string;
  email: string;
  phone: string;
  address: string;
}

export interface ProductFormData {
  name: string;
  sku: string;
  description: string;
  category: string;
  unitPrice: number;
  quantity: bigint;
  reorderLevel: bigint;
}

export interface InvoiceFormData {
  customerId: bigint;
  customerName: string;
  items: Array<{
    productId: bigint;
    productName: string;
    quantity: bigint;
    unitPrice: number;
    lineTotal: number;
  }>;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
}
