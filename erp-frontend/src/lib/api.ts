export type BackendRole = "ADMIN" | "MANAGER" | "STAFF";

export interface AuthState {
  token: string;
  email: string;
  role: BackendRole;
}

const STORAGE_KEY = "smartbizz.auth";

export function getAuth(): AuthState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthState;
    if (!parsed?.token || !parsed?.email || !parsed?.role) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function setAuth(auth: AuthState) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
}

export function clearAuth() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}

function getApiBaseUrl() {
  // Prefer relative URLs (same-origin) unless explicitly configured.
  const base = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_BASE_URL;
  // Backend default port is 8091 (see erp-backend/src/main/resources/application.yml).
  const effective = base && base.trim().length > 0 ? base : "http://localhost:8091";
  return effective.replace(/\/$/, "");
}

export class ApiError extends Error {
  status: number;
  body: unknown;

  constructor(message: string, status: number, body: unknown) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const baseUrl = getApiBaseUrl();
  const url = path.startsWith("http://") || path.startsWith("https://") ? path : `${baseUrl}${path}`;

  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");

  const hasBody = init.body !== undefined && init.body !== null;
  const isFormData = typeof FormData !== "undefined" && init.body instanceof FormData;

  if (hasBody && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const auth = getAuth();
  if (auth?.token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${auth.token}`);
  }

  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      headers,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Network error";
    throw new ApiError(msg || "Network error", 0, null);
  }

  const contentType = res.headers.get("content-type") ?? "";
  const isJson = contentType.includes("application/json");
  const body = isJson ? await res.json().catch(() => null) : await res.text().catch(() => null);

  if (!res.ok) {
    const messageFromBody =
      typeof body === "string" && body ? body : (body as { message?: string } | null)?.message;
    const message = messageFromBody || res.statusText || `HTTP ${res.status}`;

    if (res.status === 401) {
      // Token missing/expired/invalid.
      clearAuth();
      if (typeof window !== "undefined" && window.location?.pathname !== "/auth") {
        window.location.href = "/auth";
      }
    }

    throw new ApiError(message || "Request failed", res.status, body);
  }

  return body as T;
}

export async function login(email: string, password: string) {
  const data = await apiFetch<AuthState>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  setAuth(data);
  return data;
}

export async function register(email: string, password: string, role?: BackendRole | null) {
  const payload: Record<string, unknown> = { email, password };
  if (role) payload.role = role;

  const data = await apiFetch<AuthState>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  setAuth(data);
  return data;
}
