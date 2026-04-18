import React, { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { CrudModule } from "@/components/CrudModule";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export function SalesPage() {
  const [tab, setTab] = useState("invoices");

  return (
    <AppShell>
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
            <CrudModule
              resource="/api/invoices"
              createPath="/api/invoices/simple"
              updatePath={(id) => `/api/invoices/${id}/simple`}
              title="Invoices"
              searchKeys={["invoiceNumber", "status"]}
              fields={[
                { key: "customerId", label: "Customer ID", type: "number", required: true },
                { key: "invoiceNumber", label: "Invoice #", placeholder: "(auto)" },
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
                    const v = String(r.status || "draft").toLowerCase();
                    const map = {
                      paid: "default",
                      sent: "secondary",
                      draft: "outline",
                      overdue: "destructive",
                    };
                    return (
                      <Badge variant={map[v] ?? "outline"} className="capitalize">
                        {v}
                      </Badge>
                    );
                  },
                },
                { key: "total", label: "Total", render: (r) => `$${Number(r.total).toFixed(2)}` },
              ]}
            />
          </TabsContent>

          <TabsContent value="customers">
            <CrudModule
              resource="/api/customers"
              title="Customers"
              searchKeys={["id", "name", "email", "company"]}
              fields={[
                { key: "name", label: "Name", required: true },
                { key: "email", label: "Email", type: "email" },
                { key: "phone", label: "Phone" },
                { key: "company", label: "Company" },
                { key: "address", label: "Address", type: "textarea" },
              ]}
              columns={[
                { key: "id", label: "ID", render: (r) => <span className="font-mono text-xs">{r.id}</span> },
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
