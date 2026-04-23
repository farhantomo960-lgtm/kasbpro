import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface InvoiceInput {
    tax: number;
    customerName: string;
    total: number;
    discount: number;
    customerId: CustomerId;
    items: Array<InvoiceItem>;
    subtotal: number;
}
export interface ProductInput {
    sku: string;
    name: string;
    description: string;
    quantity: bigint;
    category: string;
    unitPrice: number;
    reorderLevel: bigint;
}
export type Timestamp = bigint;
export interface InvoiceItem {
    lineTotal: number;
    productId: ProductId;
    productName: string;
    quantity: bigint;
    unitPrice: number;
}
export interface InvoiceView {
    id: InvoiceId;
    tax: number;
    customerName: string;
    status: InvoiceStatus;
    total: number;
    createdAt: Timestamp;
    discount: number;
    customerId: CustomerId;
    items: Array<InvoiceItem>;
    subtotal: number;
}
export interface DashboardStats {
    totalProducts: bigint;
    todaySales: number;
    recentInvoices: Array<InvoiceView>;
    profit: number;
    totalCustomers: bigint;
}
export interface CustomerInput {
    name: string;
    email: string;
    address: string;
    phone: string;
}
export interface ProductView {
    id: ProductId;
    sku: string;
    name: string;
    createdAt: Timestamp;
    description: string;
    quantity: bigint;
    category: string;
    unitPrice: number;
    reorderLevel: bigint;
}
export type CustomerId = bigint;
export type InvoiceId = bigint;
export interface SalesDataPoint {
    date: string;
    sales: number;
}
export interface ChatMessage {
    content: string;
    role: ChatRole;
    timestamp: Timestamp;
}
export type ProductId = bigint;
export interface CustomerView {
    id: CustomerId;
    name: string;
    createdAt: Timestamp;
    email: string;
    totalPurchases: bigint;
    lastVisit: bigint;
    address: string;
    phone: string;
}
export enum ChatRole {
    user = "user",
    assistant = "assistant"
}
export enum InvoiceStatus {
    paid = "paid",
    unpaid = "unpaid"
}
export interface backendInterface {
    addCustomer(input: CustomerInput): Promise<CustomerView>;
    addProduct(input: ProductInput): Promise<ProductView>;
    clearChatHistory(): Promise<void>;
    createInvoice(input: InvoiceInput): Promise<InvoiceView>;
    deleteCustomer(id: CustomerId): Promise<boolean>;
    deleteInvoice(id: InvoiceId): Promise<boolean>;
    deleteProduct(id: ProductId): Promise<boolean>;
    getChatHistory(): Promise<Array<ChatMessage>>;
    getCustomer(id: CustomerId): Promise<CustomerView | null>;
    getCustomers(): Promise<Array<CustomerView>>;
    getDashboardStats(): Promise<DashboardStats>;
    getInvoice(id: InvoiceId): Promise<InvoiceView | null>;
    getInvoices(): Promise<Array<InvoiceView>>;
    getLowStockProducts(): Promise<Array<ProductView>>;
    getProduct(id: ProductId): Promise<ProductView | null>;
    getProducts(): Promise<Array<ProductView>>;
    getSalesData(): Promise<Array<SalesDataPoint>>;
    markInvoicePaid(id: InvoiceId): Promise<boolean>;
    sendChatMessage(message: string): Promise<string>;
    updateCustomer(id: CustomerId, input: CustomerInput): Promise<boolean>;
    updateProduct(id: ProductId, input: ProductInput): Promise<boolean>;
}
