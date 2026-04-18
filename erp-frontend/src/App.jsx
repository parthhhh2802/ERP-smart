import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";

import { AuthPage } from "@/pages/AuthPage.jsx";
import { DashboardPage } from "@/pages/DashboardPage.jsx";
import { EmployeesPage } from "@/pages/EmployeesPage.jsx";
import { InventoryPage } from "@/pages/InventoryPage.jsx";
import { PurchasesPage } from "@/pages/PurchasesPage.jsx";
import { SalesPage } from "@/pages/SalesPage.jsx";
import { NotFoundPage } from "@/pages/NotFoundPage.jsx";

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/employees" element={<EmployeesPage />} />
        <Route path="/inventory" element={<InventoryPage />} />
        <Route path="/purchases" element={<PurchasesPage />} />
        <Route path="/sales" element={<SalesPage />} />

        <Route path="/home" element={<Navigate to="/" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <Toaster richColors position="top-right" />
    </BrowserRouter>
  );
}
