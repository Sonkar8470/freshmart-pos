import { useEffect, useMemo, useState } from "react";
import { Eye, PhoneCall, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type PurchaseStatus = "Paid" | "Partial" | "Pending";
type PaymentMode = "Cash" | "Bank" | "UPI";

interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  outstanding: number;
  lastPurchaseDate: string;
}

interface Product {
  id: string;
  name: string;
  unit: "kg" | "piece" | "dozen" | "box" | "crate";
  defaultRate: number;
  stock: number;
}

interface PurchaseLineItem {
  id: string;
  productId: string;
  productName: string;
  unit: Product["unit"];
  qty: number;
  rate: number;
  total: number;
}

interface PurchaseRecord {
  id: string;
  invoiceNo: string;
  date: string;
  supplierId: string;
  supplierName: string;
  items: number;
  totalValue: number;
  amountPaid: number;
  outstanding: number;
  status: PurchaseStatus;
  lineItems: PurchaseLineItem[];
}

interface NewPurchaseRow {
  id: string;
  productId: string;
  qty: string;
  rate: string;
}

const initialProducts: Product[] = [
  { id: "prd-1", name: "Apple", unit: "kg", defaultRate: 160, stock: 120 },
  { id: "prd-2", name: "Banana", unit: "dozen", defaultRate: 36, stock: 65 },
  { id: "prd-3", name: "Orange", unit: "kg", defaultRate: 85, stock: 92 },
  { id: "prd-4", name: "Mango", unit: "kg", defaultRate: 120, stock: 108 },
  { id: "prd-5", name: "Grapes", unit: "kg", defaultRate: 140, stock: 70 },
  { id: "prd-6", name: "Pineapple", unit: "piece", defaultRate: 60, stock: 58 },
  { id: "prd-7", name: "Papaya", unit: "kg", defaultRate: 48, stock: 84 },
  { id: "prd-8", name: "Strawberry", unit: "box", defaultRate: 175, stock: 35 },
  { id: "prd-9", name: "Blueberry", unit: "box", defaultRate: 270, stock: 26 },
  { id: "prd-10", name: "Watermelon", unit: "kg", defaultRate: 30, stock: 155 },
  { id: "prd-11", name: "Kiwi", unit: "box", defaultRate: 230, stock: 41 },
  { id: "prd-12", name: "Pomegranate", unit: "kg", defaultRate: 145, stock: 73 },
];

const initialSuppliers: Supplier[] = [
  {
    id: "sup-1",
    name: "Orchard Fresh Exports",
    contactPerson: "Arun Menon",
    phone: "+91 98765 43210",
    outstanding: 2390,
    lastPurchaseDate: "2026-04-20",
  },
  {
    id: "sup-2",
    name: "Green Valley Farms",
    contactPerson: "Meera Shah",
    phone: "+91 99887 66554",
    outstanding: 840,
    lastPurchaseDate: "2026-04-24",
  },
  {
    id: "sup-3",
    name: "Coastal Agro Traders",
    contactPerson: "Sanjay Rao",
    phone: "+91 98111 22334",
    outstanding: 9800,
    lastPurchaseDate: "2026-04-27",
  },
];

const initialPurchases: PurchaseRecord[] = [
  {
    id: "pur-1",
    invoiceNo: "PO-1041",
    date: "2026-04-06",
    supplierId: "sup-1",
    supplierName: "Orchard Fresh Exports",
    items: 2,
    totalValue: 9850,
    amountPaid: 9850,
    outstanding: 0,
    status: "Paid",
    lineItems: [
      { id: "pur-1-li-1", productId: "prd-1", productName: "Apple", unit: "kg", qty: 40, rate: 160, total: 6400 },
      { id: "pur-1-li-2", productId: "prd-11", productName: "Kiwi", unit: "box", qty: 15, rate: 230, total: 3450 },
    ],
  },
  {
    id: "pur-2",
    invoiceNo: "PO-1047",
    date: "2026-04-12",
    supplierId: "sup-2",
    supplierName: "Green Valley Farms",
    items: 2,
    totalValue: 2340,
    amountPaid: 1500,
    outstanding: 840,
    status: "Partial",
    lineItems: [
      { id: "pur-2-li-1", productId: "prd-2", productName: "Banana", unit: "dozen", qty: 25, rate: 36, total: 900 },
      { id: "pur-2-li-2", productId: "prd-7", productName: "Papaya", unit: "kg", qty: 30, rate: 48, total: 1440 },
    ],
  },
  {
    id: "pur-3",
    invoiceNo: "PO-1053",
    date: "2026-04-16",
    supplierId: "sup-3",
    supplierName: "Coastal Agro Traders",
    items: 2,
    totalValue: 5775,
    amountPaid: 0,
    outstanding: 5775,
    status: "Pending",
    lineItems: [
      { id: "pur-3-li-1", productId: "prd-3", productName: "Orange", unit: "kg", qty: 35, rate: 85, total: 2975 },
      { id: "pur-3-li-2", productId: "prd-5", productName: "Grapes", unit: "kg", qty: 20, rate: 140, total: 2800 },
    ],
  },
  {
    id: "pur-4",
    invoiceNo: "PO-1058",
    date: "2026-04-20",
    supplierId: "sup-1",
    supplierName: "Orchard Fresh Exports",
    items: 2,
    totalValue: 6390,
    amountPaid: 4000,
    outstanding: 2390,
    status: "Partial",
    lineItems: [
      { id: "pur-4-li-1", productId: "prd-8", productName: "Strawberry", unit: "box", qty: 18, rate: 175, total: 3150 },
      { id: "pur-4-li-2", productId: "prd-9", productName: "Blueberry", unit: "box", qty: 12, rate: 270, total: 3240 },
    ],
  },
  {
    id: "pur-5",
    invoiceNo: "PO-1061",
    date: "2026-04-24",
    supplierId: "sup-2",
    supplierName: "Green Valley Farms",
    items: 2,
    totalValue: 8400,
    amountPaid: 8400,
    outstanding: 0,
    status: "Paid",
    lineItems: [
      { id: "pur-5-li-1", productId: "prd-4", productName: "Mango", unit: "kg", qty: 50, rate: 120, total: 6000 },
      { id: "pur-5-li-2", productId: "prd-10", productName: "Watermelon", unit: "kg", qty: 80, rate: 30, total: 2400 },
    ],
  },
  {
    id: "pur-6",
    invoiceNo: "PO-1066",
    date: "2026-04-27",
    supplierId: "sup-3",
    supplierName: "Coastal Agro Traders",
    items: 2,
    totalValue: 6025,
    amountPaid: 2000,
    outstanding: 4025,
    status: "Partial",
    lineItems: [
      { id: "pur-6-li-1", productId: "prd-6", productName: "Pineapple", unit: "piece", qty: 40, rate: 60, total: 2400 },
      { id: "pur-6-li-2", productId: "prd-12", productName: "Pomegranate", unit: "kg", qty: 25, rate: 145, total: 3625 },
    ],
  },
];

const fmtINR = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const toDisplayDate = (v: string) => {
  const d = new Date(`${v}T00:00:00`);
  if (Number.isNaN(d.getTime())) return v;
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

const getStatusFromOutstanding = (outstanding: number, total: number): PurchaseStatus => {
  if (outstanding <= 0) return "Paid";
  if (outstanding < total) return "Partial";
  return "Pending";
};

const statusTone: Record<PurchaseStatus, string> = {
  Paid: "bg-success/10 text-success hover:bg-success/15",
  Partial: "bg-accent/15 text-[hsl(32_90%_35%)] hover:bg-accent/20",
  Pending: "bg-destructive/10 text-destructive hover:bg-destructive/15",
};
const HISTORY_PER_PAGE = 5;
const SUPPLIERS_PER_PAGE = 6;

export default function Purchases() {
  const [activeTab, setActiveTab] = useState("history");
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [suppliers, setSuppliers] = useState<Supplier[]>(initialSuppliers);
  const [purchases, setPurchases] = useState<PurchaseRecord[]>(initialPurchases);
  const [historySupplierFilter, setHistorySupplierFilter] = useState<string | null>(null);

  const [selectedPurchase, setSelectedPurchase] = useState<PurchaseRecord | null>(null);
  const [paymentSupplier, setPaymentSupplier] = useState<Supplier | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("Cash");
  const [paymentReference, setPaymentReference] = useState("");

  const [newSupplierId, setNewSupplierId] = useState("");
  const [newInvoiceNo, setNewInvoiceNo] = useState("");
  const [newInvoiceDate, setNewInvoiceDate] = useState(new Date().toISOString().slice(0, 10));
  const [paymentType, setPaymentType] = useState<"pay-now" | "credit">("credit");
  const [newPaymentMode, setNewPaymentMode] = useState<PaymentMode>("Cash");
  const [newRows, setNewRows] = useState<NewPurchaseRow[]>([
    { id: "row-1", productId: initialProducts[0].id, qty: "", rate: String(initialProducts[0].defaultRate) },
  ]);
  const [historyPage, setHistoryPage] = useState(1);
  const [suppliersPage, setSuppliersPage] = useState(1);

  const historyRows = useMemo(() => {
    if (!historySupplierFilter) return purchases;
    return purchases.filter((p) => p.supplierId === historySupplierFilter);
  }, [purchases, historySupplierFilter]);
  const historyPages = Math.max(1, Math.ceil(historyRows.length / HISTORY_PER_PAGE));
  const suppliersPages = Math.max(1, Math.ceil(suppliers.length / SUPPLIERS_PER_PAGE));
  const visibleHistoryRows = useMemo(() => {
    const start = (historyPage - 1) * HISTORY_PER_PAGE;
    return historyRows.slice(start, start + HISTORY_PER_PAGE);
  }, [historyRows, historyPage]);
  const visibleSuppliers = useMemo(() => {
    const start = (suppliersPage - 1) * SUPPLIERS_PER_PAGE;
    return suppliers.slice(start, start + SUPPLIERS_PER_PAGE);
  }, [suppliers, suppliersPage]);

  useEffect(() => {
    setHistoryPage(1);
  }, [historySupplierFilter]);

  useEffect(() => {
    setHistoryPage((prev) => Math.min(prev, historyPages));
  }, [historyPages]);

  useEffect(() => {
    setSuppliersPage((prev) => Math.min(prev, suppliersPages));
  }, [suppliersPages]);

  const rowLineTotal = (r: NewPurchaseRow) => {
    const qty = Number(r.qty);
    const rate = Number(r.rate);
    if (!Number.isFinite(qty) || qty <= 0 || !Number.isFinite(rate) || rate <= 0) return 0;
    return qty * rate;
  };

  const totalPurchaseValue = useMemo(
    () => newRows.reduce((sum, row) => sum + rowLineTotal(row), 0),
    [newRows]
  );

  const getProduct = (id: string) => products.find((p) => p.id === id);

  const openPaymentModal = (supplier: Supplier) => {
    setPaymentSupplier(supplier);
    setPaymentAmount("");
    setPaymentMode("Cash");
    setPaymentReference("");
  };

  const submitSupplierPayment = () => {
    if (!paymentSupplier) return;

    const amount = Number(paymentAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error("Enter a valid payment amount");
      return;
    }
    if (paymentSupplier.outstanding <= 0) {
      toast.info("No outstanding balance for this supplier");
      return;
    }

    const appliedAmount = Math.min(amount, paymentSupplier.outstanding);

    setSuppliers((prev) =>
      prev.map((s) =>
        s.id === paymentSupplier.id
          ? { ...s, outstanding: Number((s.outstanding - appliedAmount).toFixed(2)) }
          : s
      )
    );

    setPurchases((prev) => {
      let left = appliedAmount;
      return prev.map((p) => {
        if (p.supplierId !== paymentSupplier.id || p.outstanding <= 0 || left <= 0) return p;
        const adjusted = Math.min(left, p.outstanding);
        const nextOutstanding = Number((p.outstanding - adjusted).toFixed(2));
        const nextAmountPaid = Number((p.amountPaid + adjusted).toFixed(2));
        left -= adjusted;
        return {
          ...p,
          outstanding: nextOutstanding,
          amountPaid: nextAmountPaid,
          status: getStatusFromOutstanding(nextOutstanding, p.totalValue),
        };
      });
    });

    toast.success("Payment recorded");
    if (amount > appliedAmount) {
      toast.info(`Only ${fmtINR(appliedAmount)} applied to outstanding balance`);
    }
    setPaymentSupplier(null);
  };

  const addRow = () => {
    const firstProduct = products[0];
    setNewRows((prev) => [
      ...prev,
      { id: `row-${Date.now()}`, productId: firstProduct.id, qty: "", rate: String(firstProduct.defaultRate) },
    ]);
  };

  const removeRow = (rowId: string) => {
    setNewRows((prev) => (prev.length === 1 ? prev : prev.filter((r) => r.id !== rowId)));
  };

  const updateRow = (rowId: string, patch: Partial<NewPurchaseRow>) => {
    setNewRows((prev) => prev.map((r) => (r.id === rowId ? { ...r, ...patch } : r)));
  };

  const savePurchase = () => {
    const supplier = suppliers.find((s) => s.id === newSupplierId);
    if (!supplier) {
      toast.error("Select a supplier");
      return;
    }
    if (!newInvoiceNo.trim()) {
      toast.error("Invoice number is required");
      return;
    }
    if (!newInvoiceDate) {
      toast.error("Invoice date is required");
      return;
    }
    if (purchases.some((p) => p.invoiceNo.toLowerCase() === newInvoiceNo.trim().toLowerCase())) {
      toast.error("Invoice number already exists");
      return;
    }

    const validRows = newRows
      .map((row) => {
        const product = getProduct(row.productId);
        const qty = Number(row.qty);
        const rate = Number(row.rate);
        if (!product || !Number.isFinite(qty) || qty <= 0 || !Number.isFinite(rate) || rate <= 0) return null;
        const total = Number((qty * rate).toFixed(2));
        return {
          id: `li-${Date.now()}-${row.id}`,
          productId: product.id,
          productName: product.name,
          unit: product.unit,
          qty,
          rate,
          total,
        } satisfies PurchaseLineItem;
      })
      .filter((r): r is PurchaseLineItem => Boolean(r));

    if (validRows.length === 0) {
      toast.error("Add at least one valid line item");
      return;
    }

    const totalValue = Number(validRows.reduce((sum, row) => sum + row.total, 0).toFixed(2));
    const amountPaid = paymentType === "pay-now" ? totalValue : 0;
    const outstanding = paymentType === "credit" ? totalValue : 0;
    const record: PurchaseRecord = {
      id: `pur-${Date.now()}`,
      invoiceNo: newInvoiceNo.trim(),
      date: newInvoiceDate,
      supplierId: supplier.id,
      supplierName: supplier.name,
      items: validRows.length,
      totalValue,
      amountPaid,
      outstanding,
      status: getStatusFromOutstanding(outstanding, totalValue),
      lineItems: validRows,
    };

    setPurchases((prev) => [record, ...prev]);
    setProducts((prev) =>
      prev.map((p) => {
        const row = validRows.find((item) => item.productId === p.id);
        if (!row) return p;
        return { ...p, stock: Number((p.stock + row.qty).toFixed(2)) };
      })
    );
    setSuppliers((prev) =>
      prev.map((s) =>
        s.id === supplier.id
          ? {
              ...s,
              outstanding: Number((s.outstanding + outstanding).toFixed(2)),
              lastPurchaseDate: newInvoiceDate,
            }
          : s
      )
    );

    toast.success(
      paymentType === "pay-now"
        ? `Purchase saved (${newPaymentMode})`
        : "Purchase saved to credit"
    );

    setNewSupplierId("");
    setNewInvoiceNo("");
    setNewInvoiceDate(new Date().toISOString().slice(0, 10));
    setPaymentType("credit");
    setNewPaymentMode("Cash");
    setNewRows([{ id: `row-${Date.now()}`, productId: initialProducts[0].id, qty: "", rate: String(initialProducts[0].defaultRate) }]);
    setActiveTab("history");
    setHistorySupplierFilter(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-foreground md:text-4xl">Purchases</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage suppliers, invoices, and purchase credits.</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="h-auto flex-wrap gap-1 p-1">
          <TabsTrigger value="history">Purchase History</TabsTrigger>
          <TabsTrigger value="suppliers">Suppliers</TabsTrigger>
          <TabsTrigger value="new">New Purchase</TabsTrigger>
        </TabsList>

        <TabsContent value="history" className="space-y-3">
          {historySupplierFilter && (
            <div className="flex flex-col gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 text-sm sm:flex-row sm:items-center sm:justify-between">
              <span>
                Showing history for{" "}
                <span className="font-semibold text-foreground">
                  {suppliers.find((s) => s.id === historySupplierFilter)?.name}
                </span>
              </span>
              <Button variant="ghost" size="sm" onClick={() => setHistorySupplierFilter(null)}>
                Clear
              </Button>
            </div>
          )}
          <Card className="border-border shadow-soft">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice No</TableHead>
                    <TableHead className="hidden md:table-cell">Date</TableHead>
                    <TableHead>Supplier Name</TableHead>
                    <TableHead className="hidden md:table-cell">Items</TableHead>
                    <TableHead>Total Value (₹)</TableHead>
                    <TableHead className="hidden md:table-cell">Amount Paid (₹)</TableHead>
                    <TableHead>Outstanding (₹)</TableHead>
                    <TableHead className="hidden sm:table-cell">Status</TableHead>
                    <TableHead className="text-right">View</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleHistoryRows.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">
                        <div>{p.invoiceNo}</div>
                        <div className="text-xs text-muted-foreground md:hidden">{toDisplayDate(p.date)}</div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">{toDisplayDate(p.date)}</TableCell>
                      <TableCell>
                        <div>{p.supplierName}</div>
                        <div className="mt-1 sm:hidden">
                          <Badge className={statusTone[p.status]}>{p.status}</Badge>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">{p.items}</TableCell>
                      <TableCell>{fmtINR(p.totalValue)}</TableCell>
                      <TableCell className="hidden md:table-cell">{fmtINR(p.amountPaid)}</TableCell>
                      <TableCell className={p.outstanding > 0 ? "font-semibold text-destructive" : "font-semibold"}>
                        {fmtINR(p.outstanding)}
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <Badge className={statusTone[p.status]}>{p.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" size="sm" onClick={() => setSelectedPurchase(p)}>
                          <Eye className="mr-1 h-3.5 w-3.5" /> View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {historyRows.length === 0 && (
                    <TableRow>
                      <TableHead>Invoice No</TableHead>
                      <TableHead className="hidden md:table-cell">Date</TableHead>
                      <TableHead>Supplier Name</TableHead>
                      <TableHead className="hidden md:table-cell">Items</TableHead>
                      <TableHead>Total Value (₹)</TableHead>
                      <TableHead className="hidden md:table-cell">Amount Paid (₹)</TableHead>
                      <TableHead>Outstanding (₹)</TableHead>
                      <TableHead className="hidden sm:table-cell">Status</TableHead>
                      <TableHead className="text-right">View</TableHead>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              {historyRows.length > 0 && historyPages > 1 && (
                <div className="border-t border-border px-3 py-2">
                  <Pagination className="mx-0 w-auto justify-end">
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            if (historyPage > 1) setHistoryPage((p) => p - 1);
                          }}
                          className={historyPage === 1 ? "pointer-events-none opacity-50" : ""}
                        />
                      </PaginationItem>
                      {Array.from({ length: historyPages }, (_, i) => i + 1).map((page) => (
                        <PaginationItem key={page}>
                          <PaginationLink
                            href="#"
                            isActive={historyPage === page}
                            onClick={(e) => {
                              e.preventDefault();
                              setHistoryPage(page);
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
                            if (historyPage < historyPages) setHistoryPage((p) => p + 1);
                          }}
                          className={historyPage === historyPages ? "pointer-events-none opacity-50" : ""}
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="suppliers">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {visibleSuppliers.map((s) => (
              <Card key={s.id} className="border-border shadow-soft">
                <CardHeader className="pb-3">
                  <CardTitle className="font-display text-xl">{s.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">Contact: {s.contactPerson}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <PhoneCall className="h-4 w-4" />
                    <span>{s.phone}</span>
                  </div>

                  <div className="rounded-xl border border-border bg-muted/30 p-3">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground">Outstanding Balance</p>
                    {s.outstanding > 0 ? (
                      <p className="mt-1 font-display text-2xl font-bold text-destructive">{fmtINR(s.outstanding)}</p>
                    ) : (
                      <p className="mt-1 font-display text-2xl font-bold text-success">Cleared</p>
                    )}
                    <p className="mt-1 text-xs text-muted-foreground">
                      Last purchase: {toDisplayDate(s.lastPurchaseDate)}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <Button variant="outline" onClick={() => openPaymentModal(s)}>
                      Record Payment
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setHistorySupplierFilter(s.id);
                        setActiveTab("history");
                      }}
                    >
                      View History
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          {suppliers.length > 0 && suppliersPages > 1 && (
            <div className="pt-4">
              <Pagination>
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
                  {Array.from({ length: suppliersPages }, (_, i) => i + 1).map((page) => (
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
                        if (suppliersPage < suppliersPages) setSuppliersPage((p) => p + 1);
                      }}
                      className={suppliersPage === suppliersPages ? "pointer-events-none opacity-50" : ""}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </TabsContent>

        <TabsContent value="new" className="space-y-4">
          <Card className="border-border shadow-soft">
            <CardContent className="space-y-5 pt-6">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2 md:col-span-1">
                  <Label>Supplier</Label>
                  <Select value={newSupplierId} onValueChange={setNewSupplierId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select supplier" />
                    </SelectTrigger>
                    <SelectContent>
                      {suppliers.map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          {s.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="invoice-no">Invoice Number</Label>
                  <Input
                    id="invoice-no"
                    value={newInvoiceNo}
                    onChange={(e) => setNewInvoiceNo(e.target.value)}
                    placeholder="e.g. PO-1082"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="invoice-date">Invoice Date</Label>
                  <Input
                    id="invoice-date"
                    type="date"
                    value={newInvoiceDate}
                    onChange={(e) => setNewInvoiceDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Line Items</Label>
                <div className="rounded-lg border border-border">
                  <div className="space-y-3 p-3 md:hidden">
                    {newRows.map((row, index) => {
                      const product = getProduct(row.productId);
                      return (
                        <div key={row.id} className="space-y-3 rounded-lg border border-border bg-background p-3">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-foreground">Item {index + 1}</p>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removeRow(row.id)}
                              disabled={newRows.length === 1}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                          <div className="space-y-2">
                            <Label>Product</Label>
                            <Select
                              value={row.productId}
                              onValueChange={(v) => {
                                const selected = getProduct(v);
                                updateRow(row.id, {
                                  productId: v,
                                  rate: selected ? String(selected.defaultRate) : "",
                                });
                              }}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {products.map((p) => (
                                  <SelectItem key={p.id} value={p.id}>
                                    {p.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                              <Label>Quantity</Label>
                              <Input
                                type="number"
                                min={0}
                                step="0.01"
                                value={row.qty}
                                onChange={(e) => updateRow(row.id, { qty: e.target.value })}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>Rate (₹)</Label>
                              <Input
                                type="number"
                                min={0}
                                step="0.01"
                                value={row.rate}
                                onChange={(e) => updateRow(row.id, { rate: e.target.value })}
                              />
                            </div>
                          </div>
                          <div className="flex items-center justify-between rounded-md bg-muted/40 px-3 py-2 text-sm">
                            <span className="text-muted-foreground">Unit: {product?.unit ?? "-"}</span>
                            <span className="font-semibold text-foreground">{fmtINR(rowLineTotal(row))}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="hidden overflow-x-auto md:block">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Product</TableHead>
                          <TableHead>Quantity</TableHead>
                          <TableHead>Unit</TableHead>
                          <TableHead>Purchase Rate (₹)</TableHead>
                          <TableHead>Line Total</TableHead>
                          <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {newRows.map((row) => {
                          const product = getProduct(row.productId);
                          return (
                            <TableRow key={row.id}>
                              <TableCell className="min-w-[220px]">
                                <Select
                                  value={row.productId}
                                  onValueChange={(v) => {
                                    const selected = getProduct(v);
                                    updateRow(row.id, {
                                      productId: v,
                                      rate: selected ? String(selected.defaultRate) : "",
                                    });
                                  }}
                                >
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {products.map((p) => (
                                      <SelectItem key={p.id} value={p.id}>
                                        {p.name}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </TableCell>
                              <TableCell>
                                <Input
                                  type="number"
                                  min={0}
                                  step="0.01"
                                  value={row.qty}
                                  onChange={(e) => updateRow(row.id, { qty: e.target.value })}
                                />
                              </TableCell>
                              <TableCell className="font-medium">{product?.unit ?? "-"}</TableCell>
                              <TableCell>
                                <Input
                                  type="number"
                                  min={0}
                                  step="0.01"
                                  value={row.rate}
                                  onChange={(e) => updateRow(row.id, { rate: e.target.value })}
                                />
                              </TableCell>
                              <TableCell className="font-semibold">{fmtINR(rowLineTotal(row))}</TableCell>
                              <TableCell className="text-right">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => removeRow(row.id)}
                                  disabled={newRows.length === 1}
                                >
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                </div>
                <Button variant="outline" className="mt-2" onClick={addRow}>
                  <Plus className="mr-1 h-4 w-4" /> Add Row
                </Button>
              </div>

              <div className="flex flex-col gap-4 rounded-xl border border-border bg-muted/30 p-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">Total Purchase Value</p>
                  <p className="mt-1 font-display text-3xl font-bold text-foreground">{fmtINR(totalPurchaseValue)}</p>
                </div>

                <div className="w-full max-w-md space-y-3">
                  <Label>Payment Status</Label>
                  <RadioGroup
                    value={paymentType}
                    onValueChange={(v) => setPaymentType(v as "pay-now" | "credit")}
                    className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4"
                  >
                    <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2">
                      <RadioGroupItem value="pay-now" id="pay-now" />
                      <Label htmlFor="pay-now">Pay Now</Label>
                    </div>
                    <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2">
                      <RadioGroupItem value="credit" id="credit" />
                      <Label htmlFor="credit">Credit</Label>
                    </div>
                  </RadioGroup>

                  {paymentType === "pay-now" && (
                    <div className="space-y-2">
                      <Label>Payment Mode</Label>
                      <Select value={newPaymentMode} onValueChange={(v) => setNewPaymentMode(v as PaymentMode)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Cash">Cash</SelectItem>
                          <SelectItem value="Bank">Bank</SelectItem>
                          <SelectItem value="UPI">UPI</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end">
                <Button className="w-full bg-gradient-primary px-6 text-primary-foreground hover:opacity-95 sm:w-auto" onClick={savePurchase}>
                  Save Purchase
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={Boolean(selectedPurchase)} onOpenChange={(open) => !open && setSelectedPurchase(null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Purchase Details — {selectedPurchase?.invoiceNo}</DialogTitle>
            <DialogDescription>
              {selectedPurchase?.supplierName} • {selectedPurchase ? toDisplayDate(selectedPurchase.date) : ""}
            </DialogDescription>
          </DialogHeader>
          {selectedPurchase && (
            <div className="space-y-4">
              <div className="grid gap-3 rounded-lg border border-border bg-muted/30 p-3 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-muted-foreground">Total Value</p>
                  <p className="font-semibold text-foreground">{fmtINR(selectedPurchase.totalValue)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Outstanding</p>
                  <p className={selectedPurchase.outstanding > 0 ? "font-semibold text-destructive" : "font-semibold text-success"}>
                    {fmtINR(selectedPurchase.outstanding)}
                  </p>
                </div>
              </div>
              <div className="overflow-x-auto rounded-lg border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>Qty</TableHead>
                      <TableHead>Rate (₹)</TableHead>
                      <TableHead>Total (₹)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedPurchase.lineItems.map((li) => (
                      <TableRow key={li.id}>
                        <TableCell className="font-medium">{li.productName}</TableCell>
                        <TableCell>{li.qty} {li.unit}</TableCell>
                        <TableCell>{fmtINR(li.rate)}</TableCell>
                        <TableCell>{fmtINR(li.total)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedPurchase(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(paymentSupplier)} onOpenChange={(open) => !open && setPaymentSupplier(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
            <DialogDescription>
              Supplier: <span className="font-semibold text-foreground">{paymentSupplier?.name}</span>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Supplier Name</Label>
              <Input value={paymentSupplier?.name ?? ""} readOnly />
            </div>
            <div className="space-y-2">
              <Label>Amount</Label>
              <Input
                type="number"
                min={0}
                step="0.01"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                placeholder="Enter amount"
              />
            </div>
            <div className="space-y-2">
              <Label>Payment Mode</Label>
              <Select value={paymentMode} onValueChange={(v) => setPaymentMode(v as PaymentMode)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cash">Cash</SelectItem>
                  <SelectItem value="Bank">Bank</SelectItem>
                  <SelectItem value="UPI">UPI</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Reference Number</Label>
              <Input
                value={paymentReference}
                onChange={(e) => setPaymentReference(e.target.value)}
                placeholder="Txn / Cheque / Note no."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPaymentSupplier(null)}>Cancel</Button>
            <Button onClick={submitSupplierPayment}>Submit</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
