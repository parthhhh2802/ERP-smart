import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { CrudModule } from "@/components/CrudModule";

interface Employee {
  id: number;
  fullName: string;
  email: string | null;
  phone: string | null;
  position: string | null;
  department: string | null;
  salary: number;
  hireDate: string | null;
}

export const Route = createFileRoute("/employees")({
  head: () => ({
    meta: [
      { title: "Employees — SmartBizz ERP" },
      { name: "description", content: "Manage your team — positions, departments and contact info." },
    ],
  }),
  component: () => (
    <AppShell>
      <CrudModule<Employee>
        resource="/api/employees"
        title="Employees"
        description="Your team and HR records."
        searchKeys={["fullName", "email", "department", "position"]}
        fields={[
          { key: "fullName", label: "Full name", required: true },
          { key: "email", label: "Email", type: "email" },
          { key: "phone", label: "Phone" },
          { key: "position", label: "Position", placeholder: "e.g. Sales Manager" },
          { key: "department", label: "Department", placeholder: "e.g. Sales" },
          { key: "salary", label: "Salary", type: "number", step: "0.01" },
          { key: "hireDate", label: "Hire date", type: "date" },
        ]}
        columns={[
          { key: "fullName", label: "Name", render: (r) => <span className="font-medium">{r.fullName}</span> },
          { key: "position", label: "Position" },
          { key: "department", label: "Department" },
          { key: "email", label: "Email" },
          { key: "salary", label: "Salary", render: (r) => `$${Number(r.salary).toFixed(2)}` },
        ]}
        mapFromApi={(row) => {
          const r = row as Record<string, unknown>;
          const firstName = String(r.firstName ?? "").trim();
          const lastName = String(r.lastName ?? "").trim();
          const fullName = `${firstName} ${lastName}`.trim();
          return {
            id: Number(r.id),
            fullName,
            email: (r.email as string | null) ?? null,
            phone: (r.phone as string | null) ?? null,
            position: (r.position as string | null) ?? null,
            department: (r.department as string | null) ?? null,
            salary: Number(r.salary ?? 0),
            hireDate: (r.hireDate as string | null) ?? null,
          };
        }}
        mapToApi={(payload) => {
          const fullNameRaw = String(payload.fullName ?? "").trim();
          const parts = fullNameRaw.split(/\s+/).filter(Boolean);
          const firstName = parts.shift() ?? "";
          const lastName = parts.join(" ");

          return {
            firstName,
            lastName,
            email: payload.email,
            phone: payload.phone,
            position: payload.position,
            department: payload.department,
            salary: payload.salary,
            hireDate: payload.hireDate,
          };
        }}
      />
    </AppShell>
  ),
});
