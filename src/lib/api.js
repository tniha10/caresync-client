import { authClient } from "./auth-client";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

async function request(path, options = {}, withToken = true) {
  if (process.env.NODE_ENV === "production" && !process.env.NEXT_PUBLIC_API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL must be set in production.");
  }

  const headers = { ...(options.headers || {}) };
  if (options.body && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (withToken) {
    const { data } = await authClient.token();
    if (!data?.token) {
      throw new Error("Please sign in again.");
    }
    headers.Authorization = `Bearer ${data.token}`;
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch {
    throw new Error("Cannot reach the CareSync API. Check your connection and try again.");
  }

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(result.message || `Request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }

  return result;
}

export function publicRequest(path, options = {}) {
  return request(path, options, false);
}

export function apiRequest(path, options = {}) {
  return request(path, options, true);
}

// Sends a Bearer token only when a valid session token is available.
// Guests can use public endpoints without authentication errors.
export async function optionalRequest(path, options = {}) {
  try {
    const { data } = await authClient.token();
    if (data?.token) {
      return request(path, options, true);
    }
  } catch {
    // No active session: proceed as a guest.
  }
  return request(path, options, false);
}

export function isStoredDocumentUrl(value) {
  return typeof value === "string" && /^\/api\/uploads\/documents\/[a-f0-9]{32}\.(?:pdf|png|jpg|webp)$/i.test(value);
}

export function resolveDocumentUrl(value) {
  if (!value || typeof value !== "string") return "";
  if (isStoredDocumentUrl(value)) return `${API_URL}${value}`;
  return value;
}

// Fetches a protected document with auth and returns a blob object URL.
export async function openProtectedDocument(path) {
  const { data } = await authClient.token();
  if (!data?.token) {
    throw new Error("Please sign in again.");
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: { Authorization: `Bearer ${data.token}` },
    });
  } catch {
    throw new Error("Cannot reach the CareSync API. Check your connection and try again.");
  }

  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.message || `Unable to open document (${response.status}).`);
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  window.open(objectUrl, "_blank", "noopener,noreferrer");
  // Revoke later to allow the new tab to read it.
  setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
}
