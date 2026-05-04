import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  Pause,
  X,
  Check,
  Banknote,
  Smartphone,
  CreditCard,
  Printer,
  QrCode,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { posProducts, type PosProduct, type PaymentMode } from "@/data/mockData";

const fmt = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const PRODUCTS_PER_PAGE = 8;

interface CartItem {
  product: PosProduct;
  qty: number;
}

function stockBadge(stock: number) {
  if (stock <= 0) return { label: "Out", class: "bg-destructive/10 text-destructive" };
  if (stock < 5) return { label: `${stock} ${stock === 1 ? "" : ""}left`.replace("left", "left"), class: "bg-accent/15 text-[hsl(32_90%_32%)]" };
  return { label: "In stock", class: "bg-success/10 text-success" };
}

export default function Pos() {
  const [search, setSearch] = useState("");
  const [selectedFruitId, setSelectedFruitId] = useState<string>("all");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discount, setDiscount] = useState<number>(0);
  const [mode, setMode] = useState<PaymentMode>("cash");
  const [cashReceived, setCashReceived] = useState<number>(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [lastBill, setLastBill] = useState<{
    no: string;
    items: CartItem[];
    total: number;
    mode: PaymentMode;
  } | null>(null);
  const [productsPage, setProductsPage] = useState(1);

  const filtered = useMemo(() => {
    return posProducts.filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
      const matchesFruit = selectedFruitId === "all" || p.id === selectedFruitId;
      return matchesSearch && matchesFruit;
    });
  }, [search, selectedFruitId]);
  const productPages = Math.max(1, Math.ceil(filtered.length / PRODUCTS_PER_PAGE));
  const visibleProducts = useMemo(() => {
    const start = (productsPage - 1) * PRODUCTS_PER_PAGE;
    return filtered.slice(start, start + PRODUCTS_PER_PAGE);
  }, [filtered, productsPage]);

  const subtotal = cart.reduce((s, c) => s + c.product.price * c.qty, 0);
  const grandTotal = Math.max(0, subtotal - (discount || 0));
  const change = Math.max(0, (cashReceived || 0) - grandTotal);

  useEffect(() => {
    if (mode !== "cash") return;
    setCashReceived(grandTotal);
  }, [grandTotal, mode]);

  useEffect(() => {
    setProductsPage(1);
  }, [search, selectedFruitId]);

  useEffect(() => {
    setProductsPage((prev) => Math.min(prev, productPages));
  }, [productPages]);

  const addToCart = (p: PosProduct) => {
    if (p.stock <= 0) return;
    setCart((prev) => {
      const ex = prev.find((c) => c.product.id === p.id);
      if (ex) return prev.map((c) => (c.product.id === p.id ? { ...c, qty: c.qty + 1 } : c));
      return [...prev, { product: p, qty: 1 }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.product.id === id ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const removeItem = (id: string) =>
    setCart((prev) => prev.filter((c) => c.product.id !== id));

  const clearCart = () => {
    setCart([]);
    setDiscount(0);
    setCashReceived(0);
  };

  const completeSale = () => {
    if (cart.length === 0) {
      toast.error("Cart is empty");
      return;
    }
    if (mode === "cash" && cashReceived < grandTotal) {
      toast.error("Cash received is less than total");
      return;
    }
    const billNo = `FM-${String(new Date().getMonth() + 1).padStart(2, "0")}${String(
      new Date().getDate()
    ).padStart(2, "0")}-${String(Math.floor(Math.random() * 900) + 100)}`;
    setLastBill({ no: billNo, items: cart, total: grandTotal, mode });
    setShowSuccess(true);
    toast.success(`Sale complete · Bill ${billNo}`);
  };

  const newSale = () => {
    setShowSuccess(false);
    setLastBill(null);
    clearCart();
  };

  return (
    <div className="-m-4 md:-m-6 lg:-m-8 grid min-h-[calc(100vh-4rem)] grid-cols-1 lg:h-[calc(100vh-4rem)] lg:grid-cols-5">
      {/* LEFT — Products + Cart */}
      <div className="flex flex-col border-b border-border bg-background lg:col-span-3 lg:min-h-0 lg:border-b-0 lg:border-r">
        {/* Search */}
        <div className="border-b border-border p-4">
          <div className="space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                autoFocus
                placeholder="Search fruits..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-11 pl-10 text-base"
              />
            </div>
            <Select value={selectedFruitId} onValueChange={setSelectedFruitId}>
              <SelectTrigger className="h-11">
                <SelectValue placeholder="Select fruit to display" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Fruits</SelectItem>
                {posProducts.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.emoji} {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Product grid (scroll) */}
        <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-4 lg:overflow-y-auto">
          {visibleProducts.map((p) => {
            const out = p.stock <= 0;
            const sb = stockBadge(p.stock);
            return (
              <button
                key={p.id}
                onClick={() => addToCart(p)}
                disabled={out}
                className={`group flex flex-col items-center rounded-2xl border bg-card p-4 text-center shadow-soft transition-all ${
                  out
                    ? "cursor-not-allowed opacity-50"
                    : "border-border hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-elegant active:scale-95"
                }`}
              >
                <span className="text-4xl">{p.emoji}</span>
                <p className="mt-2 font-medium text-foreground">{p.name}</p>
                <p className="text-sm text-primary font-semibold">
                  {fmt(p.price)}
                  <span className="text-xs font-normal text-muted-foreground">/{p.unit}</span>
                </p>
                <Badge className={`mt-2 text-[10px] ${sb.class} hover:${sb.class}`}>
                  {out ? "Out of stock" : `${p.stock} ${p.unit} left`}
                </Badge>
              </button>
            );
          })}
          {filtered.length === 0 && (
            <p className="col-span-full py-10 text-center text-muted-foreground">
              No products match "{search}"
            </p>
          )}
        </div>
        {filtered.length > 0 && productPages > 1 && (
          <div className="border-t border-border px-4 py-2">
            <Pagination className="mx-0 w-auto justify-end">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      if (productsPage > 1) setProductsPage((p) => p - 1);
                    }}
                    className={productsPage === 1 ? "pointer-events-none opacity-50" : ""}
                  />
                </PaginationItem>
                {Array.from({ length: productPages }, (_, i) => i + 1).map((page) => (
                  <PaginationItem key={page}>
                    <PaginationLink
                      href="#"
                      isActive={productsPage === page}
                      onClick={(e) => {
                        e.preventDefault();
                        setProductsPage(page);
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
                      if (productsPage < productPages) setProductsPage((p) => p + 1);
                    }}
                    className={productsPage === productPages ? "pointer-events-none opacity-50" : ""}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}

        {/* Cart */}
        <div className="border-t border-border bg-muted/30">
          <div className="flex items-center justify-between px-4 pt-3">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-4 w-4 text-primary" />
              <p className="font-display text-base font-bold text-foreground">
                Cart ({cart.length})
              </p>
            </div>
            {cart.length > 0 && (
              <button
                onClick={clearCart}
                className="text-xs font-medium text-muted-foreground hover:text-destructive"
              >
                Clear
              </button>
            )}
          </div>

          <div className="max-h-56 overflow-y-auto px-4 py-2">
            {cart.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Tap a product above to start a bill.
              </p>
            ) : (
              <ul className="space-y-2">
                {cart.map((c) => (
                  <li
                    key={c.product.id}
                    className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card px-3 py-2 sm:flex-nowrap"
                  >
                    <span className="text-2xl">{c.product.emoji}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{c.product.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {fmt(c.product.price)}/{c.product.unit}
                      </p>
                    </div>
                    <div className="shrink-0 flex items-center gap-1 rounded-lg border border-border bg-background">
                      <button
                        onClick={() => updateQty(c.product.id, -1)}
                        className="flex h-8 w-8 items-center justify-center text-muted-foreground hover:text-foreground"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold">{c.qty}</span>
                      <button
                        onClick={() => updateQty(c.product.id, 1)}
                        className="flex h-8 w-8 items-center justify-center text-muted-foreground hover:text-foreground"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="w-full font-bold text-foreground sm:w-20 sm:text-right">
                      {fmt(c.product.price * c.qty)}
                    </p>
                    <button
                      onClick={() => removeItem(c.product.id)}
                      className="flex h-8 w-8 items-center justify-center rounded-md text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Totals */}
          <div className="space-y-2 border-t border-border bg-card px-4 py-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-medium text-foreground">{fmt(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="discount" className="text-muted-foreground">
                Discount
              </label>
              <div className="flex items-center gap-1">
                <span className="text-muted-foreground">₹</span>
                <Input
                  id="discount"
                  type="number"
                  min={0}
                  value={discount || ""}
                  onChange={(e) => setDiscount(Number(e.target.value) || 0)}
                  className="h-8 w-20 text-right sm:w-24"
                  placeholder="0"
                />
              </div>
            </div>
            <div className="my-1 border-t border-dashed border-border" />
            <div className="flex items-center justify-between">
              <span className="font-display text-lg text-foreground">Grand Total</span>
              <span className="font-display text-2xl font-bold text-success">{fmt(grandTotal)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT — Payment */}
      <div className="flex flex-col bg-muted/20 p-4 sm:p-5 lg:col-span-2">
        {/* Mode toggle */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { k: "cash" as const, label: "Cash", icon: Banknote, emoji: "💵" },
            { k: "upi" as const, label: "UPI", icon: Smartphone, emoji: "📱" },
            { k: "card" as const, label: "Card", icon: CreditCard, emoji: "💳" },
          ].map((m) => {
            const active = mode === m.k;
            return (
              <button
                key={m.k}
                onClick={() => setMode(m.k)}
                className={`flex flex-col items-center gap-1 rounded-xl border-2 px-2 py-2.5 text-xs transition-all sm:px-3 sm:py-3 sm:text-sm ${
                  active
                    ? "border-primary bg-gradient-primary text-primary-foreground shadow-elegant"
                    : "border-border bg-card text-foreground hover:border-primary/40"
                }`}
              >
                <span className="text-xl">{m.emoji}</span>
                <span className="text-sm font-semibold">{m.label}</span>
              </button>
            );
          })}
        </div>

        {/* Mode body */}
        <div className="mt-5 flex-1">
          {mode === "cash" && (
            <Card className="border-border">
              <CardContent className="p-4">
                <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Cash Received
                </label>
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-xl text-muted-foreground">₹</span>
                  <Input
                    type="number"
                    min={0}
                    value={cashReceived || ""}
                    onChange={(e) => setCashReceived(Number(e.target.value) || 0)}
                    placeholder="0"
                    className="h-12 text-xl font-semibold"
                  />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {[100, 200, 500, 2000].map((d) => (
                    <button
                      key={d}
                      onClick={() => setCashReceived((c) => c + d)}
                      className="rounded-lg border border-border bg-muted/50 px-2 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
                    >
                      +₹{d}
                    </button>
                  ))}
                </div>
                {grandTotal > 0 && cashReceived > 0 && (
                  <div
                    className={`mt-4 rounded-lg px-3 py-2 text-sm font-semibold ${
                      change > 0
                        ? "bg-success/10 text-success"
                        : cashReceived === grandTotal
                        ? "bg-success/10 text-success"
                        : "bg-destructive/10 text-destructive"
                    }`}
                  >
                    {cashReceived >= grandTotal
                      ? `Change: ${fmt(change)}`
                      : `Short by ${fmt(grandTotal - cashReceived)}`}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {mode === "upi" && (
            <Card className="border-border">
              <CardContent className="flex flex-col items-center gap-3 p-6">
                <div
                  className="flex h-40 w-40 items-center justify-center rounded-xl bg-foreground text-background"
                  style={{
                    backgroundImage:
                      "repeating-conic-gradient(hsl(var(--foreground)) 0 25%, hsl(var(--background)) 0 50%)",
                    backgroundSize: "16px 16px",
                  }}
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-background">
                    <QrCode className="h-10 w-10 text-foreground" />
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">Scan to Pay</p>
                <p className="font-display text-2xl font-bold text-foreground">{fmt(grandTotal)}</p>
              </CardContent>
            </Card>
          )}

          {mode === "card" && (
            <Card className="border-border">
              <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <CreditCard className="h-8 w-8" />
                </div>
                <p className="font-display text-xl text-foreground">Swipe card</p>
                <p className="text-sm text-muted-foreground">Insert or tap card on the terminal</p>
                <p className="font-display text-3xl font-bold text-primary">{fmt(grandTotal)}</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Actions */}
        <div className="space-y-2 pt-4">
          <Button
            disabled={cart.length === 0}
            onClick={completeSale}
            className="h-14 w-full bg-gradient-primary text-base font-semibold shadow-elegant hover:opacity-95"
          >
            <Check className="mr-2 h-5 w-5" /> Complete Sale
          </Button>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Button
              variant="outline"
              disabled={cart.length === 0}
              onClick={() => {
                toast("Bill held — resume from Bills menu");
                clearCart();
              }}
            >
              <Pause className="mr-2 h-4 w-4" /> Hold Bill
            </Button>
            <Button
              variant="outline"
              disabled={cart.length === 0}
              onClick={clearCart}
              className="text-destructive hover:text-destructive"
            >
              <X className="mr-2 h-4 w-4" /> Clear Cart
            </Button>
          </div>
        </div>
      </div>

      {/* Success dialog */}
      <Dialog open={showSuccess} onOpenChange={setShowSuccess}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-success/15 text-success">
              <Check className="h-7 w-7" />
            </div>
            <DialogTitle className="text-center font-display text-2xl">
              Sale Complete!
            </DialogTitle>
            <DialogDescription className="text-center">
              Bill <span className="font-semibold text-foreground">#{lastBill?.no}</span> generated successfully.
            </DialogDescription>
          </DialogHeader>

          {lastBill && (
            <div className="rounded-xl border border-border bg-muted/30 p-4">
              <ul className="max-h-40 space-y-1.5 overflow-y-auto text-sm">
                {lastBill.items.map((c) => (
                  <li key={c.product.id} className="flex justify-between">
                    <span className="text-foreground">
                      {c.product.emoji} {c.product.name} × {c.qty}
                    </span>
                    <span className="font-medium text-foreground">
                      {fmt(c.product.price * c.qty)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                <span className="text-sm uppercase text-muted-foreground">
                  Paid · {lastBill.mode}
                </span>
                <span className="font-display text-xl font-bold text-success">
                  {fmt(lastBill.total)}
                </span>
              </div>
            </div>
          )}

          <DialogFooter className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Button
              variant="outline"
              onClick={() => toast.success("Receipt sent to printer")}
            >
              <Printer className="mr-2 h-4 w-4" /> Print Receipt
            </Button>
            <Button onClick={newSale} className="bg-gradient-primary hover:opacity-95">
              New Sale
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

