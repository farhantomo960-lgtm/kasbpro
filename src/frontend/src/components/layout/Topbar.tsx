import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { useRouterState } from "@tanstack/react-router";
import { Bell, Menu, Search } from "lucide-react";

interface TopbarProps {
  onMenuClick: () => void;
}

const routeTitles: Record<string, { title: string; description?: string }> = {
  "/dashboard": { title: "Dashboard", description: "Overview & key metrics" },
  "/dashboard/customers": {
    title: "Customers",
    description: "Manage your customer relationships",
  },
  "/dashboard/inventory": {
    title: "Inventory",
    description: "Track products & stock levels",
  },
  "/dashboard/billing": {
    title: "Billing",
    description: "Invoices & payment management",
  },
  "/dashboard/ai-assistant": {
    title: "AI Assistant",
    description: "Powered by intelligent analysis",
  },
};

export default function Topbar({ onMenuClick }: TopbarProps) {
  const { logout, principal } = useAuth();
  const routerState = useRouterState();
  const pathname = routerState.location.pathname;

  const routeInfo = routeTitles[pathname] ?? { title: "KasbPro" };
  const initials = principal ? principal.substring(0, 2).toUpperCase() : "KP";

  return (
    <header
      data-ocid="topbar"
      className="flex items-center gap-4 px-4 md:px-6 h-16 bg-card border-b border-border shadow-subtle flex-shrink-0"
    >
      {/* Mobile menu trigger */}
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        onClick={onMenuClick}
        data-ocid="topbar.menu_button"
        aria-label="Open navigation menu"
      >
        <Menu className="w-5 h-5" />
      </Button>

      {/* Page title */}
      <div className="flex-1 min-w-0">
        <h1 className="font-display font-semibold text-lg text-foreground leading-none truncate">
          {routeInfo.title}
        </h1>
        {routeInfo.description && (
          <p className="text-xs text-muted-foreground mt-0.5 hidden sm:block">
            {routeInfo.description}
          </p>
        )}
      </div>

      {/* Search (desktop) */}
      <div className="hidden lg:flex items-center relative w-64">
        <Search className="absolute left-3 w-4 h-4 text-muted-foreground pointer-events-none" />
        <Input
          placeholder="Search…"
          className="pl-9 h-9 bg-background border-border text-sm"
          data-ocid="topbar.search_input"
        />
      </div>

      {/* Notifications */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="relative"
            data-ocid="topbar.notifications_button"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            <Badge className="absolute -top-0.5 -right-0.5 w-4 h-4 p-0 flex items-center justify-center text-[10px] bg-destructive text-destructive-foreground border-0">
              3
            </Badge>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="w-80"
          data-ocid="topbar.notifications.popover"
        >
          <DropdownMenuLabel className="font-semibold">
            Notifications
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="flex flex-col items-start gap-1 py-3">
            <span className="text-sm font-medium text-foreground">
              Low stock alert
            </span>
            <span className="text-xs text-muted-foreground">
              Organic Tea Set is below minimum stock level
            </span>
          </DropdownMenuItem>
          <DropdownMenuItem className="flex flex-col items-start gap-1 py-3">
            <span className="text-sm font-medium text-foreground">
              Overdue invoice
            </span>
            <span className="text-xs text-muted-foreground">
              INV-2026-003 is 2 days overdue
            </span>
          </DropdownMenuItem>
          <DropdownMenuItem className="flex flex-col items-start gap-1 py-3">
            <span className="text-sm font-medium text-foreground">
              New order received
            </span>
            <span className="text-xs text-muted-foreground">
              Order from Sara Mohammed — SAR 655.50
            </span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* User menu */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            data-ocid="topbar.user_menu_button"
            aria-label="User menu"
          >
            <Avatar className="w-8 h-8">
              <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          data-ocid="topbar.user_menu.dropdown_menu"
        >
          <DropdownMenuLabel>
            <div className="flex flex-col gap-0.5">
              <span className="font-semibold text-foreground">Store Owner</span>
              <span className="text-xs text-muted-foreground font-normal truncate max-w-40">
                {principal ?? "Authenticated"}
              </span>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:text-destructive cursor-pointer"
            onClick={logout}
            data-ocid="topbar.logout_button"
          >
            <span>Sign Out</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
