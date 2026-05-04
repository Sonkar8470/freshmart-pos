import { useMemo, useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  Banknote,
  ShoppingBag,
  Receipt,
  IndianRupee,
  AlertTriangle,
  Bell,
  Plus,
  type LucideIcon,
} from "lucide-react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  dashboardSummary,
  weeklySales,
  recentBills,
  topProducts,
  lowStockProducts,
  type PaymentMode,
} from "@/data/mockData";

const fmtINR = (n: number) => `₹${n.toLocaleString("en-IN")}`;

type Tone = "green" | "teal" | "amber" | "red" | "orange";

const toneStyles: Record<Tone, { bar: string; iconBg: string; iconColor: string }> = {
  green:  { bar: "bg-[hsl(145_60%_38%)]", iconBg: "bg-[hsl(145_60%_38%/0.12)]", iconColor: "text-[hsl(145_60%_30%)]" },
  teal:   { bar: "bg-[hsl(178_60%_38%)]", iconBg: "bg-[hsl(178_60%_38%/0.12)]", iconColor: "text-[hsl(178_60%_28%)]" },
  amber:  { bar: "bg-[hsl(38_92%_50%)]",  iconBg: "bg-[hsl(38_92%_50%/0.14)]",  iconColor: "text-[hsl(32_90%_38%)]" },
  red:    { bar: "bg-[hsl(0_75%_55%)]",   iconBg: "bg-[hsl(0_75%_55%/0.12)]",   iconColor: "text-[hsl(0_70%_45%)]" },
  orange: { bar: "bg-[hsl(22_90%_52%)]",  iconBg: "bg-[hsl(22_90%_52%/0.14)]",  iconColor: "text-[hsl(22_85%_42%)]" },
};

interface StatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  tone: Tone;
  change: string;
  up: boolean;
  delay: number;
}

function StatCard({ label, value, icon: Icon, tone, change, up, delay }: StatCardProps) {
  const t = toneStyles[tone];
  return (
    <Card
      className="relative overflow-hidden border-border shadow-soft animate-fade-in transition-transform hover:-translate-y-0.5"
      style={{ animationDelay: `${delay}ms` }}
    >
      <span className={`absolute left-0 top-0 h-full w-1 ${t.bar}`} />
      <CardContent className="p-4 pl-5 sm:p-5 sm:pl-6">
        <div className="flex items-start justify-between gap-2">
          <div className={`flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl ${t.iconBg}`}>
            <Icon className={`h-4 w-4 sm:h-5 sm:w-5 ${t.iconColor}`} />
          </div>
          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold ${
              up ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"
            }`}
          >
            {up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {change}
          </span>
        </div>
        <p className="mt-3 sm:mt-4 font-display text-2xl sm:text-3xl text-foreground break-words">{value}</p>
        <p className="mt-1 text-xs sm:text-sm text-muted-foreground">{label}</p>
      </CardContent>
    </Card>
  );
}

const stats: Omit<StatCardProps, "delay">[] = [
  { label: "Today's Sales",     value: fmtINR(dashboardSummary.todaySales),     icon: TrendingUp,    tone: "green",  change: "+12.4%", up: true },
  { label: "Cash in Drawer",    value: fmtINR(dashboardSummary.cashInDrawer),   icon: Banknote,      tone: "teal",   change: "+5.2%",  up: true },
  { label: "Today's Purchases", value: fmtINR(dashboardSummary.todayPurchases), icon: ShoppingBag,   tone: "amber",  change: "+8.1%",  up: true },
  { label: "Expenses",          value: fmtINR(dashboardSummary.expenses),       icon: Receipt,       tone: "red",    change: "-3.6%",  up: false },
  { label: "Net Profit",        value: fmtINR(dashboardSummary.netProfit),      icon: IndianRupee,   tone: "green",  change: "+18.4%", up: true },
  { label: "Spoilage Cost",     value: fmtINR(dashboardSummary.spoilageCost),   icon: AlertTriangle, tone: "orange", change: "+2.1%",  up: false },
];

const modeBadge: Record<PaymentMode, string> = {
  cash: "bg-success/10 text-success hover:bg-success/15",
  upi:  "bg-accent/15 text-[hsl(32_90%_35%)] hover:bg-accent/20",
  card: "bg-slate-200/70 text-slate-700 hover:bg-slate-200",
};
const BILLS_PER_PAGE = 5;
const TOP_PRODUCTS_PER_PAGE = 3;
const ALERTS_PER_PAGE = 3;

export default function Dashboard() {
  const [billsPage, setBillsPage] = useState(1);
  const [topProductsPage, setTopProductsPage] = useState(1);
  const [alertsPage, setAlertsPage] = useState(1);

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });

  const maxRevenue = Math.max(...topProducts.map((p) => p.revenue));
  const billPages = Math.max(1, Math.ceil(recentBills.length / BILLS_PER_PAGE));
  const topProductPages = Math.max(1, Math.ceil(topProducts.length / TOP_PRODUCTS_PER_PAGE));
  const alertPages = Math.max(1, Math.ceil(lowStockProducts.length / ALERTS_PER_PAGE));

  const visibleBills = useMemo(() => {
    const start = (billsPage - 1) * BILLS_PER_PAGE;
    return recentBills.slice(start, start + BILLS_PER_PAGE);
  }, [billsPage]);

  const visibleTopProducts = useMemo(() => {
    const start = (topProductsPage - 1) * TOP_PRODUCTS_PER_PAGE;
    return topProducts.slice(start, start + TOP_PRODUCTS_PER_PAGE);
  }, [topProductsPage]);

  const visibleAlerts = useMemo(() => {
    const start = (alertsPage - 1) * ALERTS_PER_PAGE;
    return lowStockProducts.slice(start, start + ALERTS_PER_PAGE);
  }, [alertsPage]);

  return (
    <div className="space-y-6">
      {/* Greeting bar */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between animate-fade-in">
        <div>
          <h1 className="font-display text-3xl text-foreground md:text-4xl">
            Good Morning, Ramesh <span className="inline-block">👋</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">Here's your shop snapshot for today.</p>
        </div>
        <div className="flex items-center gap-3">
          <p className="text-sm font-medium text-muted-foreground">{today}</p>
          <Button variant="outline" size="icon" className="relative rounded-full">
            <Bell className="h-4 w-4" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-accent" />
          </Button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {stats.map((s, i) => (
          <StatCard key={s.label} {...s} delay={80 + i * 70} />
        ))}
      </div>

      {/* Middle row */}
      <div className="grid gap-4 lg:grid-cols-5">
        <Card
          className="lg:col-span-3 border-border shadow-soft animate-fade-in"
          style={{ animationDelay: "560ms" }}
        >
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="font-display text-xl">This Week's Overview</CardTitle>
              <p className="text-sm text-muted-foreground">Sales, purchases & expenses by day</p>
            </div>
            <Badge variant="secondary" className="bg-success/10 text-success">+22% WoW</Badge>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart data={weeklySales} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                  formatter={(v: number, name: string) => [fmtINR(v), name.charAt(0).toUpperCase() + name.slice(1)]}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} iconType="circle" />
                <Bar dataKey="sales" name="Sales" fill="hsl(145 60% 38%)" radius={[6, 6, 0, 0]} barSize={18} />
                <Bar dataKey="purchases" name="Purchases" fill="hsl(38 92% 55%)" radius={[6, 6, 0, 0]} barSize={18} />
                <Line
                  type="monotone"
                  dataKey="expenses"
                  name="Expenses"
                  stroke="hsl(0 75% 55%)"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: "hsl(0 75% 55%)" }}
                  activeDot={{ r: 6 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card
          className="lg:col-span-2 border-border shadow-soft animate-fade-in"
          style={{ animationDelay: "640ms" }}
        >
          <CardHeader>
            <CardTitle className="font-display text-xl">Recent Bills</CardTitle>
            <p className="text-sm text-muted-foreground">Last 8 transactions</p>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-y border-border bg-muted/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
                    <th className="px-4 py-2.5 font-medium">Bill No</th>
                    <th className="px-2 py-2.5 font-medium">Time</th>
                    <th className="px-2 py-2.5 font-medium text-center">Items</th>
                    <th className="px-2 py-2.5 font-medium text-right">Amount</th>
                    <th className="px-4 py-2.5 font-medium text-right">Mode</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleBills.map((b) => (
                    <tr key={b.billNo} className="border-b border-border/60 last:border-0 hover:bg-muted/30">
                      <td className="px-4 py-3 font-medium text-foreground">{b.billNo}</td>
                      <td className="px-2 py-3 text-muted-foreground">{b.time}</td>
                      <td className="px-2 py-3 text-center text-muted-foreground">{b.items}</td>
                      <td className="px-2 py-3 text-right font-semibold text-foreground">{fmtINR(b.total)}</td>
                      <td className="px-4 py-3 text-right">
                        <Badge className={`uppercase text-[10px] ${modeBadge[b.paymentMode]}`}>
                          {b.paymentMode}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {billPages > 1 && (
              <div className="border-t border-border px-3 py-2">
                <Pagination className="mx-0 w-auto justify-end">
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          if (billsPage > 1) setBillsPage((p) => p - 1);
                        }}
                        className={billsPage === 1 ? "pointer-events-none opacity-50" : ""}
                      />
                    </PaginationItem>
                    {Array.from({ length: billPages }, (_, i) => i + 1).map((page) => (
                      <PaginationItem key={page}>
                        <PaginationLink
                          href="#"
                          isActive={billsPage === page}
                          onClick={(e) => {
                            e.preventDefault();
                            setBillsPage(page);
                          }}
                        >
                          {page}
                        </PaginationLink>
                      </PaginationItem>
                    ))}
                    <PaginationItem>
                      <PaginationNext
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          if (billsPage < billPages) setBillsPage((p) => p + 1);
                        }}
                        className={billsPage === billPages ? "pointer-events-none opacity-50" : ""}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom row */}
      <div className="grid gap-4 lg:grid-cols-5">
        <Card
          className="lg:col-span-3 border-border shadow-soft animate-fade-in"
          style={{ animationDelay: "720ms" }}
        >
          <CardHeader>
            <CardTitle className="font-display text-xl">Top Products</CardTitle>
            <p className="text-sm text-muted-foreground">Bestsellers by revenue today</p>
          </CardHeader>
          <CardContent className="space-y-3">
            {visibleTopProducts.map((p) => {
              const rank = topProducts.findIndex((item) => item.name === p.name) + 1;
              const pct = (p.revenue / maxRevenue) * 100;
              return (
                <div
                  key={p.name}
                  className="flex items-center gap-4 rounded-xl border border-border/70 bg-card p-3 transition-colors hover:bg-muted/30"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 font-display text-sm font-bold text-primary">
                    {rank}
                  </div>
                  <div className="text-2xl">{p.emoji}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <p className="truncate font-medium text-foreground">{p.name}</p>
                      <p className="shrink-0 text-sm text-muted-foreground">{p.unitsSold} sold</p>
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full origin-left rounded-full bg-gradient-to-r from-primary to-primary-glow animate-grow-x"
                          style={{ width: `${pct}%`, animationDelay: `${800 + rank * 100}ms` }}
                        />
                      </div>
                      <p className="w-16 shrink-0 text-right text-sm font-semibold text-foreground">
                        {fmtINR(p.revenue)}
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="shrink-0 bg-success/10 text-success">
                    {p.margin}% margin
                  </Badge>
                </div>
              );
            })}
            {topProductPages > 1 && (
              <Pagination className="mx-0 w-auto justify-end pt-1">
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (topProductsPage > 1) setTopProductsPage((p) => p - 1);
                      }}
                      className={topProductsPage === 1 ? "pointer-events-none opacity-50" : ""}
                    />
                  </PaginationItem>
                  {Array.from({ length: topProductPages }, (_, i) => i + 1).map((page) => (
                    <PaginationItem key={page}>
                      <PaginationLink
                        href="#"
                        isActive={topProductsPage === page}
                        onClick={(e) => {
                          e.preventDefault();
                          setTopProductsPage(page);
                        }}
                      >
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  ))}
                  <PaginationItem>
                    <PaginationNext
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (topProductsPage < topProductPages) setTopProductsPage((p) => p + 1);
                      }}
                      className={topProductsPage === topProductPages ? "pointer-events-none opacity-50" : ""}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            )}
          </CardContent>
        </Card>

        <Card
          className="lg:col-span-2 border-border shadow-soft animate-fade-in"
          style={{ animationDelay: "800ms" }}
        >
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="font-display text-xl">Stock Alerts</CardTitle>
              <p className="text-sm text-muted-foreground">Reorder before evening</p>
            </div>
            <Badge className="bg-destructive/10 text-destructive hover:bg-destructive/15">
              {lowStockProducts.length} items
            </Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            {visibleAlerts.map((s) => (
              <div
                key={s.name}
                className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-card p-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="text-2xl">{s.emoji}</div>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">{s.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {s.stock} {s.unit} · threshold {s.threshold}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge
                    className={
                      s.status === "out"
                        ? "bg-destructive/10 text-destructive hover:bg-destructive/15"
                        : "bg-accent/15 text-[hsl(32_90%_32%)] hover:bg-accent/20"
                    }
                  >
                    {s.status === "out" ? "Out" : "Low"}
                  </Badge>
                  <Button size="sm" variant="outline" className="h-8 gap-1">
                    <Plus className="h-3.5 w-3.5" /> Restock
                  </Button>
                </div>
              </div>
            ))}
            {alertPages > 1 && (
              <Pagination className="mx-0 w-auto justify-end pt-1">
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (alertsPage > 1) setAlertsPage((p) => p - 1);
                      }}
                      className={alertsPage === 1 ? "pointer-events-none opacity-50" : ""}
                    />
                  </PaginationItem>
                  {Array.from({ length: alertPages }, (_, i) => i + 1).map((page) => (
                    <PaginationItem key={page}>
                      <PaginationLink
                        href="#"
                        isActive={alertsPage === page}
                        onClick={(e) => {
                          e.preventDefault();
                          setAlertsPage(page);
                        }}
                      >
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  ))}
                  <PaginationItem>
                    <PaginationNext
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (alertsPage < alertPages) setAlertsPage((p) => p + 1);
                      }}
                      className={alertsPage === alertPages ? "pointer-events-none opacity-50" : ""}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
