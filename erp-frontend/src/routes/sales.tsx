import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { CrudModule } from "@/components/CrudModule";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

interface Customer {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  address: string | null;
}

interface Invoice {
  id: number;
  invoiceNumber: string;
  status: string;
  total: number;
  issueDate: string;
  dueDate: string | null;
  notes: string | null;
}

export const Route = createFileRoute("/sales")({
  head: () => ({
    meta: [
      { title: "Sales — SmartBizz ERP" },
      { name: "description", content: "Manage customers and sales invoices." },
    ],
  }),
  component: () => (
    <AppShell>
      <SalesPage />
    </AppShell>
  ),
});

function SalesPage() {
  const [tab, setTab] = useState("invoices");
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold">Sales</h1>
        <p className="text-sm text-muted-foreground mt-1">Customers and invoices.</p>
      </div>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
          <TabsTrigger value="customers">Customers</TabsTrigger>
        </TabsList>
        <TabsContent value="invoices">
          <CrudModule<Invoice>
            resource="/api/invoices"
            createPath="/api/invoices/simple"
            updatePath={(id) => `/api/invoices/${id}/simple`}
            title="Invoices"
            searchKeys={["invoiceNumber", "status"]}
            fields={[
              { key: "invoiceNumber", label: "Invoice #", required: true, placeholder: "INV-0001" },
              { key: "status", label: "Status", placeholder: "draft / sent / paid" },
              { key: "total", label: "Total", type: "number", step: "0.01" },
              { key: "issueDate", label: "Issue date", type: "date" },
              { key: "dueDate", label: "Due date", type: "date" },
              { key: "notes", label: "Notes", type: "textarea" },
            ]}
            columns={[
              { key: "invoiceNumber", label: "Invoice #", render: (r) => <span className="font-mono text-xs font-semibold">{r.invoiceNumber}</span> },
              { key: "issueDate", label: "Issued" },
              { key: "dueDate", label: "Due" },
              {
                key: "status",
                label: "Status",
                render: (r) => {
                  const v = (r.status || "draft").toLowerCase();
                  const map: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
                    paid: "default",
                    sent: "secondary",
                    draft: "outline",
                    overdue: "destructive",
                  };
                  return <Badge variant={map[v] ?? "outline"} className="capitalize">{v}</Badge>;
                },
              },
              { key: "total", label: "Total", render: (r) => `$${Number(r.total).toFixed(2)}` },
            ]}
          />
        </TabsContent>
        <TabsContent value="customers">
          <CrudModule<Customer>
            resource="/api/customers"
            title="Customers"
            searchKeys={["name", "email", "company"]}
            fields={[
              { key: "name", label: "Name", required: true },
              { key: "email", label: "Email", type: "email" },
              { key: "phone", label: "Phone" },
              { key: "company", label: "Company" },
              { key: "address", label: "Address", type: "textarea" },
            ]}
            columns={[
              { key: "name", label: "Name", render: (r) => <span className="font-medium">{r.name}</span> },
              { key: "company", label: "Company" },
              { key: "email", label: "Email" },
              { key: "phone", label: "Phone" },
            ]}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
