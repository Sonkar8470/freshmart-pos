import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import AppLayout from "./components/layout/AppLayout";
import Dashboard from "./pages/Dashboard";
import Placeholder from "./pages/Placeholder";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/pos" element={<Placeholder title="POS Billing" description="Quick-bill counter for weighing, scanning and printing receipts." />} />
            <Route path="/inventory" element={<Placeholder title="Inventory" description="Track stock, batches, spoilage and reorder points." />} />
            <Route path="/purchases" element={<Placeholder title="Purchases" description="Record supplier purchases, invoices and crate intake." />} />
            <Route path="/cash" element={<Placeholder title="Cash & Expenses" description="Reconcile cash, UPI takings and daily expenses." />} />
            <Route path="/reports" element={<Placeholder title="Reports" description="Revenue, margins and category performance over time." />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
