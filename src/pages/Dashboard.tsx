import { ArrowDownRight, ArrowUpRight, IndianRupee, Receipt, Package, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const salesData = [
  { day: "Mon", sales: 28400, bills: 142 },
  { day: "Tue", sales: 31200, bills: 156 },
  { day: "Wed", sales: 26800, bills: 134 },
  { day: "Thu", sales: 35400, bills: 178 },
  { day: "Fri", sales: 41200, bills: 204 },
  { day: "Sat", sales: 52800, bills: 261 },
  { day: "Sun", sales: 48210, bills: 238 },
];

const topProducts = [
  { name: "Alphonso Mango", kg: 124 },
  { name: "Royal Apple", kg: 98 },
  { name: "Banana Robusta", kg: 86 },
  { name: "Pomegranate", kg: 64 },
  { name: "Strawberry", kg: 42 },
];

const lowStock = [
  { name: "Kiwi (NZ)", stock: "3 kg", level: "critical" },
  { name: "Dragon Fruit", stock: "6 kg", level: "low" },
  { name: "Blueberry punnet", stock: "8 pks", level: "low" },
];

const kpis = [
  { label: "Today's Sales", value: "₹48,210", delta: "+18.4%", up: true, icon: IndianRupee, tint: "primary" },
  { label: "Bills Generated", value: "238", delta: "+12 vs yesterday", up: true, icon: Receipt, tint: "accent" },
  { label: "Stock on Hand", value: "1,284 kg", delta: "−42 kg", up: false, icon: Package, tint: "primary" },
  { label: "Spoilage Alerts", value: "5 items", delta: "needs review", up: false, icon: AlertTriangle, tint: "accent" },
];

export default function Dashboard() {
  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Sunday, 29 April 2026</p>
          <h1 className="font-display text-3xl text-foreground md:text-4xl">Good morning, Ravi 🍎</h1>
          <p className="mt-1 text-muted-foreground">Here's how FreshMart is performing today.</p>
        </div>
        <Badge className="w-fit bg-gradient-primary text-primary-foreground hover:opacity-90">
          Shift: Morning · 7:00 – 14:00
        </Badge>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.label} className="border-border shadow-soft">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{k.label}</p>
                  <p className="mt-2 font-display text-3xl text-foreground">{k.value}</p>
                </div>
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${k.tint === "primary" ? "bg-primary/10 text-primary" : "bg-accent/15 text-accent"}`}>
                  <k.icon className="h-5 w-5" />
                </div>
              </div>
              <div className={`mt-3 inline-flex items-center gap-1 text-xs font-semibold ${k.up ? "text-success" : "text-destructive"}`}>
                {k.up ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                {k.delta}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2 border-border shadow-soft">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="font-display text-xl">Weekly Sales</CardTitle>
              <p className="text-sm text-muted-foreground">Revenue trend, last 7 days</p>
            </div>
            <Badge variant="secondary" className="bg-success/10 text-success">+22.1%</Badge>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={salesData}>
                <defs>
                  <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: 12,
                  }}
                  formatter={(v: number) => [`₹${v.toLocaleString()}`, "Sales"]}
                />
                <Area type="monotone" dataKey="sales" stroke="hsl(var(--primary))" strokeWidth={2.5} fill="url(#salesFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border shadow-soft">
          <CardHeader>
            <CardTitle className="font-display text-xl">Top Sellers</CardTitle>
            <p className="text-sm text-muted-foreground">By weight, today</p>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={topProducts} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis dataKey="name" type="category" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} width={110} />
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: 12,
                  }}
                  formatter={(v: number) => [`${v} kg`, "Sold"]}
                />
                <Bar dataKey="kg" fill="hsl(var(--accent))" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Lower row */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2 border-border shadow-soft">
          <CardHeader>
            <CardTitle className="font-display text-xl">Recent Bills</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {[
                { id: "INV-2261", items: 6, amount: 824, time: "11:42 AM", mode: "UPI" },
                { id: "INV-2260", items: 3, amount: 312, time: "11:38 AM", mode: "Cash" },
                { id: "INV-2259", items: 9, amount: 1450, time: "11:30 AM", mode: "Card" },
                { id: "INV-2258", items: 2, amount: 184, time: "11:24 AM", mode: "Cash" },
                { id: "INV-2257", items: 5, amount: 612, time: "11:18 AM", mode: "UPI" },
              ].map((b) => (
                <div key={b.id} className="flex items-center justify-between px-6 py-3.5 hover:bg-muted/40">
                  <div>
                    <p className="font-medium text-foreground">{b.id}</p>
                    <p className="text-xs text-muted-foreground">{b.items} items · {b.time}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-lg text-foreground">₹{b.amount}</p>
                    <Badge variant="secondary" className="text-[10px]">{b.mode}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border shadow-soft">
          <CardHeader>
            <CardTitle className="font-display text-xl">Low Stock</CardTitle>
            <p className="text-sm text-muted-foreground">Reorder before evening</p>
          </CardHeader>
          <CardContent className="space-y-3">
            {lowStock.map((s) => (
              <div key={s.name} className="flex items-center justify-between rounded-xl border border-border bg-muted/30 px-4 py-3">
                <div>
                  <p className="font-medium text-foreground">{s.name}</p>
                  <p className="text-xs text-muted-foreground">Available: {s.stock}</p>
                </div>
                <Badge className={s.level === "critical" ? "bg-destructive/10 text-destructive hover:bg-destructive/15" : "bg-accent/15 text-accent-foreground hover:bg-accent/20"}>
                  {s.level}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
