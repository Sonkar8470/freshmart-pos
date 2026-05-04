import { useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { Textarea } from "@/components/ui/textarea";

type ProductCategory = "Local" | "Imported";
type ProductUnit = "kg" | "piece" | "dozen" | "box" | "crate";
type ProductStatus = "in-stock" | "low-stock" | "out-of-stock";
type StatusFilter = "all" | ProductStatus;
type SpoilageReason = "Rotten" | "Damaged" | "Expired" | "Stolen" | "Other";

interface InventoryProduct {
  id: string;
  name: string;
  emoji: string;
  category: ProductCategory;
  unit: ProductUnit;
  stock: number;
  threshold: number;
  sellPrice: number;
  buyRate: number;
  lastReceived: string;
}

const initialProducts: InventoryProduct[] = [
  { id: "inv-1", name: "Apple", emoji: "🍎", category: "Imported", unit: "kg", stock: 18, threshold: 8, sellPrice: 220, buyRate: 170, lastReceived: "24 Apr 2026" },
  { id: "inv-2", name: "Banana", emoji: "🍌", category: "Local", unit: "dozen", stock: 12, threshold: 6, sellPrice: 65, buyRate: 42, lastReceived: "28 Apr 2026" },
  { id: "inv-3", name: "Orange", emoji: "🍊", category: "Local", unit: "kg", stock: 15, threshold: 7, sellPrice: 130, buyRate: 90, lastReceived: "26 Apr 2026" },
  { id: "inv-4", name: "Mango", emoji: "🥭", category: "Local", unit: "kg", stock: 22, threshold: 10, sellPrice: 180, buyRate: 130, lastReceived: "29 Apr 2026" },
  { id: "inv-5", name: "Pineapple", emoji: "🍍", category: "Imported", unit: "piece", stock: 9, threshold: 4, sellPrice: 95, buyRate: 68, lastReceived: "25 Apr 2026" },
  { id: "inv-6", name: "Papaya", emoji: "🍈", category: "Local", unit: "kg", stock: 11, threshold: 5, sellPrice: 78, buyRate: 54, lastReceived: "28 Apr 2026" },
  { id: "inv-7", name: "Watermelon", emoji: "🍉", category: "Local", unit: "kg", stock: 14, threshold: 8, sellPrice: 52, buyRate: 34, lastReceived: "27 Apr 2026" },
  { id: "inv-8", name: "Kiwi", emoji: "🥝", category: "Imported", unit: "box", stock: 6, threshold: 2, sellPrice: 310, buyRate: 245, lastReceived: "23 Apr 2026" },
  { id: "inv-9", name: "Grapes", emoji: "🍇", category: "Imported", unit: "kg", stock: 10, threshold: 4, sellPrice: 190, buyRate: 145, lastReceived: "27 Apr 2026" },
  { id: "inv-10", name: "Strawberry", emoji: "🍓", category: "Imported", unit: "box", stock: 2, threshold: 3, sellPrice: 240, buyRate: 185, lastReceived: "22 Apr 2026" },
  { id: "inv-11", name: "Pomegranate", emoji: "🔴", category: "Local", unit: "kg", stock: 1, threshold: 2, sellPrice: 205, buyRate: 150, lastReceived: "26 Apr 2026" },
  { id: "inv-12", name: "Blueberry", emoji: "🫐", category: "Imported", unit: "box", stock: 0, threshold: 2, sellPrice: 360, buyRate: 285, lastReceived: "20 Apr 2026" },
];

const fmtINR = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const getStatus = (p: InventoryProduct): ProductStatus => {
  if (p.stock <= 0) return "out-of-stock";
  if (p.stock <= p.threshold) return "low-stock";
  return "in-stock";
};

const statusMeta: Record<ProductStatus, { label: string; dot: string; tone: string }> = {
  "in-stock": { label: "In Stock", dot: "bg-[hsl(145_60%_38%)]", tone: "text-[hsl(145_60%_32%)]" },
  "low-stock": { label: "Low Stock", dot: "bg-[hsl(38_92%_50%)]", tone: "text-[hsl(32_90%_38%)]" },
  "out-of-stock": { label: "Out of Stock", dot: "bg-[hsl(0_75%_55%)]", tone: "text-[hsl(0_70%_45%)]" },
};
const ITEMS_PER_PAGE = 8;

export default function Inventory() {
  const [products, setProducts] = useState<InventoryProduct[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"all" | ProductCategory>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const [openAdd, setOpenAdd] = useState(false);
  const [openSpoilage, setOpenSpoilage] = useState(false);
  const [openEditPrice, setOpenEditPrice] = useState(false);

  const [activeProduct, setActiveProduct] = useState<InventoryProduct | null>(null);

  const [spoilageQty, setSpoilageQty] = useState("");
  const [spoilageReason, setSpoilageReason] = useState<SpoilageReason>("Rotten");
  const [spoilageNotes, setSpoilageNotes] = useState("");

  const [newName, setNewName] = useState("");
  const [newEmoji, setNewEmoji] = useState("");
  const [newCategory, setNewCategory] = useState<ProductCategory>("Local");
  const [newUnit, setNewUnit] = useState<ProductUnit>("kg");
  const [newSellPrice, setNewSellPrice] = useState("");
  const [newBuyRate, setNewBuyRate] = useState("");
  const [newThreshold, setNewThreshold] = useState("");

  const [newPrice, setNewPrice] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(search.trim().toLowerCase());
      const matchesCategory = categoryFilter === "all" || p.category === categoryFilter;
      const status = getStatus(p);
      const matchesStatus = statusFilter === "all" || status === statusFilter;
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, search, categoryFilter, statusFilter]);

  const summary = useMemo(() => {
    const inStock = products.filter((p) => getStatus(p) === "in-stock").length;
    const lowStock = products.filter((p) => getStatus(p) === "low-stock").length;
    const outOfStock = products.filter((p) => getStatus(p) === "out-of-stock").length;
    return { total: products.length, inStock, lowStock, outOfStock };
  }, [products]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const pageStart = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedProducts = filteredProducts.slice(pageStart, pageStart + ITEMS_PER_PAGE);
  const visibleFrom = filteredProducts.length === 0 ? 0 : pageStart + 1;
  const visibleTo = Math.min(pageStart + ITEMS_PER_PAGE, filteredProducts.length);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, categoryFilter, statusFilter]);

  useEffect(() => {
    setCurrentPage((prev) => Math.min(prev, totalPages));
  }, [totalPages]);

  const openSpoilageModal = (product: InventoryProduct) => {
    setActiveProduct(product);
    setSpoilageQty("");
    setSpoilageReason("Rotten");
    setSpoilageNotes("");
    setOpenSpoilage(true);
  };

  const openEditPriceModal = (product: InventoryProduct) => {
    setActiveProduct(product);
    setNewPrice(String(product.sellPrice));
    setOpenEditPrice(true);
  };

  const submitSpoilage = () => {
    if (!activeProduct) return;
    const qty = Number(spoilageQty);
    if (!Number.isFinite(qty) || qty <= 0) {
      toast.error("Enter a valid spoilage quantity");
      return;
    }

    setProducts((prev) =>
      prev.map((p) =>
        p.id === activeProduct.id ? { ...p, stock: Math.max(0, Number((p.stock - qty).toFixed(2))) } : p
      )
    );
    toast.warning("Spoilage recorded");
    setOpenSpoilage(false);
  };

  const submitAddProduct = () => {
    const name = newName.trim();
    const emoji = newEmoji.trim();
    const sell = Number(newSellPrice);
    const buy = Number(newBuyRate);
    const threshold = Number(newThreshold);

    if (!name || !emoji) {
      toast.error("Product name and emoji are required");
      return;
    }
    if (!Number.isFinite(sell) || sell <= 0 || !Number.isFinite(buy) || buy <= 0 || !Number.isFinite(threshold) || threshold < 0) {
      toast.error("Enter valid price and threshold values");
      return;
    }

    const created: InventoryProduct = {
      id: `inv-${Date.now()}`,
      name,
      emoji: Array.from(emoji)[0] ?? "📦",
      category: newCategory,
      unit: newUnit,
      stock: 0,
      threshold,
      sellPrice: sell,
      buyRate: buy,
      lastReceived: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    };

    setProducts((prev) => [created, ...prev]);
    toast.success("Product added");
    setOpenAdd(false);
    setNewName("");
    setNewEmoji("");
    setNewCategory("Local");
    setNewUnit("kg");
    setNewSellPrice("");
    setNewBuyRate("");
    setNewThreshold("");
  };

  const submitEditPrice = () => {
    if (!activeProduct) return;
    const price = Number(newPrice);
    if (!Number.isFinite(price) || price <= 0) {
      toast.error("Enter a valid new selling price");
      return;
    }
    setProducts((prev) => prev.map((p) => (p.id === activeProduct.id ? { ...p, sellPrice: price } : p)));
    toast.success("Selling price updated");
    setOpenEditPrice(false);
  };

  const quickAddStock = (productId: string, unit: string) => {
    setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, stock: Number((p.stock + 1).toFixed(2)) } : p)));
    toast.success(`Added 1 ${unit} to stock`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <h1 className="font-display text-2xl text-foreground md:text-3xl">Inventory Management</h1>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-[260px_160px_180px_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product..."
              className="pl-9"
            />
          </div>
          <Select value={categoryFilter} onValueChange={(v) => setCategoryFilter(v as "all" | ProductCategory)}>
            <SelectTrigger>
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="Local">Local</SelectItem>
              <SelectItem value="Imported">Imported</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
            <SelectTrigger>
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="in-stock">In Stock</SelectItem>
              <SelectItem value="low-stock">Low Stock</SelectItem>
              <SelectItem value="out-of-stock">Out of Stock</SelectItem>
            </SelectContent>
          </Select>
          <Button className="bg-[hsl(145_60%_38%)] text-white hover:bg-[hsl(145_60%_34%)]" onClick={() => setOpenAdd(true)}>
            <Plus className="mr-1 h-4 w-4" /> + Add Product
          </Button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border shadow-soft">
          <CardContent className="p-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Total Products</p>
            <p className="mt-1 font-display text-2xl font-bold">{summary.total}</p>
          </CardContent>
        </Card>
        <Card className="border-border shadow-soft">
          <CardContent className="p-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">In Stock</p>
            <p className="mt-1 font-display text-2xl font-bold text-[hsl(145_60%_32%)]">{summary.inStock}</p>
          </CardContent>
        </Card>
        <Card className="border-border shadow-soft">
          <CardContent className="p-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Low Stock</p>
            <p className="mt-1 font-display text-2xl font-bold text-[hsl(32_90%_38%)]">{summary.lowStock}</p>
          </CardContent>
        </Card>
        <Card className="border-border shadow-soft">
          <CardContent className="p-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Out of Stock</p>
            <p className="mt-1 font-display text-2xl font-bold text-[hsl(0_70%_45%)]">{summary.outOfStock}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border shadow-soft">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Status</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Unit</TableHead>
                <TableHead>Current Stock</TableHead>
                <TableHead>Threshold</TableHead>
                <TableHead>Sell Price (₹)</TableHead>
                <TableHead>Buy Rate (₹)</TableHead>
                <TableHead>Last Received</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedProducts.map((p) => {
                const status = getStatus(p);
                return (
                  <TableRow key={p.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className={`h-2.5 w-2.5 rounded-full ${statusMeta[status].dot}`} />
                        <span className={`text-xs font-medium ${statusMeta[status].tone}`}>{statusMeta[status].label}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-semibold text-foreground">
                      <span className="mr-2 text-lg">{p.emoji}</span>
                      {p.name}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{p.category}</Badge>
                    </TableCell>
                    <TableCell>{p.unit}</TableCell>
                    <TableCell className={p.stock === 0 ? "font-bold text-destructive" : "font-bold"}>
                      {Number.isInteger(p.stock) ? p.stock : p.stock.toFixed(2)}
                    </TableCell>
                    <TableCell>{p.threshold}</TableCell>
                    <TableCell>{fmtINR(p.sellPrice)}</TableCell>
                    <TableCell>{fmtINR(p.buyRate)}</TableCell>
                    <TableCell>{p.lastReceived}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" className="h-8 gap-1 px-2 text-xs" onClick={() => openEditPriceModal(p)}>
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </Button>
                        <Button variant="outline" size="sm" className="h-8 gap-1 px-2 text-xs text-[hsl(32_90%_38%)]" onClick={() => openSpoilageModal(p)}>
                          <Trash2 className="h-3.5 w-3.5" /> Spoilage
                        </Button>
                        <Button size="sm" className="h-8 gap-1 bg-[hsl(145_60%_38%)] px-2 text-xs text-white hover:bg-[hsl(145_60%_34%)]" onClick={() => quickAddStock(p.id, p.unit)}>
                          <Plus className="h-3.5 w-3.5" /> + Stock
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
              {filteredProducts.length === 0 && (
                <TableRow>
                  <TableCell colSpan={10} className="py-10 text-center text-muted-foreground">
                    No products match the current filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          {filteredProducts.length > 0 && (
            <div className="flex flex-col gap-3 border-t border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">
                Showing {visibleFrom}-{visibleTo} of {filteredProducts.length} products
              </p>
              <Pagination className="mx-0 w-auto justify-end">
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (currentPage > 1) setCurrentPage((p) => p - 1);
                      }}
                      className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                    />
                  </PaginationItem>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <PaginationItem key={page}>
                      <PaginationLink
                        href="#"
                        isActive={currentPage === page}
                        onClick={(e) => {
                          e.preventDefault();
                          setCurrentPage(page);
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
                        if (currentPage < totalPages) setCurrentPage((p) => p + 1);
                      }}
                      className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={openSpoilage} onOpenChange={setOpenSpoilage}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Record Spoilage — {activeProduct?.name}</DialogTitle>
            <DialogDescription>Deduct damaged or lost stock from inventory.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="spoilage-qty">Quantity Lost</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="spoilage-qty"
                  type="number"
                  min={0}
                  step="0.01"
                  value={spoilageQty}
                  onChange={(e) => setSpoilageQty(e.target.value)}
                />
                <span className="text-sm text-muted-foreground">{activeProduct?.unit}</span>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Reason</Label>
              <Select value={spoilageReason} onValueChange={(v) => setSpoilageReason(v as SpoilageReason)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Rotten">Rotten</SelectItem>
                  <SelectItem value="Damaged">Damaged</SelectItem>
                  <SelectItem value="Expired">Expired</SelectItem>
                  <SelectItem value="Stolen">Stolen</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="spoilage-notes">Notes</Label>
              <Textarea
                id="spoilage-notes"
                value={spoilageNotes}
                onChange={(e) => setSpoilageNotes(e.target.value)}
                placeholder="Optional details..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenSpoilage(false)}>Cancel</Button>
            <Button className="bg-[hsl(38_92%_50%)] text-[hsl(24_100%_10%)] hover:bg-[hsl(38_92%_45%)]" onClick={submitSpoilage}>
              Record Spoilage
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={openAdd} onOpenChange={setOpenAdd}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Product</DialogTitle>
            <DialogDescription>Create a new product entry in inventory.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="new-name">Product Name</Label>
              <Input id="new-name" value={newName} onChange={(e) => setNewName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-emoji">Emoji</Label>
              <Input id="new-emoji" value={newEmoji} onChange={(e) => setNewEmoji(e.target.value)} maxLength={4} />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={newCategory} onValueChange={(v) => setNewCategory(v as ProductCategory)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Local">Local</SelectItem>
                  <SelectItem value="Imported">Imported</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Unit</Label>
              <Select value={newUnit} onValueChange={(v) => setNewUnit(v as ProductUnit)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="kg">kg</SelectItem>
                  <SelectItem value="piece">piece</SelectItem>
                  <SelectItem value="dozen">dozen</SelectItem>
                  <SelectItem value="box">box</SelectItem>
                  <SelectItem value="crate">crate</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-sell">Selling Price (₹)</Label>
              <Input id="new-sell" type="number" min={0} value={newSellPrice} onChange={(e) => setNewSellPrice(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-buy">Purchase Rate (₹)</Label>
              <Input id="new-buy" type="number" min={0} value={newBuyRate} onChange={(e) => setNewBuyRate(e.target.value)} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="new-threshold">Low Stock Threshold</Label>
              <Input id="new-threshold" type="number" min={0} value={newThreshold} onChange={(e) => setNewThreshold(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenAdd(false)}>Cancel</Button>
            <Button className="bg-[hsl(145_60%_38%)] text-white hover:bg-[hsl(145_60%_34%)]" onClick={submitAddProduct}>
              Add Product
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={openEditPrice} onOpenChange={setOpenEditPrice}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Price — {activeProduct?.name}</DialogTitle>
            <DialogDescription>
              Current selling price: <span className="font-semibold text-foreground">{activeProduct ? fmtINR(activeProduct.sellPrice) : "-"}</span>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="new-price">New Selling Price (₹)</Label>
              <Input
                id="new-price"
                type="number"
                min={0}
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
              />
            </div>
            <p className="text-sm text-muted-foreground">
              This will update the price for all future sales today.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenEditPrice(false)}>Cancel</Button>
            <Button onClick={submitEditPrice}>Update Price</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
