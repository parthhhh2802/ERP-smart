import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { CrudModule } from "@/components/CrudModule";
import { Badge } from "@/components/ui/badge";

interface Product {
  id: number;
  sku: string;
  name: string;
  description: string | null;
  category: string | null;
  price: number;
  cost: number;
  quantity: number;
  minStock: number;
}

export const Route = createFileRoute("/inventory")({
  head: () => ({
    meta: [
      { title: "Inventory — SmartBizz ERP" },
      { name: "description", content: "Manage products, SKUs, stock levels and reorder thresholds." },
    ],
  }),
  component: () => (
    <AppShell>
      <CrudModule<Product>
        resource="/api/products"
        title="Products"
        description="Manage your product catalog and stock levels."
        searchKeys={["sku", "name", "category"]}
        fields={[
          { key: "sku", label: "SKU", required: true, placeholder: "SKU-001" },
          { key: "name", label: "Name", required: true, placeholder: "Product name" },
          { key: "category", label: "Category", placeholder: "e.g. Electronics" },
          { key: "price", label: "Price", type: "number", step: "0.01", placeholder: "0.00" },
          { key: "cost", label: "Cost", type: "number", step: "0.01", placeholder: "0.00" },
          { key: "quantity", label: "Stock qty", type: "number", placeholder: "0" },
          { key: "minStock", label: "Reorder level", type: "number", placeholder: "0" },
          { key: "description", label: "Description", type: "textarea" },
        ]}
        columns={[
          { key: "sku", label: "SKU", render: (r) => <span className="font-mono text-xs">{r.sku}</span> },
          { key: "name", label: "Name", render: (r) => <span className="font-medium">{r.name}</span> },
          { key: "category", label: "Category" },
          { key: "price", label: "Price", render: (r) => `$${Number(r.price).toFixed(2)}` },
          {
            key: "quantity",
            label: "Stock",
            render: (r) => {
              const low = r.quantity <= r.minStock;
              return (
                <Badge variant={low ? "destructive" : "secondary"}>
                  {r.quantity}
                  {low && " • low"}
                </Badge>
              );
            },
          },
        ]}
      />
    </AppShell>
  ),
});
