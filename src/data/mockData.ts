export const dashboardSummary = {
  todaySales: 8545,
  cashInDrawer: 7250,
  todayPurchases: 11250,
  expenses: 1530,
  netProfit: 2870,
  spoilageCost: 380,
};

export const weeklySales = [
  { day: "Mon", sales: 6200, purchases: 8100, expenses: 1200 },
  { day: "Tue", sales: 7400, purchases: 6800, expenses: 1100 },
  { day: "Wed", sales: 5800, purchases: 9200, expenses: 1450 },
  { day: "Thu", sales: 8900, purchases: 7600, expenses: 1320 },
  { day: "Fri", sales: 9600, purchases: 10400, expenses: 1680 },
  { day: "Sat", sales: 11200, purchases: 12500, expenses: 1820 },
  { day: "Sun", sales: 8545, purchases: 11250, expenses: 1530 },
];

export type PaymentMode = "cash" | "upi" | "card";

export interface Bill {
  billNo: string;
  time: string;
  items: number;
  total: number;
  paymentMode: PaymentMode;
  cashier: string;
}

export const recentBills: Bill[] = [
  { billNo: "INV-2268", time: "12:42 PM", items: 6, total: 824, paymentMode: "upi", cashier: "Ramesh" },
  { billNo: "INV-2267", time: "12:31 PM", items: 3, total: 312, paymentMode: "cash", cashier: "Priya" },
  { billNo: "INV-2266", time: "12:18 PM", items: 9, total: 1450, paymentMode: "card", cashier: "Ramesh" },
  { billNo: "INV-2265", time: "12:04 PM", items: 2, total: 184, paymentMode: "cash", cashier: "Ramesh" },
  { billNo: "INV-2264", time: "11:52 AM", items: 5, total: 612, paymentMode: "upi", cashier: "Priya" },
  { billNo: "INV-2263", time: "11:41 AM", items: 4, total: 396, paymentMode: "cash", cashier: "Ramesh" },
  { billNo: "INV-2262", time: "11:28 AM", items: 7, total: 1024, paymentMode: "upi", cashier: "Priya" },
  { billNo: "INV-2261", time: "11:14 AM", items: 3, total: 268, paymentMode: "card", cashier: "Ramesh" },
];

export interface TopProduct {
  name: string;
  emoji: string;
  unitsSold: number;
  revenue: number;
  margin: number;
}

export const topProducts: TopProduct[] = [
  { name: "Alphonso Mango", emoji: "🥭", unitsSold: 124, revenue: 24800, margin: 32 },
  { name: "Royal Apple", emoji: "🍎", unitsSold: 98, revenue: 17640, margin: 28 },
  { name: "Banana Robusta", emoji: "🍌", unitsSold: 86, revenue: 4300, margin: 22 },
  { name: "Pomegranate", emoji: "🍑", unitsSold: 64, revenue: 9600, margin: 35 },
  { name: "Strawberry", emoji: "🍓", unitsSold: 42, revenue: 8400, margin: 40 },
];

export interface LowStockProduct {
  name: string;
  emoji: string;
  stock: number;
  unit: string;
  threshold: number;
  status: "out" | "low";
}

export const lowStockProducts: LowStockProduct[] = [
  { name: "Kiwi (NZ)", emoji: "🥝", stock: 0, unit: "kg", threshold: 5, status: "out" },
  { name: "Dragon Fruit", emoji: "🐉", stock: 3, unit: "kg", threshold: 8, status: "low" },
  { name: "Blueberry Punnet", emoji: "🫐", stock: 4, unit: "pks", threshold: 10, status: "low" },
  { name: "Avocado", emoji: "🥑", stock: 2, unit: "kg", threshold: 6, status: "low" },
  { name: "Cherries", emoji: "🍒", stock: 0, unit: "kg", threshold: 4, status: "out" },
];

export interface PosProduct {
  id: string;
  name: string;
  emoji: string;
  price: number;
  unit: string;
  stock: number;
}

export const posProducts: PosProduct[] = [
  { id: "p1",  name: "Apple",       emoji: "🍎", price: 180, unit: "kg",     stock: 12.5 },
  { id: "p2",  name: "Mango",       emoji: "🥭", price: 90,  unit: "kg",     stock: 8 },
  { id: "p3",  name: "Banana",      emoji: "🍌", price: 40,  unit: "dozen",  stock: 3 },
  { id: "p4",  name: "Grapes",      emoji: "🍇", price: 120, unit: "kg",     stock: 2.2 },
  { id: "p5",  name: "Orange",      emoji: "🍊", price: 80,  unit: "kg",     stock: 6.5 },
  { id: "p6",  name: "Papaya",      emoji: "🍈", price: 60,  unit: "kg",     stock: 0 },
  { id: "p7",  name: "Watermelon",  emoji: "🍉", price: 35,  unit: "kg",     stock: 18 },
  { id: "p8",  name: "Strawberry",  emoji: "🍓", price: 220, unit: "box",    stock: 4 },
  { id: "p9",  name: "Pineapple",   emoji: "🍍", price: 80,  unit: "piece",  stock: 7 },
  { id: "p10", name: "Pomegranate", emoji: "🔴", price: 150, unit: "kg",     stock: 3.5 },
  { id: "p11", name: "Kiwi",        emoji: "🥝", price: 30,  unit: "piece",  stock: 24 },
  { id: "p12", name: "Coconut",     emoji: "🥥", price: 45,  unit: "piece",  stock: 15 },
];
