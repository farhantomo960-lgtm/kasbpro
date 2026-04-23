import { createActor } from "@/backend";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  ChatMessage,
  CustomerInput,
  CustomerView,
  DashboardStats,
  InvoiceInput,
  InvoiceView,
  ProductInput,
  ProductView,
  SalesDataPoint,
} from "@/backend";

// ── Actor hook ──────────────────────────────────────────────────────────────

function useBackendActor() {
  return useActor(createActor);
}

// ── Customer hooks ──────────────────────────────────────────────────────────

export function useCustomers() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<CustomerView[]>({
    queryKey: ["customers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCustomers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateCustomer() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CustomerInput): Promise<CustomerView> => {
      if (!actor) throw new Error("Actor not ready");
      return actor.addCustomer(input);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["customers"] }),
  });
}

export function useUpdateCustomer() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: bigint; data: CustomerInput }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.updateCustomer(id, data);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["customers"] }),
  });
}

export function useDeleteCustomer() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.deleteCustomer(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["customers"] }),
  });
}

// ── Product / Inventory hooks ───────────────────────────────────────────────

export function useProducts() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<ProductView[]>({
    queryKey: ["products"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getProducts();
    },
    enabled: !!actor && !isFetching,
  });
}

/** Alias kept for inventory page compatibility */
export const useInventory = useProducts;

export function useLowStockProducts() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<ProductView[]>({
    queryKey: ["lowStockProducts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getLowStockProducts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateProduct() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: ProductInput): Promise<ProductView> => {
      if (!actor) throw new Error("Actor not ready");
      return actor.addProduct(input);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["lowStockProducts"] });
    },
  });
}

export function useUpdateProduct() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: bigint; data: ProductInput }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.updateProduct(id, data);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["lowStockProducts"] });
    },
  });
}

export function useDeleteProduct() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.deleteProduct(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["lowStockProducts"] });
    },
  });
}

// ── Invoice / Billing hooks ─────────────────────────────────────────────────

export function useInvoices() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<InvoiceView[]>({
    queryKey: ["invoices"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getInvoices();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateInvoice() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: InvoiceInput): Promise<InvoiceView> => {
      if (!actor) throw new Error("Actor not ready");
      return actor.createInvoice(input);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["invoices"] });
      qc.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });
}

export function useMarkInvoicePaid() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.markInvoicePaid(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["invoices"] });
      qc.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });
}

export function useDeleteInvoice() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.deleteInvoice(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["invoices"] }),
  });
}

// ── Analytics hooks ─────────────────────────────────────────────────────────

export function useDashboardStats() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<DashboardStats>({
    queryKey: ["dashboardStats"],
    queryFn: async () => {
      if (!actor) {
        return {
          totalProducts: BigInt(0),
          todaySales: 0,
          recentInvoices: [],
          profit: 0,
          totalCustomers: BigInt(0),
        } as DashboardStats;
      }
      return actor.getDashboardStats();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSalesData() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<SalesDataPoint[]>({
    queryKey: ["salesData"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getSalesData();
    },
    enabled: !!actor && !isFetching,
  });
}

// ── Chat / AI hooks ─────────────────────────────────────────────────────────

export function useChatHistory() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<ChatMessage[]>({
    queryKey: ["chatHistory"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getChatHistory();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSendMessage() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (message: string): Promise<string> => {
      if (!actor) throw new Error("Actor not ready");
      return actor.sendChatMessage(message);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["chatHistory"] }),
  });
}

export function useClearChatHistory() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Actor not ready");
      return actor.clearChatHistory();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["chatHistory"] }),
  });
}

// ── Legacy alias ────────────────────────────────────────────────────────────
export const useAddCustomer = useCreateCustomer;
export const useAddProduct = useCreateProduct;
export const useSendChatMessage = useSendMessage;
