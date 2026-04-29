import { Link } from "react-router-dom";
import { Apple, ArrowRight, BarChart3, Package, ScanBarcode, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  { icon: ScanBarcode, title: "Lightning Billing", desc: "Weigh, scan and bill in seconds at the counter." },
  { icon: Package, title: "Smart Inventory", desc: "Track spoilage, batches and stock in real time." },
  { icon: BarChart3, title: "Daily Insights", desc: "Know your bestsellers and margins at a glance." },
  { icon: ShieldCheck, title: "Cash Safe", desc: "Reconcile cash, UPI and expenses every shift." },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="container flex h-20 items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-primary shadow-elegant">
            <Apple className="h-5 w-5 text-primary-foreground" />
          </div>
          <div className="leading-tight">
            <p className="font-display text-xl font-bold text-foreground">FreshMart</p>
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">POS Suite</p>
          </div>
        </div>
        <nav className="hidden items-center gap-8 text-sm font-medium text-muted-foreground md:flex">
          <a href="#features" className="hover:text-foreground">Features</a>
          <a href="#" className="hover:text-foreground">Pricing</a>
          <a href="#" className="hover:text-foreground">Contact</a>
        </nav>
        <Button asChild className="bg-gradient-primary hover:opacity-95">
          <Link to="/dashboard">Open App <ArrowRight className="ml-1 h-4 w-4" /></Link>
        </Button>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-hero opacity-[0.07]" />
        <div className="container grid gap-12 py-20 lg:grid-cols-2 lg:py-28">
          <div className="flex flex-col justify-center">
            <span className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-accent/30 bg-accent-soft px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Built for fruit retailers
            </span>
            <h1 className="font-display text-5xl leading-[1.05] text-foreground md:text-6xl lg:text-7xl">
              Run your <span className="italic text-primary">fruit shop</span> like a flagship store.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground">
              FreshMart POS unifies billing, inventory, purchases and daily cash —
              so you spend less time counting crates and more time serving customers.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-gradient-primary hover:opacity-95 shadow-elegant">
                <Link to="/dashboard">Launch Dashboard <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/pos">Try the POS counter</Link>
              </Button>
            </div>
          </div>

          {/* Visual */}
          <div className="relative">
            <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-gradient-primary opacity-10 blur-2xl" />
            <div className="rounded-3xl border border-border bg-card p-6 shadow-elegant">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-widest text-muted-foreground">Today</p>
                  <p className="font-display text-3xl text-foreground">₹ 48,210</p>
                </div>
                <span className="rounded-full bg-success/10 px-3 py-1 text-xs font-semibold text-success">+18.4%</span>
              </div>
              <div className="mt-6 grid grid-cols-3 gap-3">
                {["Apples", "Mangoes", "Berries"].map((f, i) => (
                  <div key={f} className="rounded-xl bg-muted p-4">
                    <p className="text-xs text-muted-foreground">{f}</p>
                    <p className="mt-1 font-display text-xl text-primary">{[124, 88, 42][i]}kg</p>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex h-32 items-end gap-2">
                {[40, 65, 50, 80, 72, 95, 88].map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t-md bg-gradient-to-t from-primary to-primary-glow"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="container py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-4xl text-foreground md:text-5xl">Everything your counter needs.</h2>
          <p className="mt-4 text-muted-foreground">One clean workspace from morning crate to closing register.</p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div key={f.title} className="group rounded-2xl border border-border bg-card p-6 shadow-soft transition hover:-translate-y-1 hover:shadow-elegant">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-gradient-primary group-hover:text-primary-foreground">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-xl text-foreground">{f.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-border py-8">
        <div className="container flex flex-col items-center justify-between gap-3 text-sm text-muted-foreground md:flex-row">
          <p>© {new Date().getFullYear()} FreshMart POS. Crafted for retail fruit sellers.</p>
          <p>Made with care.</p>
        </div>
      </footer>
    </div>
  );
}
