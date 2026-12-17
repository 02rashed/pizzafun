import { authClient } from "./auth-client";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"
).replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message, status, body) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

// Retrieve a short-lived JWT from Better Auth (JWT plugin) for the current
// session. Tokens are fetched on demand and never persisted in storage.
export async function getAccessToken() {
  const { data, error } = await authClient.token();
  if (error || !data?.token) {
    throw new ApiError(error?.message || "Could not get an access token. Please log in again.", 401);
  }
  return data.token;
}

export async function apiFetch(path, { auth = true, body, headers, ...init } = {}) {
  const finalHeaders = { ...(headers || {}) };
  let payload = body;

  if (auth) {
    const token = await getAccessToken();
    finalHeaders.Authorization = `Bearer ${token}`;
  }

  if (body !== undefined && body !== null && !(body instanceof FormData)) {
    finalHeaders["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: finalHeaders,
    body: payload,
  });

  const parsed = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(
      parsed?.message || `Request failed (${response.status})`,
      response.status,
      parsed
    );
  }
  return parsed?.data ?? parsed;
}

export const api = {
  get: (path, opts) => apiFetch(path, { ...opts, method: "GET" }),
  post: (path, body, opts) => apiFetch(path, { ...opts, method: "POST", body }),
  patch: (path, body, opts) => apiFetch(path, { ...opts, method: "PATCH", body }),
  delete: (path, opts) => apiFetch(path, { ...opts, method: "DELETE" }),
  publicGet: (path, opts) => apiFetch(path, { ...opts, auth: false, method: "GET" }),
};

export async function uploadImage(file, kind = "profile") {
  const form = new FormData();
  form.append("image", file);
  const path =
    kind === "product" ? "/api/uploads/product-image" : "/api/uploads/profile-image";
  return apiFetch(path, {
    method: "POST",
    body: form,
    auth: kind === "product",
  });
}

export function formatMoney(value, currency = "usd") {
  const n = Number(value) || 0;
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: (currency || "usd").toUpperCase(),
    }).format(n);
  } catch {
    return `$${n.toFixed(2)}`;
  }
}

export function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString();
}
