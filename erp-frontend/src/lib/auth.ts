import { useEffect, useState } from "react";
import { clearAuth, getAuth } from "@/lib/api";

export type AppRole = "admin" | "manager" | "staff";

type AuthUser = {
  email: string;
};

function mapRole(role: string): AppRole {
  const v = role?.toUpperCase?.() ?? "";
  if (v === "ADMIN") return "admin";
  if (v === "MANAGER") return "manager";
  return "staff";
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [role, setRole] = useState<AppRole | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const auth = getAuth();
    if (auth) {
      setUser({ email: auth.email });
      setRole(mapRole(auth.role));
    } else {
      setUser(null);
      setRole(null);
    }
    setLoading(false);
  }, []);

  return { user, role, loading, isAdmin: role === "admin" };
}

export async function signOut() {
  clearAuth();
  window.location.href = "/auth";
}
