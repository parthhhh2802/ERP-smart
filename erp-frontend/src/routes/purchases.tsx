import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { CrudModule } from "@/components/CrudModule";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

interface Supplier {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  address: string | null;
}

interface PO {
  id: number;
  poNumber: string;
  status: string;
  total: number;
  orderDate: string;
  expectedDate: string | null;
  notes: string | null;
}

export const Route = createFileRoute("/purchases")({
  head: () => ({
    meta: [
      { title: "Purchases — SmartBizz ERP" },
      { name: "description", content: "Manage suppliers and purchase orders." },
    ],
  }),
  component: () => (
    <AppShell>
      <PurchasesPage />
    </AppShell>
  ),
});

function PurchasesPage() {
  const [tab, setTab] = useState("orders");
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold">Purchases</h1>
        <p className="text-sm text-muted-foreground mt-1">Suppliers and purchase orders.</p>
      </div>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="orders">Purchase Orders</TabsTrigger>
          <TabsTrigger value="suppliers">Suppliers</TabsTrigger>
        </TabsList>
        <TabsContent value="orders">
          <CrudModule<PO>
            resource="/api/purchase-orders"
            title="Purchase Orders"
            searchKeys={["poNumber", "status"]}
            fields={[
              { key: "poNumber", label: "PO #", required: true, placeholder: "PO-0001" },
              { key: "status", label: "Status", placeholder: "draft / sent / received" },
              { key: "total", label: "Total", type: "number", step: "0.01" },
              { key: "orderDate", label: "Order date", type: "date" },
              { key: "expectedDate", label: "Expected", type: "date" },
              { key: "notes", label: "Notes", type: "textarea" },
            ]}
            columns={[
              { key: "poNumber", label: "PO #", render: (r) => <span className="font-mono text-xs font-semibold">{r.poNumber}</span> },
              { key: "orderDate", label: "Ordered" },
              { key: "expectedDate", label: "Expected" },
              {
                key: "status",
                label: "Status",
                render: (r) => <Badge variant="secondary" className="capitalize">{r.status || "draft"}</Badge>,
              },
              { key: "total", label: "Total", render: (r) => `$${Number(r.total).toFixed(2)}` },
            ]}
          />
        </TabsContent>
        <TabsContent value="suppliers">
          <CrudModule<Supplier>
            resource="/api/suppliers"
            title="Suppliers"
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
