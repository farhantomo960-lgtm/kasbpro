import { InvoiceStatus } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboardStats, useInvoices, useSalesData } from "@/lib/backend";
import {
  AlertTriangle,
  DollarSign,
  FileText,
  Package,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function StatCard({
  title,
  value,
  icon: Icon,
  sub,
  loading,
}: {
  title: string;
  value: string;
  icon: React.ElementType;
  sub?: string;
  loading?: boolean;
}) {
  return (
    <Card className="shadow-subtle">
      <CardContent className="p-5">
        {loading ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-32" />
          </div>
        ) : (
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm text-muted-foreground font-medium">
                {title}
              </p>
              <p className="text-2xl font-display font-bold text-foreground mt-1">
                {value}
              </p>
              {sub && (
                <p className="text-xs text-muted-foreground mt-1">{sub}</p>
              )}
            </div>
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Icon className="w-5 h-5 text-primary" />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function fmtSAR(n: number) {
  return `SAR ${n.toLocaleString("en-SA", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

export default function DashboardHome() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: salesData, isLoading: salesLoading } = useSalesData();
  const { data: invoices, isLoading: invoicesLoading } = useInvoices();

  const recentInvoices = invoices?.slice(0, 5) ?? stats?.recentInvoices ?? [];

  const chartData =
    salesData?.map((d) => ({ date: d.date, sales: d.sales })) ?? [];

  // Build bar chart: aggregate by date for display
  const barData = chartData.slice(-6);

  return (
    <div className="p-6 space-y-6" data-ocid="dashboard.page">
      {/* Header */}
      <div>
        <h1 className="font-display font-bold text-2xl text-foreground">
          Dashboard
        </h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Overview of your retail business
        </p>
      </div>

      {/* Stat cards */}
      <div
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        data-ocid="dashboard.stats.section"
      >
        <StatCard
          title="Total Customers"
          value={stats ? String(Number(stats.totalCustomers)) : "—"}
          icon={Users}
          sub="Active accounts"
          loading={statsLoading}
        />
        <StatCard
          title="Total Products"
          value={stats ? String(Number(stats.totalProducts)) : "—"}
          icon={Package}
          sub="In catalog"
          loading={statsLoading}
        />
        <StatCard
          title="Today's Sales"
          value={stats ? fmtSAR(stats.todaySales) : "—"}
          icon={DollarSign}
          sub="Revenue today"
          loading={statsLoading}
        />
        <StatCard
          title="Total Profit"
          value={stats ? fmtSAR(stats.profit) : "—"}
          icon={TrendingUp}
          sub="All time profit"
          loading={statsLoading}
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue line chart */}
        <Card className="shadow-subtle">
          <CardHeader className="pb-2">
            <CardTitle className="font-display text-base font-semibold text-foreground">
              Sales Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            {salesLoading ? (
              <Skeleton className="h-56 w-full rounded-lg" />
            ) : chartData.length === 0 ? (
              <div
                className="h-56 flex items-center justify-center text-muted-foreground text-sm"
                data-ocid="dashboard.sales_chart.empty_state"
              >
                No sales data yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <LineChart
                  data={chartData}
                  margin={{ top: 4, right: 8, bottom: 0, left: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-border"
                  />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11 }}
                    className="text-muted-foreground"
                  />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    className="text-muted-foreground"
                    width={60}
                    tickFormatter={(v) => `SAR ${v}`}
                  />
                  <Tooltip
                    formatter={(value: number) => [fmtSAR(value), "Sales"]}
                    contentStyle={{ fontSize: 12, borderRadius: 8 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="sales"
                    stroke="oklch(var(--primary))"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Sales bar chart (last 6 periods) */}
        <Card className="shadow-subtle">
          <CardHeader className="pb-2">
            <CardTitle className="font-display text-base font-semibold text-foreground">
              Recent Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            {salesLoading ? (
              <Skeleton className="h-56 w-full rounded-lg" />
            ) : barData.length === 0 ? (
              <div
                className="h-56 flex items-center justify-center text-muted-foreground text-sm"
                data-ocid="dashboard.bar_chart.empty_state"
              >
                No data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart
                  data={barData}
                  margin={{ top: 4, right: 8, bottom: 0, left: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-border"
                  />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    width={60}
                    tickFormatter={(v) => `${v}`}
                  />
                  <Tooltip
                    formatter={(value: number) => [fmtSAR(value), "Sales"]}
                    contentStyle={{ fontSize: 12, borderRadius: 8 }}
                  />
                  <Bar
                    dataKey="sales"
                    fill="oklch(var(--primary))"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent invoices */}
      <Card className="shadow-subtle">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            <CardTitle className="font-display text-base font-semibold text-foreground">
              Recent Invoices
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {invoicesLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-10 w-full rounded-lg" />
              ))}
            </div>
          ) : recentInvoices.length === 0 ? (
            <div
              className="py-8 text-center text-muted-foreground text-sm"
              data-ocid="dashboard.invoices.empty_state"
            >
              <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-muted-foreground/50" />
              No invoices yet. Create one from the Billing page.
            </div>
          ) : (
            <div
              className="divide-y divide-border"
              data-ocid="dashboard.invoices.list"
            >
              {recentInvoices.slice(0, 5).map((inv, idx) => (
                <div
                  key={String(inv.id)}
                  className="flex items-center justify-between py-3 gap-4"
                  data-ocid={`dashboard.invoices.item.${idx + 1}`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {inv.customerName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      ID #{String(inv.id)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="text-sm font-semibold text-foreground">
                      {fmtSAR(inv.total)}
                    </span>
                    <Badge
                      variant={
                        inv.status === InvoiceStatus.paid
                          ? "default"
                          : "secondary"
                      }
                      className={
                        inv.status === InvoiceStatus.paid
                          ? "bg-green-100 text-green-800 border-0"
                          : "bg-yellow-100 text-yellow-800 border-0"
                      }
                    >
                      {inv.status === InvoiceStatus.paid ? "Paid" : "Unpaid"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
