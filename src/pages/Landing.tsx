import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { ArrowRight, Check, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const features = [
  { icon: "🧾", title: "Fast Billing", desc: "Complete a sale in under 30 seconds." },
  { icon: "📦", title: "Inventory Tracking", desc: "Real-time stock with spoilage alerts." },
  { icon: "🚛", title: "Purchase Management", desc: "Track supplier bills and outstanding payments." },
  { icon: "💰", title: "Cash Register", desc: "Daily cash flow with opening and closing balance." },
  { icon: "📊", title: "Smart Reports", desc: "Daily P&L, top products, and cash flow statements." },
  { icon: "🔔", title: "Low Stock Alerts", desc: "Never run out of your best-selling fruits." },
];

const stats = [
  { value: "500+", label: "Shops" },
  { value: "₹2Cr+", label: "Processed Daily" },
  { value: "99.5%", label: "Uptime" },
  { value: "4.9★", label: "Rating" },
];

const plans = [
  {
    name: "Free",
    price: "₹0",
    tag: "For new shops getting started",
    features: ["1 counter", "Up to 100 bills/day", "Basic inventory", "Email support"],
    cta: "Start Free",
    highlight: false,
  },
  {
    name: "Pro",
    price: "₹499",
    tag: "Most loved by growing stores",
    features: ["3 counters", "Unlimited bills", "Spoilage alerts", "Daily reports", "Priority support"],
    cta: "Start Pro Trial",
    highlight: true,
  },
  {
    name: "Business",
    price: "₹999",
    tag: "Multi-outlet operations",
    features: ["Unlimited counters", "Multi-store dashboard", "Supplier ledger", "Advanced analytics", "Dedicated manager"],
    cta: "Talk to Sales",
    highlight: false,
  },
];

const floatingFruits = [
  { e: "🍎", top: "10%", left: "6%", size: "text-6xl", anim: "animate-float-slow", delay: "0s" },
  { e: "🥭", top: "22%", left: "82%", size: "text-7xl", anim: "animate-float-slower", delay: "1.2s" },
  { e: "🍋", top: "65%", left: "12%", size: "text-5xl", anim: "animate-float-slower", delay: "0.6s" },
  { e: "🍇", top: "72%", left: "78%", size: "text-6xl", anim: "animate-float-slow", delay: "2s" },
  { e: "🍊", top: "44%", left: "4%", size: "text-5xl", anim: "animate-float-slow", delay: "1.6s" },
  { e: "🍉", top: "8%", left: "70%", size: "text-5xl", anim: "animate-float-slower", delay: "0.3s" },
  { e: "🍓", top: "85%", left: "45%", size: "text-4xl", anim: "animate-float-slow", delay: "2.4s" },
  { e: "🍍", top: "32%", left: "48%", size: "text-4xl opacity-40", anim: "animate-float-slower", delay: "0.9s" },
];

export default function Landing() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* NAVBAR */}
      <header
        className={`sticky top-0 z-50 w-full transition-all duration-300 ${
          scrolled
            ? "border-b border-border bg-background/85 backdrop-blur-md shadow-soft"
            : "bg-transparent"
        }`}
      >
        <div className="container flex h-16 items-center justify-between md:h-20">
          <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold text-foreground">
            <span className="text-2xl">🍎</span>
            FreshMart POS
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-muted-foreground md:flex">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
            <a href="#about" className="hover:text-foreground transition-colors">About</a>
          </nav>

          <div className="hidden md:block">
            <Button asChild className="bg-gradient-primary hover:opacity-95 shadow-soft">
              <Link to="/dashboard">Get Started <ArrowRight className="ml-1 h-4 w-4" /></Link>
            </Button>
          </div>

          <button
            className="md:hidden text-foreground"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-border bg-background md:hidden animate-fade-in">
            <div className="container flex flex-col gap-4 py-4 text-sm font-medium">
              <a href="#features" onClick={() => setMobileOpen(false)}>Features</a>
              <a href="#pricing" onClick={() => setMobileOpen(false)}>Pricing</a>
              <a href="#about" onClick={() => setMobileOpen(false)}>About</a>
              <Button asChild className="bg-gradient-primary">
                <Link to="/dashboard">Get Started</Link>
              </Button>
            </div>
          </div>
        )}
      </header>

      {/* HERO */}
      <section
        className="relative isolate overflow-hidden text-primary-foreground"
        style={{ backgroundColor: "#14532d" }}
      >
        {/* radial glow */}
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_30%_20%,rgba(245,158,11,0.18),transparent_55%),radial-gradient(circle_at_80%_80%,rgba(34,197,94,0.25),transparent_55%)]" />

        {/* floating fruits */}
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          {floatingFruits.map((f, i) => (
            <span
              key={i}
              className={`absolute select-none drop-shadow-2xl ${f.size} ${f.anim}`}
              style={{ top: f.top, left: f.left, animationDelay: f.delay }}
            >
              {f.e}
            </span>
          ))}
        </div>

        <div className="container relative flex flex-col items-center py-24 text-center md:py-36">
          <Badge className="mb-6 animate-fade-in border-white/20 bg-white/10 text-primary-foreground hover:bg-white/15 backdrop-blur">
            <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-accent inline-block" />
            Trusted by 500+ retailers across India
          </Badge>

          <h1 className="max-w-4xl animate-fade-in font-display text-5xl leading-[1.05] md:text-6xl lg:text-7xl">
            Run Your Fruit Shop.{" "}
            <span className="italic text-accent">Not Spreadsheets.</span>
          </h1>

          <p className="mt-6 max-w-2xl animate-fade-in text-lg text-primary-foreground/80 md:text-xl" style={{ animationDelay: "0.15s" }}>
            The complete POS system built for fruit retailers — billing, inventory,
            cash management, and reports in one place.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4 animate-fade-in" style={{ animationDelay: "0.3s" }}>
            <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 shadow-elegant text-base">
              <Link to="/dashboard">Start Free <ArrowRight className="ml-1 h-4 w-4" /></Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-white/40 bg-transparent text-primary-foreground hover:bg-white/10 hover:text-primary-foreground text-base"
            >
              <a href="#features">See How It Works</a>
            </Button>
          </div>

          <p className="mt-6 text-xs uppercase tracking-widest text-primary-foreground/60 animate-fade-in" style={{ animationDelay: "0.45s" }}>
            No credit card · Setup in 5 minutes
          </p>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="bg-background py-20 md:py-28">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">Features</p>
            <h2 className="mt-3 font-display text-4xl text-foreground md:text-5xl">
              Everything your counter needs.
            </h2>
            <p className="mt-4 text-muted-foreground">
              Built ground-up for the realities of selling fresh produce — fast lines, fragile stock, daily cash.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div
                key={f.title}
                className="group rounded-2xl border border-border bg-card p-7 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-elegant hover:border-primary/30"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/5 text-3xl transition-colors group-hover:bg-primary/10">
                  {f.icon}
                </div>
                <h3 className="mt-5 font-display text-xl text-foreground">{f.title}</h3>
                <p className="mt-2 text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="text-primary-foreground" style={{ backgroundColor: "#14532d" }}>
        <div className="container py-16 md:py-20">
          <div className="grid gap-10 text-center md:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="font-display text-5xl text-accent md:text-6xl">{s.value}</p>
                <p className="mt-2 text-sm uppercase tracking-widest text-primary-foreground/75">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="bg-background py-20 md:py-28">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">Pricing</p>
            <h2 className="mt-3 font-display text-4xl text-foreground md:text-5xl">
              Simple plans that grow with you.
            </h2>
            <p className="mt-4 text-muted-foreground">Start free. Upgrade only when your shop is ready.</p>
          </div>

          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {plans.map((p) => (
              <div
                key={p.name}
                className={`relative rounded-3xl bg-card p-8 transition-all duration-300 ${
                  p.highlight
                    ? "border-2 border-primary shadow-elegant lg:-translate-y-3 lg:scale-[1.02]"
                    : "border border-border shadow-soft hover:-translate-y-1 hover:shadow-elegant"
                }`}
              >
                {p.highlight && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-accent text-accent-foreground shadow-soft hover:opacity-95">
                    Most Popular
                  </Badge>
                )}

                <h3 className="font-display text-2xl text-foreground">{p.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{p.tag}</p>

                <div className="mt-6 flex items-baseline gap-1">
                  <span className="font-display text-5xl text-foreground">{p.price}</span>
                  <span className="text-muted-foreground">/mo</span>
                </div>

                <ul className="mt-6 space-y-3">
                  {p.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-sm text-foreground">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      {feat}
                    </li>
                  ))}
                </ul>

                <Button
                  asChild
                  className={`mt-8 w-full ${
                    p.highlight
                      ? "bg-gradient-primary hover:opacity-95 shadow-soft"
                      : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                  }`}
                >
                  <Link to="/dashboard">{p.cta}</Link>
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer id="about" className="text-primary-foreground" style={{ backgroundColor: "#0f3d22" }}>
        <div className="container py-14">
          <div className="grid gap-10 md:grid-cols-4">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2 font-display text-xl font-bold">
                <span className="text-2xl">🍎</span> FreshMart POS
              </div>
              <p className="mt-3 max-w-sm text-sm text-primary-foreground/70">
                The complete point-of-sale and business management suite for India's fruit retailers.
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">Product</p>
              <ul className="mt-4 space-y-2 text-sm text-primary-foreground/80">
                <li><a href="#features" className="hover:text-accent">Features</a></li>
                <li><a href="#pricing" className="hover:text-accent">Pricing</a></li>
                <li><Link to="/dashboard" className="hover:text-accent">Dashboard</Link></li>
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">Company</p>
              <ul className="mt-4 space-y-2 text-sm text-primary-foreground/80">
                <li><a href="#" className="hover:text-accent">About</a></li>
                <li><a href="#" className="hover:text-accent">Contact</a></li>
                <li><a href="#" className="hover:text-accent">Privacy</a></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-white/10 pt-6 text-center text-sm text-primary-foreground/60">
            © 2025 FreshMart POS. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
