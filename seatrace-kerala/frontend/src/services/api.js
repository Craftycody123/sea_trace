const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

async function request(path, options = {}) {
  const token = localStorage.getItem("seatrace_token");
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers
  });

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof data === "object" && data?.detail
        ? typeof data.detail === "string"
          ? data.detail
          : JSON.stringify(data.detail)
        : `Request failed with ${response.status}`;
    throw new Error(message);
  }

  return data;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) =>
    request(path, { method: "POST", body: JSON.stringify(body) }),
  put: (path, body) =>
    request(path, { method: "PUT", body: JSON.stringify(body) }),
  patch: (path, body) =>
    request(path, { method: "PATCH", body: JSON.stringify(body) }),
  delete: (path) => request(path, { method: "DELETE" })
};

/*
 * All backend route assumptions are kept here.
 * If your FastAPI /docs shows a different path, change it here
 * instead of editing every page.
 */
export const endpoints = {
  auth: {
    login: "/api/auth/login",
    register: "/api/auth/register",
    me: "/api/auth/me"
  },
  batches: "/api/batches",
  processing: "/api/processing",
  storage: "/api/storage",
  inspections: "/api/inspections",
  shipments: "/api/shipments",
  qr: "/api/qr",
  compliance: "/api/compliance",
  provenance: "/api/provenance",
  audit: "/api/audit",
  auditDemo: {
    status: "/api/audit/demo/status",
    setup: "/api/audit/demo/setup",
    verify: "/api/audit/demo/verify",
    tamper: (sequence) => `/api/audit/demo/tamper/${sequence}`,
    delete: (sequence) => `/api/audit/demo/delete/${sequence}`,
    insert: (sequence) => `/api/audit/demo/insert/${sequence}`,
    changeUser: (sequence) => `/api/audit/demo/change-user/${sequence}`,
    restore: "/api/audit/demo/restore"
  },
  reports: "/api/reports"
};

export async function login(username, password) {
  // FastAPI OAuth2 commonly expects form data. Try JSON first only if
  // your backend accepts it; change this to URLSearchParams if /docs
  // shows application/x-www-form-urlencoded.
  const response = await fetch(`${API_URL}${endpoints.auth.login}`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      username,
      password
    })
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.detail || "Login failed");
  }
  return data;
}

export { API_URL };
