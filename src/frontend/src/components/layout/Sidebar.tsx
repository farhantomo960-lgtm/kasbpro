import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  FileText,
  LayoutDashboard,
  LogOut,
  Package,
  Sparkles,
  Store,
  Users,
} from "lucide-react";

interface SidebarProps {
  onNavigate?: () => void;
}

const navItems = [
  { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard, exact: true },
  { label: "Customers", to: "/dashboard/customers", icon: Users, exact: false },
  {
    label: "Inventory",
    to: "/dashboard/inventory",
    icon: Package,
    exact: false,
  },
  { label: "Billing", to: "/dashboard/billing", icon: FileText, exact: false },
  {
    label: "AI Assistant",
    to: "/dashboard/ai-assistant",
    icon: Sparkles,
    exact: false,
  },
] as const;

export default function Sidebar({ onNavigate }: SidebarProps) {
  const { logout, principal } = useAuth();
  const routerState = useRouterState();
  const pathname = routerState.location.pathname;

  function isActive(to: string, exact: boolean) {
    return exact ? pathname === to : pathname.startsWith(to);
  }

  const initials = principal ? principal.substring(0, 2).toUpperCase() : "KP";

  return (
    <div className="flex flex-col h-full w-64 bg-card border-r border-border shadow-subtle">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5">
        <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
          <Store className="w-5 h-5 text-primary-foreground" />
        </div>
        <div className="min-w-0">
          <span className="font-display font-bold text-lg text-foreground leading-none block">
            KasbPro
          </span>
          <span className="text-xs text-muted-foreground leading-none mt-0.5 block">
            Retail Manager
          </span>
        </div>
      </div>

      <Separator />

      {/* Nav items */}
      <nav
        className="flex-1 px-3 py-4 space-y-1 overflow-y-auto"
        aria-label="Main navigation"
      >
        {navItems.map((item) => {
          const active = isActive(item.to, item.exact);
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              data-ocid={`sidebar.${item.label.toLowerCase().replace(" ", "-")}.link`}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-smooth group",
                active
                  ? "bg-primary text-primary-foreground shadow-subtle"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
              aria-current={active ? "page" : undefined}
            >
              <item.icon
                className={cn(
                  "w-4 h-4 flex-shrink-0 transition-colors",
                  active
                    ? "text-primary-foreground"
                    : "text-muted-foreground group-hover:text-foreground",
                )}
              />
              <span className="truncate">{item.label}</span>
              {item.label === "AI Assistant" && (
                <span className="ml-auto text-[10px] font-semibold bg-primary/20 text-primary px-1.5 py-0.5 rounded-full">
                  AI
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <Separator />

      {/* User section */}
      <div className="px-3 py-4 space-y-2">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-muted">
          <Avatar className="w-8 h-8 flex-shrink-0">
            <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-foreground truncate">
              Store Owner
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {principal ? `${principal.substring(0, 16)}…` : "Authenticated"}
            </p>
          </div>
        </div>

        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start gap-3 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-smooth"
          onClick={logout}
          data-ocid="sidebar.logout_button"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}
