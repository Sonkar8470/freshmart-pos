import { Bell, Search, Store } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-md">
      <SidebarTrigger className="text-foreground" />
      <div className="hidden items-center gap-2 md:flex">
        <Store className="h-4 w-4 text-primary" />
        <span className="text-sm font-medium text-muted-foreground">Main Counter — MG Road</span>
        <Badge variant="secondary" className="ml-1 bg-success/10 text-success hover:bg-success/15">
          Live
        </Badge>
      </div>

      <div className="relative ml-auto hidden max-w-sm flex-1 md:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search products, bills, suppliers…"
          className="pl-9 bg-muted/40 border-transparent focus-visible:bg-background"
        />
      </div>

      <Button variant="ghost" size="icon" className="relative">
        <Bell className="h-5 w-5" />
        <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-accent" />
      </Button>

      <Avatar className="h-9 w-9 border-2 border-primary/10">
        <AvatarFallback className="bg-gradient-primary text-primary-foreground font-semibold">
          RK
        </AvatarFallback>
      </Avatar>
    </header>
  );
}
