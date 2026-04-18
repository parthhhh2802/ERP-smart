import React from "react";
import { AppShell } from "@/components/AppShell";
import { CrudModule } from "@/components/CrudModule";

export function EmployeesPage() {
  return (
    <AppShell>
      <CrudModule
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
          const r = row ?? {};
          const firstName = String(r.firstName ?? "").trim();
          const lastName = String(r.lastName ?? "").trim();
          const fullName = `${firstName} ${lastName}`.trim();
          return {
            id: Number(r.id),
            fullName,
            email: r.email ?? null,
            phone: r.phone ?? null,
            position: r.position ?? null,
            department: r.department ?? null,
            salary: Number(r.salary ?? 0),
            hireDate: r.hireDate ?? null,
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
  );
}
