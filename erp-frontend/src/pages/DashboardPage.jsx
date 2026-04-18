import React, { useEffect, useState } from "react";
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
import { Card } from "@/components/ui/card";

export function DashboardPage() {
  return (
    <AppShell>
      <Dashboard />
    </AppShell>
  );
}

function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    async function fetchStats() {
      const data = await apiFetch("/api/dashboard");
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
    <div>
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">At-a-glance overview of your business.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats
          ? cards.map((c) => (
              <Card key={c.label} className="p-4">
                <div className="flex items-center gap-3">
                  <div
                    className="h-10 w-10 rounded-lg flex items-center justify-center text-primary-foreground"
                    style={{ background: "var(--gradient-primary)" }}
                  >
                    {(() => {
                      const Icon = c.icon;
                      return <Icon className="h-5 w-5" />;
                    })()}
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">{c.label}</div>
                    <div className="text-2xl font-bold">{c.value}</div>
                  </div>
                </div>
              </Card>
            ))
          : Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="p-4">
                <Skeleton className="h-10 w-10 rounded-lg" />
                <Skeleton className="h-4 w-24 mt-3" />
                <Skeleton className="h-7 w-16 mt-2" />
              </Card>
            ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
        <Card className="p-5">
          <div className="flex items-center gap-2 font-semibold">
            <TrendingUp className="h-4 w-4" /> Revenue
          </div>
          <div className="mt-3 text-3xl font-bold">
            {stats ? `$${Number(stats.invoiceTotal).toFixed(2)}` : <Skeleton className="h-8 w-32" />}
          </div>
          <div className="text-xs text-muted-foreground mt-1">Total sales revenue.</div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2 font-semibold">
            <ShoppingCart className="h-4 w-4" /> Invoices
          </div>
          <div className="mt-3 text-3xl font-bold">
            {stats ? stats.customers : <Skeleton className="h-8 w-20" />}
          </div>
          <div className="text-xs text-muted-foreground mt-1">Customers tracked.</div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="h-4 w-4" /> Low stock
          </div>
          <div className="mt-3 text-3xl font-bold">
            {stats ? stats.lowStock : <Skeleton className="h-8 w-20" />}
          </div>
          <div className="text-xs text-muted-foreground mt-1">Items below reorder level.</div>
        </Card>
      </div>
    </div>
  );
}
