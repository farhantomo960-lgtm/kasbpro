import AppLayout from "@/components/layout/AppLayout";
import { Toaster } from "@/components/ui/sonner";
import LoginPage from "@/pages/LoginPage";
import { useAuthStore } from "@/stores/auth-store";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from "@tanstack/react-router";

import { Skeleton } from "@/components/ui/skeleton";
// ─── Pages (lazy via dynamic imports for code-splitting) ────────────────────
import { Suspense, lazy } from "react";

const DashboardHome = lazy(() => import("@/pages/DashboardHome"));
const CustomersPage = lazy(() => import("@/pages/CustomersPage"));
const InventoryPage = lazy(() => import("@/pages/InventoryPage"));
const BillingPage = lazy(() => import("@/pages/BillingPage"));
const AiAssistantPage = lazy(() => import("@/pages/AiAssistantPage"));

function PageLoader() {
  return (
    <div className="p-6 space-y-4">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-4 w-96" />
      <div className="grid grid-cols-4 gap-4 mt-6">
        {(["stat-1", "stat-2", "stat-3", "stat-4"] as const).map((key) => (
          <Skeleton key={key} className="h-28 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

// ─── Auth guard ──────────────────────────────────────────────────────────────
function authGuard() {
  const { isAuthenticated } = useAuthStore.getState();
  if (!isAuthenticated) throw redirect({ to: "/login" });
}

// ─── Route tree ──────────────────────────────────────────────────────────────
const rootRoute = createRootRoute({
  component: () => (
    <>
      <Outlet />
      <Toaster richColors position="top-right" />
    </>
  ),
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  component: LoginPage,
});

const dashboardLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard",
  beforeLoad: authGuard,
  component: () => (
    <AppLayout>
      <Suspense fallback={<PageLoader />}>
        <Outlet />
      </Suspense>
    </AppLayout>
  ),
});

const dashboardIndexRoute = createRoute({
  getParentRoute: () => dashboardLayoutRoute,
  path: "/",
  component: DashboardHome,
});

const customersRoute = createRoute({
  getParentRoute: () => dashboardLayoutRoute,
  path: "/customers",
  component: CustomersPage,
});

const inventoryRoute = createRoute({
  getParentRoute: () => dashboardLayoutRoute,
  path: "/inventory",
  component: InventoryPage,
});

const billingRoute = createRoute({
  getParentRoute: () => dashboardLayoutRoute,
  path: "/billing",
  component: BillingPage,
});

const aiAssistantRoute = createRoute({
  getParentRoute: () => dashboardLayoutRoute,
  path: "/ai-assistant",
  component: AiAssistantPage,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  beforeLoad: () => {
    const { isAuthenticated } = useAuthStore.getState();
    throw redirect({ to: isAuthenticated ? "/dashboard" : "/login" });
  },
  component: () => null,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  loginRoute,
  dashboardLayoutRoute.addChildren([
    dashboardIndexRoute,
    customersRoute,
    inventoryRoute,
    billingRoute,
    aiAssistantRoute,
  ]),
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
