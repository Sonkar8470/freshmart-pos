import { useEffect, useMemo, useState } from "react";
import { Minus, Plus } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";

type EntryType = "Expense" | "Withdrawal" | "Advance";
type ExpenseMode = "Cash" | "UPI" | "Bank Transfer";
type ExpenseCategory =
  | "Transport"
  | "Labour"
  | "Rent"
  | "Electricity"
  | "Packaging"
  | "Equipment Repair"
  | "Miscellaneous";

interface CashEntry {
  id: string;
  time: string;
  type: EntryType;
  category: string;
  description: string;
  amount: number;
  mode: string;
}

const categoryOptions: { value: ExpenseCategory; label: string; icon: string }[] = [
  { value: "Transport", label: "Transport", icon: "🚛" },
  { value: "Labour", label: "Labour", icon: "👷" },
  { value: "Rent", label: "Rent", icon: "🏪" },
  { value: "Electricity", label: "Electricity", icon: "⚡" },
  { value: "Packaging", label: "Packaging", icon: "📦" },
  { value: "Equipment Repair", label: "Equipment Repair", icon: "🔧" },
  { value: "Miscellaneous", label: "Miscellaneous", icon: "📝" },
];

const initialEntries: CashEntry[] = [
  {
    id: "ce-1",
    time: "09:18 AM",
    type: "Expense",
    category: "Transport",
    description: "Morning market pickup",
    amount: 450,
    mode: "Cash",
  },
  {
    id: "ce-2",
    time: "11:05 AM",
    type: "Expense",
    category: "Packaging",
    description: "Carry bags and labels",
    amount: 320,
    mode: "UPI",
  },
  {
    id: "ce-3",
    time: "01:42 PM",
    type: "Expense",
    category: "Electricity",
    description: "Part electricity bill settlement",
    amount: 760,
    mode: "Bank Transfer",
  },
  {
    id: "ce-4",
    time: "04:26 PM",
    type: "Withdrawal",
    category: "Owner Draw",
    description: "Owner personal use",
    amount: 2000,
    mode: "Cash",
  },
];

const fmtINR = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const timeStamp = () =>
  new Date().toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
const entryTime = () => new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

const typeBadge: Record<EntryType, string> = {
  Expense: "bg-destructive/10 text-destructive hover:bg-destructive/15",
  Withdrawal: "bg-accent/15 text-[hsl(32_90%_35%)] hover:bg-accent/20",
  Advance: "bg-blue-100 text-blue-700 hover:bg-blue-100",
};
const ENTRIES_PER_PAGE = 8;

export default function Cash() {
  const [entries, setEntries] = useState<CashEntry[]>(initialEntries);
  const [isDayOpen, setIsDayOpen] = useState(true);
  const [dayStatusTime, setDayStatusTime] = useState(timeStamp());
  const [openReconcile, setOpenReconcile] = useState(false);
  const [actualCounted, setActualCounted] = useState("");
  const [varianceReason, setVarianceReason] = useState("");

  const [expenseCategory, setExpenseCategory] = useState<ExpenseCategory>("Transport");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [expenseDescription, setExpenseDescription] = useState("");
  const [expenseMode, setExpenseMode] = useState<ExpenseMode>("Cash");

  const [withdrawalAmount, setWithdrawalAmount] = useState("");
  const [withdrawalPurpose, setWithdrawalPurpose] = useState("");

  const [staffName, setStaffName] = useState<"Ramesh" | "Priya" | "Sunil" | "">("");
  const [advanceAmount, setAdvanceAmount] = useState("");
  const [advanceNotes, setAdvanceNotes] = useState("");
  const [entriesPage, setEntriesPage] = useState(1);

  const openingBalance = 2000;
  const cashSalesToday = 8545;
  const upiCollections = 1625;
  const cardCollections = 870;

  const expensesPaid = useMemo(
    () => entries.filter((e) => e.type === "Expense").reduce((sum, e) => sum + e.amount, 0),
    [entries]
  );
  const ownerWithdrawal = useMemo(
    () => entries.filter((e) => e.type === "Withdrawal").reduce((sum, e) => sum + e.amount, 0),
    [entries]
  );

  const totalIncome = openingBalance + cashSalesToday + upiCollections + cardCollections;
  const expectedDrawer = totalIncome - expensesPaid - ownerWithdrawal;

  const runningOutflows = useMemo(
    () => entries.reduce((sum, e) => sum + e.amount, 0),
    [entries]
  );
  const entryPages = Math.max(1, Math.ceil(entries.length / ENTRIES_PER_PAGE));
  const visibleEntries = useMemo(() => {
    const start = (entriesPage - 1) * ENTRIES_PER_PAGE;
    return entries.slice(start, start + ENTRIES_PER_PAGE);
  }, [entries, entriesPage]);

  const variance = useMemo(() => {
    const actual = Number(actualCounted);
    if (!Number.isFinite(actual)) return null;
    return Number((expectedDrawer - actual).toFixed(2));
  }, [actualCounted, expectedDrawer]);

  useEffect(() => {
    setEntriesPage((prev) => Math.min(prev, entryPages));
  }, [entryPages]);

  const saveExpense = () => {
    const amount = Number(expenseAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error("Enter a valid expense amount");
      return;
    }

    const newEntry: CashEntry = {
      id: `ce-${Date.now()}`,
      time: entryTime(),
      type: "Expense",
      category: expenseCategory,
      description: expenseDescription.trim() || "Expense entry",
      amount,
      mode: expenseMode,
    };

    setEntries((prev) => [newEntry, ...prev]);
    toast.success("Expense saved");
    setExpenseAmount("");
    setExpenseDescription("");
    setExpenseCategory("Transport");
    setExpenseMode("Cash");
  };

  const saveWithdrawal = () => {
    const amount = Number(withdrawalAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error("Enter a valid withdrawal amount");
      return;
    }

    const newEntry: CashEntry = {
      id: `ce-${Date.now()}`,
      time: entryTime(),
      type: "Withdrawal",
      category: "Owner Draw",
      description: withdrawalPurpose.trim() || "Owner personal use",
      amount,
      mode: "Cash",
    };

    setEntries((prev) => [newEntry, ...prev]);
    toast.success("Withdrawal recorded");
    setWithdrawalAmount("");
    setWithdrawalPurpose("");
  };

  const saveAdvance = () => {
    const amount = Number(advanceAmount);
    if (!staffName) {
      toast.error("Select staff name");
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error("Enter a valid advance amount");
      return;
    }

    const newEntry: CashEntry = {
      id: `ce-${Date.now()}`,
      time: entryTime(),
      type: "Advance",
      category: "Staff Advance",
      description: `${staffName}: ${advanceNotes.trim() || "Advance issued"}`,
      amount,
      mode: "Cash",
    };

    setEntries((prev) => [newEntry, ...prev]);
    toast.success("Advance saved");
    setStaffName("");
    setAdvanceAmount("");
    setAdvanceNotes("");
  };

  const confirmCloseDay = () => {
    const actual = Number(actualCounted);
    if (!Number.isFinite(actual) || actual < 0) {
      toast.error("Enter a valid actual cash count");
      return;
    }

    setIsDayOpen(false);
    setDayStatusTime(timeStamp());
    setOpenReconcile(false);
    toast.success("Day closed and reconciled");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-foreground md:text-4xl">Cash & Expenses</h1>
        <p className="mt-1 text-sm text-muted-foreground">Track drawer position and daily outflow entries.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="border-border shadow-soft">
          <CardHeader className="space-y-4">
            <div className="flex items-center justify-between">
              <CardTitle className="font-display text-xl">Today's Cash Position</CardTitle>
              <Badge
                className={
                  isDayOpen
                    ? "bg-success/10 text-success hover:bg-success/15"
                    : "bg-destructive/10 text-destructive hover:bg-destructive/15"
                }
              >
                ● {isDayOpen ? "Day Open" : "Day Closed"}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">Timestamp: {dayStatusTime}</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl border border-border bg-muted/30 p-4">
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Opening Balance</span>
                  <span className="font-semibold text-slate-700">{fmtINR(openingBalance)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Plus className="h-3.5 w-3.5 text-success" /> Cash Sales Today
                  </span>
                  <span className="font-semibold text-success">{fmtINR(cashSalesToday)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Plus className="h-3.5 w-3.5 text-success" /> UPI Collections
                  </span>
                  <span className="font-semibold text-success">{fmtINR(upiCollections)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Plus className="h-3.5 w-3.5 text-success" /> Card Collections
                  </span>
                  <span className="font-semibold text-success">{fmtINR(cardCollections)}</span>
                </div>
              </div>

              <div className="my-3 border-t border-dashed border-border" />

              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-foreground">= Total Income</span>
                <span className="font-semibold text-foreground">{fmtINR(totalIncome)}</span>
              </div>

              <div className="my-3 border-t border-dashed border-border" />

              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Minus className="h-3.5 w-3.5 text-destructive" /> Expenses Paid
                  </span>
                  <span className="font-semibold text-destructive">{fmtINR(expensesPaid)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Minus className="h-3.5 w-3.5 text-destructive" /> Owner Withdrawal
                  </span>
                  <span className="font-semibold text-destructive">{fmtINR(ownerWithdrawal)}</span>
                </div>
              </div>

              <div className="my-3 border-t border-dashed border-border" />

              <div className="flex items-center justify-between">
                <span className="font-display text-base text-foreground">Expected in Drawer</span>
                <span className="font-display text-3xl font-bold text-success">{fmtINR(expectedDrawer)}</span>
              </div>
            </div>

            <Button
              className="w-full bg-[hsl(145_60%_38%)] text-white hover:bg-[hsl(145_60%_34%)]"
              onClick={() => setOpenReconcile(true)}
              disabled={!isDayOpen}
            >
              Close Day & Reconcile
            </Button>
          </CardContent>
        </Card>

        <Card className="border-border shadow-soft">
          <CardHeader>
            <CardTitle className="font-display text-xl">Record Entry</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="expense" className="space-y-4">
              <TabsList className="grid h-auto w-full grid-cols-3">
                <TabsTrigger value="expense">Expense</TabsTrigger>
                <TabsTrigger value="withdrawal">Withdrawal</TabsTrigger>
                <TabsTrigger value="advance">Staff Advance</TabsTrigger>
              </TabsList>

              <TabsContent value="expense" className="space-y-4">
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={expenseCategory} onValueChange={(v) => setExpenseCategory(v as ExpenseCategory)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categoryOptions.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.icon} {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="expense-amount">Amount (₹)</Label>
                  <Input
                    id="expense-amount"
                    type="number"
                    min={0}
                    value={expenseAmount}
                    onChange={(e) => setExpenseAmount(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="expense-desc">Description</Label>
                  <Textarea
                    id="expense-desc"
                    value={expenseDescription}
                    onChange={(e) => setExpenseDescription(e.target.value)}
                    placeholder="Expense details..."
                  />
                </div>
                <div className="space-y-2">
                  <Label>Paid Via</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["Cash", "UPI", "Bank Transfer"] as ExpenseMode[]).map((mode) => {
                      const active = expenseMode === mode;
                      return (
                        <Button
                          key={mode}
                          type="button"
                          variant="outline"
                          className={active ? "border-primary bg-primary/10 text-primary" : ""}
                          onClick={() => setExpenseMode(mode)}
                        >
                          {mode}
                        </Button>
                      );
                    })}
                  </div>
                </div>
                <Button className="w-full" onClick={saveExpense}>Save Expense</Button>
              </TabsContent>

              <TabsContent value="withdrawal" className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="withdraw-amount">Amount (₹)</Label>
                  <Input
                    id="withdraw-amount"
                    type="number"
                    min={0}
                    value={withdrawalAmount}
                    onChange={(e) => setWithdrawalAmount(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="withdraw-purpose">Purpose</Label>
                  <Input
                    id="withdraw-purpose"
                    value={withdrawalPurpose}
                    onChange={(e) => setWithdrawalPurpose(e.target.value)}
                    placeholder="Owner personal use"
                  />
                </div>
                <Button className="w-full" onClick={saveWithdrawal}>Record Withdrawal</Button>
              </TabsContent>

              <TabsContent value="advance" className="space-y-4">
                <div className="space-y-2">
                  <Label>Staff Name</Label>
                  <Select value={staffName} onValueChange={(v) => setStaffName(v as "Ramesh" | "Priya" | "Sunil")}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select staff" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Ramesh">Ramesh</SelectItem>
                      <SelectItem value="Priya">Priya</SelectItem>
                      <SelectItem value="Sunil">Sunil</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="advance-amount">Amount (₹)</Label>
                  <Input
                    id="advance-amount"
                    type="number"
                    min={0}
                    value={advanceAmount}
                    onChange={(e) => setAdvanceAmount(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="advance-notes">Notes</Label>
                  <Input
                    id="advance-notes"
                    value={advanceNotes}
                    onChange={(e) => setAdvanceNotes(e.target.value)}
                    placeholder="Reason/details"
                  />
                </div>
                <Button className="w-full" onClick={saveAdvance}>Save Advance</Button>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border shadow-soft">
        <CardHeader className="pb-2">
          <CardTitle className="font-display text-xl">Today's Entries</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Amount (₹)</TableHead>
                <TableHead>Mode</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleEntries.map((e) => (
                <TableRow key={e.id}>
                  <TableCell>{e.time}</TableCell>
                  <TableCell>
                    <Badge className={typeBadge[e.type]}>{e.type}</Badge>
                  </TableCell>
                  <TableCell>{e.category}</TableCell>
                  <TableCell>{e.description}</TableCell>
                  <TableCell className="font-semibold">{fmtINR(e.amount)}</TableCell>
                  <TableCell>{e.mode}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {entries.length > 0 && entryPages > 1 && (
            <div className="border-t border-border px-3 py-2">
              <Pagination className="mx-0 w-auto justify-end">
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (entriesPage > 1) setEntriesPage((p) => p - 1);
                      }}
                      className={entriesPage === 1 ? "pointer-events-none opacity-50" : ""}
                    />
                  </PaginationItem>
                  {Array.from({ length: entryPages }, (_, i) => i + 1).map((page) => (
                    <PaginationItem key={page}>
                      <PaginationLink
                        href="#"
                        isActive={entriesPage === page}
                        onClick={(e) => {
                          e.preventDefault();
                          setEntriesPage(page);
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
                        if (entriesPage < entryPages) setEntriesPage((p) => p + 1);
                      }}
                      className={entriesPage === entryPages ? "pointer-events-none opacity-50" : ""}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
          <div className="flex justify-end border-t border-border px-4 py-3">
            <p className="text-sm text-muted-foreground">
              Running total outflows:{" "}
              <span className="font-semibold text-foreground">{fmtINR(runningOutflows)}</span>
            </p>
          </div>
        </CardContent>
      </Card>

      <Dialog open={openReconcile} onOpenChange={setOpenReconcile}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Close Day & Reconcile</DialogTitle>
            <DialogDescription>Verify counted cash against expected drawer amount.</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="actual-counted">Actual Cash Counted</Label>
              <Input
                id="actual-counted"
                type="number"
                min={0}
                value={actualCounted}
                onChange={(e) => setActualCounted(e.target.value)}
              />
            </div>

            <div className="rounded-lg border border-border bg-muted/30 p-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Expected</span>
                <span className="font-semibold text-foreground">{fmtINR(expectedDrawer)}</span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-muted-foreground">Variance (Expected - Actual)</span>
                <span
                  className={`font-semibold ${
                    variance === null ? "text-foreground" : variance <= 0 ? "text-success" : "text-destructive"
                  }`}
                >
                  {variance === null ? "-" : fmtINR(variance)}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="variance-reason">Reason for variance (if any)</Label>
              <Textarea
                id="variance-reason"
                value={varianceReason}
                onChange={(e) => setVarianceReason(e.target.value)}
                placeholder="Optional notes..."
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenReconcile(false)}>Cancel</Button>
            <Button
              className="bg-[hsl(145_60%_38%)] text-white hover:bg-[hsl(145_60%_34%)]"
              onClick={confirmCloseDay}
            >
              Confirm Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
