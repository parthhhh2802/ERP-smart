import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Package,
  Users,
  Truck,
  ShoppingCart,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { apiFetch } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — SmartBizz ERP" },
      {
        name: "description",
        content:
          "Overview of your SmartBizz ERP — inventory, sales, purchases and team in one view.",
      },
    ],
  }),
  component: () => (
    <AppShell>
      <Dashboard />
    </AppShell>
  ),
});

interface Stats {
  products: number;
  customers: number;
  suppliers: number;
  employees: number;
  invoiceTotal: number;
  lowStock: number;
}

type DashboardResponse = {
  totalCustomers?: number;
  totalProducts?: number;
  totalSuppliers?: number;
  totalEmployees?: number;
  totalRevenue?: number;
  lowStockCount?: number;
};

function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    async function fetchStats() {
      const data = await apiFetch<DashboardResponse>("/api/dashboard");
      setStats({
        products: Number(data.totalProducts ?? 0),
        customers: Number(data.totalCustomers ?? 0),
        suppliers: Number(data.totalSuppliers ?? 0),
        employees: Number(data.totalEmployees ?? 0),
        invoiceTotal: Number(data.totalRevenue ?? 0),
        lowStock: Number(data.lowStockCount ?? 0),
      });
    }

    fetchStats().catch(() => {
      // Keep UI in skeleton state; errors are handled at request sites elsewhere.
      setStats(null);
    });
  }, []);

  const cards = stats
    ? [
        { label: "Products", value: stats.products, icon: Package, accent: "from-blue-500 to-indigo-500" },
        { label: "Customers", value: stats.customers, icon: Users, accent: "from-violet-500 to-fuchsia-500" },
        { label: "Suppliers", value: stats.suppliers, icon: Truck, accent: "from-emerald-500 to-teal-500" },
        { label: "Employees", value: stats.employees, icon: Users, accent: "from-amber-500 to-orange-500" },
      ]
    : [];

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Welcome back. Here's a snapshot of your business.
        </p>
      </div>

      {/* Hero stat */}
      <div
        className="rounded-2xl p-6 md:p-8 mb-6 text-primary-foreground relative overflow-hidden"
        style={{ background: "var(--gradient-hero)", boxShadow: "var(--shadow-glow)" }}
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div>
            <div className="text-sm opacity-80 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" /> Total invoiced
            </div>
            <div className="font-display text-4xl md:text-5xl font-bold mt-2">
              {stats ? (
                `$${stats.invoiceTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}`
              ) : (
                <Skeleton className="h-12 w-48 bg-white/20" />
              )}
            </div>
            <div className="text-sm opacity-80 mt-1">Across all sales invoices</div>
          </div>
          <div className="flex items-center gap-3 bg-white/15 backdrop-blur rounded-xl px-5 py-4 border border-white/20">
            <AlertTriangle className="h-5 w-5" />
            <div>
              <div className="text-xs opacity-80">Low stock items</div>
              <div className="text-2xl font-bold">{stats ? stats.lowStock : "—"}</div>
            </div>
          </div>
        </div>
        <div
          aria-hidden
          className="absolute -right-20 -top-20 w-72 h-72 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(255,255,255,0.2), transparent 70%)" }}
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {!stats
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-card border rounded-xl p-5">
                <Skeleton className="h-4 w-20 mb-3" />
                <Skeleton className="h-8 w-12" />
              </div>
            ))
          : cards.map((c) => (
              <div key={c.label} className="bg-card border rounded-xl p-5 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-muted-foreground">{c.label}</span>
                  <div
                    className={`h-9 w-9 rounded-lg flex items-center justify-center bg-linear-to-br ${c.accent} text-white`}
                  >
                    <c.icon className="h-4 w-4" />
                  </div>
                </div>
                <div className="text-2xl md:text-3xl font-bold">{c.value}</div>
              </div>
            ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mt-6">
        <div className="bg-card border rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <ShoppingCart className="h-5 w-5 text-primary" />
            <h3 className="font-semibold">Quick start</h3>
          </div>
          <p className="text-sm text-muted-foreground mb-4">Get your ERP running in minutes.</p>
          <ol className="space-y-2 text-sm">
            <li className="flex gap-2">
              <span className="text-primary font-semibold">1.</span> Add a few products in Inventory
            </li>
            <li className="flex gap-2">
              <span className="text-primary font-semibold">2.</span> Create your first customer in Sales
            </li>
            <li className="flex gap-2">
              <span className="text-primary font-semibold">3.</span> Issue an invoice and track payments
            </li>
            <li className="flex gap-2">
              <span className="text-primary font-semibold">4.</span> Onboard your team in Employees
            </li>
          </ol>
        </div>
        <div className="bg-card border rounded-xl p-6">
          <h3 className="font-semibold mb-2">Roles</h3>
          <p className="text-sm text-muted-foreground">
            <strong className="text-foreground">Admins</strong> can create, edit, and delete records across all modules.
            <strong className="text-foreground"> Staff</strong> have read-only access. The first user to register
            automatically becomes admin.
          </p>
        </div>
      </div>
    </div>
  );
}
