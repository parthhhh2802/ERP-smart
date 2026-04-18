import React, { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { CrudModule } from "@/components/CrudModule";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export function PurchasesPage() {
  const [tab, setTab] = useState("orders");

  return (
    <AppShell>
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
            <CrudModule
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
                  render: (r) => (
                    <Badge variant="secondary" className="capitalize">
                      {r.status || "draft"}
                    </Badge>
                  ),
                },
                { key: "total", label: "Total", render: (r) => `$${Number(r.total).toFixed(2)}` },
              ]}
            />
          </TabsContent>

          <TabsContent value="suppliers">
            <CrudModule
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
    </AppShell>
  );
}
