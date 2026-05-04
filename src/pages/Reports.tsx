import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";

type DateFilter = "today" | "week" | "month" | "custom";

interface KpiItem {
  label: string;
  value: number;
}

interface TopProduct {
  rank: number;
  emoji: string;
  name: string;
  unitsSold: number;
  revenue: number;
  margin: number;
}

interface SupplierAnalysis {
  name: string;
  bills: number;
  totalValue: number;
  paid: number;
  outstanding: number;
}

const fmtINR = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const kpis: KpiItem[] = [
  { label: "Total Sales", value: 52565 },
  { label: "Total Purchases", value: 39250 },
  { label: "Total Expenses", value: 8630 },
  { label: "Net Profit", value: 14312 },
  { label: "Spoilage Cost", value: 2150 },
  { label: "Cash Collected", value: 31540 },
];

const weeklySeries = [
  { day: "Mon", sales: 6200, purchases: 4800, expenses: 980 },
  { day: "Tue", sales: 7300, purchases: 5450, expenses: 1120 },
  { day: "Wed", sales: 6900, purchases: 5250, expenses: 1260 },
  { day: "Thu", sales: 7800, purchases: 6100, expenses: 1380 },
  { day: "Fri", sales: 8450, purchases: 6750, expenses: 1190 },
  { day: "Sat", sales: 9125, purchases: 7050, expenses: 1520 },
  { day: "Sun", sales: 6790, purchases: 3850, expenses: 1180 },
];

const expenseBreakdown = [
  { category: "Transport", amount: 1650 },
  { category: "Labour", amount: 2140 },
  { category: "Electricity", amount: 1380 },
  { category: "Packaging", amount: 1120 },
  { category: "Miscellaneous", amount: 2340 },
];

const pieColors = ["hsl(145 60% 38%)", "hsl(38 92% 50%)", "hsl(178 60% 38%)", "hsl(145 45% 50%)", "hsl(35 80% 55%)"];

const topProducts: TopProduct[] = [
  { rank: 1, emoji: "🥭", name: "Mango", unitsSold: 124, revenue: 24800, margin: 32 },
  { rank: 2, emoji: "🍎", name: "Apple", unitsSold: 98, revenue: 17640, margin: 28 },
  { rank: 3, emoji: "🍌", name: "Banana", unitsSold: 86, revenue: 4300, margin: 22 },
  { rank: 4, emoji: "🍓", name: "Strawberry", unitsSold: 42, revenue: 8400, margin: 40 },
  { rank: 5, emoji: "🍇", name: "Grapes", unitsSold: 64, revenue: 9600, margin: 35 },
];

const supplierAnalysis: SupplierAnalysis[] = [
  { name: "Orchard Fresh Exports", bills: 6, totalValue: 15250, paid: 12340, outstanding: 2910 },
  { name: "Green Valley Farms", bills: 5, totalValue: 11680, paid: 10890, outstanding: 790 },
  { name: "Coastal Agro Traders", bills: 4, totalValue: 12320, paid: 9560, outstanding: 2760 },
];
const TOP_PRODUCTS_PER_PAGE = 4;
const SUPPLIERS_PER_PAGE = 4;

const lineRow = (label: string, value: number, bold = false) => (
  <div className="flex items-center justify-between text-sm">
    <span className={bold ? "font-semibold text-foreground" : "text-muted-foreground"}>{label}</span>
    <span className={bold ? "font-semibold text-foreground" : "text-foreground"}>{fmtINR(value)}</span>
  </div>
);

export default function Reports() {
  const [dateFilter, setDateFilter] = useState<DateFilter>("today");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [topProductsPage, setTopProductsPage] = useState(1);
  const [suppliersPage, setSuppliersPage] = useState(1);

  const maxRevenue = useMemo(() => Math.max(...topProducts.map((p) => p.revenue)), []);
  const purchaseBase = 39250;
  const netPosition = 2870;
  const topProductPages = Math.max(1, Math.ceil(topProducts.length / TOP_PRODUCTS_PER_PAGE));
  const supplierPages = Math.max(1, Math.ceil(supplierAnalysis.length / SUPPLIERS_PER_PAGE));
  const visibleTopProducts = useMemo(() => {
    const start = (topProductsPage - 1) * TOP_PRODUCTS_PER_PAGE;
    return topProducts.slice(start, start + TOP_PRODUCTS_PER_PAGE);
  }, [topProductsPage]);
  const visibleSupplierRows = useMemo(() => {
    const start = (suppliersPage - 1) * SUPPLIERS_PER_PAGE;
    return supplierAnalysis.slice(start, start + SUPPLIERS_PER_PAGE);
  }, [suppliersPage]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-foreground md:text-4xl">Reports</h1>
        <p className="mt-1 text-sm text-muted-foreground">Financial and operational snapshot for your store.</p>
      </div>

      <Card className="border-border shadow-soft">
        <CardContent className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: "today", label: "Today" },
              { key: "week", label: "This Week" },
              { key: "month", label: "This Month" },
              { key: "custom", label: "Custom Range" },
            ].map((tab) => {
              const active = dateFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setDateFilter(tab.key as DateFilter)}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                    active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
            {dateFilter === "custom" && (
              <div className="flex flex-wrap items-center gap-2">
                <Input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="h-9 w-[160px]"
                />
                <Input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="h-9 w-[160px]"
                />
              </div>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => toast("Export coming soon")}>Export PDF</Button>
            <Button variant="outline" onClick={() => toast("Export coming soon")}>Export Excel</Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="border-border shadow-soft">
            <CardContent className="p-4">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">{kpi.label}</p>
              <p className="mt-2 font-display text-xl font-bold text-foreground">{fmtINR(kpi.value)}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="border-border shadow-soft">
          <CardHeader>
            <CardTitle className="font-display text-xl">Sales vs Purchases vs Expenses</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart data={weeklySeries} margin={{ top: 10, right: 12, left: -8, bottom: 12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  formatter={(value: number, name: string) => [fmtINR(value), name]}
                  contentStyle={{
                    borderRadius: 10,
                    border: "1px solid hsl(var(--border))",
                    background: "hsl(var(--card))",
                  }}
                />
                <Legend verticalAlign="bottom" align="center" wrapperStyle={{ paddingTop: 12 }} />
                <Bar dataKey="sales" name="Sales" fill="hsl(145 60% 38%)" radius={[5, 5, 0, 0]} />
                <Bar dataKey="purchases" name="Purchases" fill="hsl(38 92% 50%)" radius={[5, 5, 0, 0]} />
                <Line
                  dataKey="expenses"
                  name="Expenses"
                  stroke="hsl(0 75% 55%)"
                  strokeWidth={2.5}
                  strokeDasharray="6 4"
                  dot={{ r: 3, fill: "hsl(0 75% 55%)" }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border shadow-soft">
          <CardHeader>
            <CardTitle className="font-display text-xl">Expense Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 lg:grid-cols-[1fr_170px]">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={expenseBreakdown}
                  dataKey="amount"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  outerRadius={98}
                  label={({ payload }) => `${payload.category} ${fmtINR(payload.amount)}`}
                  labelLine={false}
                >
                  {expenseBreakdown.map((entry, i) => (
                    <Cell key={entry.category} fill={pieColors[i % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => fmtINR(value)} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2">
              {expenseBreakdown.map((item, i) => (
                <div key={item.category} className="flex items-center gap-2 text-sm">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: pieColors[i % pieColors.length] }} />
                  <span className="text-muted-foreground">{item.category}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border shadow-soft">
        <CardHeader>
          <CardTitle className="font-display text-xl">Top Products</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Rank</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Units Sold</TableHead>
                <TableHead>Revenue (₹)</TableHead>
                <TableHead>Revenue Bar</TableHead>
                <TableHead>Gross Margin %</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleTopProducts.map((p) => {
                const pct = (p.revenue / maxRevenue) * 100;
                return (
                  <TableRow key={p.rank}>
                    <TableCell className="font-semibold">{p.rank}</TableCell>
                    <TableCell className="font-medium">
                      <span className="mr-2 text-lg">{p.emoji}</span>
                      {p.name}
                    </TableCell>
                    <TableCell>{p.unitsSold}</TableCell>
                    <TableCell>{fmtINR(p.revenue)}</TableCell>
                    <TableCell className="min-w-[180px]">
                      <div className="h-2 overflow-hidden rounded-full bg-muted">
                        <div className="h-full rounded-full bg-[hsl(145_60%_38%)]" style={{ width: `${pct}%` }} />
                      </div>
                    </TableCell>
                    <TableCell>{p.margin}%</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          {topProducts.length > 0 && topProductPages > 1 && (
            <div className="border-t border-border px-3 py-2">
              <Pagination className="mx-0 w-auto justify-end">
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
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="border-border shadow-soft">
          <CardHeader>
            <CardTitle className="font-display text-xl">Cash Flow Statement</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg border border-border bg-muted/30 p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">INCOME</p>
              <div className="space-y-2">
                {lineRow("Cash Sales", 31540)}
                {lineRow("UPI Collections", 12845)}
                {lineRow("Card Collections", 8180)}
                <div className="my-2 border-t border-dashed border-border" />
                {lineRow("Total Income", 52565, true)}
              </div>
            </div>

            <div className="rounded-lg border border-border bg-muted/30 p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">OUTFLOWS</p>
              <div className="space-y-2">
                {lineRow("Purchases Paid", 39250)}
                {lineRow("Expenses", 8630)}
                {lineRow("Withdrawals", 7500)}
                <div className="my-2 border-t border-dashed border-border" />
                {lineRow("Total Outflows", 55380, true)}
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-border bg-card p-4">
              <span className="font-display text-xl text-foreground">NET POSITION</span>
              <span className={`font-display text-4xl font-black ${netPosition >= 0 ? "text-success" : "text-destructive"}`}>
                {fmtINR(netPosition)}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border shadow-soft">
          <CardHeader>
            <CardTitle className="font-display text-xl">Supplier Purchase Analysis</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Supplier Name</TableHead>
                  <TableHead>Bills</TableHead>
                  <TableHead>Total Value</TableHead>
                  <TableHead>Paid</TableHead>
                  <TableHead>Outstanding</TableHead>
                  <TableHead>% of Total Purchases</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleSupplierRows.map((s) => (
                  <TableRow key={s.name}>
                    <TableCell className="font-medium">{s.name}</TableCell>
                    <TableCell>{s.bills}</TableCell>
                    <TableCell>{fmtINR(s.totalValue)}</TableCell>
                    <TableCell>{fmtINR(s.paid)}</TableCell>
                    <TableCell className="font-semibold text-destructive">{fmtINR(s.outstanding)}</TableCell>
                    <TableCell>{((s.totalValue / purchaseBase) * 100).toFixed(1)}%</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {supplierAnalysis.length > 0 && supplierPages > 1 && (
              <div className="border-t border-border px-3 py-2">
                <Pagination className="mx-0 w-auto justify-end">
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          if (suppliersPage > 1) setSuppliersPage((p) => p - 1);
                        }}
                        className={suppliersPage === 1 ? "pointer-events-none opacity-50" : ""}
                      />
                    </PaginationItem>
                    {Array.from({ length: supplierPages }, (_, i) => i + 1).map((page) => (
                      <PaginationItem key={page}>
                        <PaginationLink
                          href="#"
                          isActive={suppliersPage === page}
                          onClick={(e) => {
                            e.preventDefault();
                            setSuppliersPage(page);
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
                          if (suppliersPage < supplierPages) setSuppliersPage((p) => p + 1);
                        }}
                        className={suppliersPage === supplierPages ? "pointer-events-none opacity-50" : ""}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
