const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";


/* =========================================================
   Generic API request helper
   ========================================================= */

async function request(path, options = {}) {
  const token = localStorage.getItem("seatrace_token");

  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const contentType =
    response.headers.get("content-type") || "";

  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof data === "object" && data?.detail
        ? typeof data.detail === "string"
          ? data.detail
          : JSON.stringify(data.detail)
        : `Request failed with status ${response.status}`;

    throw new Error(message);
  }

  return data;
}


/* =========================================================
   HTTP helpers
   ========================================================= */

export const api = {
  get: (path) =>
    request(path),

  post: (path, body = {}) =>
    request(path, {
      method: "POST",
      body: JSON.stringify(body),
    }),

  put: (path, body = {}) =>
    request(path, {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  patch: (path, body = {}) =>
    request(path, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),

  delete: (path) =>
    request(path, {
      method: "DELETE",
    }),
};


/* =========================================================
   API endpoints
   ========================================================= */

export const endpoints = {

  /* -------------------------------------------------------
     Authentication
     ------------------------------------------------------- */

  auth: {
    login: "/api/auth/login",
    register: "/api/auth/register",
    me: "/api/auth/me",
  },


  /* -------------------------------------------------------
     Batches
     
     IMPORTANT:
     Keep this as a STRING because existing pages use:
     
       api.get(endpoints.batches)
     ------------------------------------------------------- */

  batches: "/api/batches",


  /* -------------------------------------------------------
     Processing
     ------------------------------------------------------- */

  processing: "/api/processing",


  /* -------------------------------------------------------
     Storage
     ------------------------------------------------------- */

  storage: "/api/storage",


  /* -------------------------------------------------------
     Inspections
     ------------------------------------------------------- */

  inspections: "/api/inspections",


  /* -------------------------------------------------------
     Shipments
     ------------------------------------------------------- */

  shipments: "/api/shipments",


  /* -------------------------------------------------------
     QR Passport
     ------------------------------------------------------- */

  qr: "/api/qr",


  /* -------------------------------------------------------
     Compliance Readiness AI
     
     This one is intentionally an object because the
     Compliance page needs a batch-specific URL.
     ------------------------------------------------------- */

  compliance: {
    check: (batchId) =>
      `/api/compliance/${batchId}`,

    aiAnalysis: (batchId) =>
      `/api/compliance/${batchId}/ai-analysis`,
  },


  /* -------------------------------------------------------
     Provenance
     ------------------------------------------------------- */

  provenance: "/api/provenance",


  /* -------------------------------------------------------
     Audit
     ------------------------------------------------------- */

  audit: "/api/audit",


  /* -------------------------------------------------------
     Audit Security Demo
     ------------------------------------------------------- */

  auditDemo: {
    status: "/api/audit/demo/status",

    setup: "/api/audit/demo/setup",

    verify: "/api/audit/demo/verify",

    tamper: (sequence) =>
      `/api/audit/demo/tamper/${sequence}`,

    delete: (sequence) =>
      `/api/audit/demo/delete/${sequence}`,

    insert: (sequence) =>
      `/api/audit/demo/insert/${sequence}`,

    changeUser: (sequence) =>
      `/api/audit/demo/change-user/${sequence}`,

    restore: "/api/audit/demo/restore",
  },


  /* -------------------------------------------------------
     Reports
     ------------------------------------------------------- */

  reports: "/api/reports",
};


/* =========================================================
   Authentication
   ========================================================= */

/**
 * Login using FastAPI OAuth2 password flow.
 *
 * FastAPI expects:
 *
 * Content-Type:
 * application/x-www-form-urlencoded
 *
 * username=<username>
 * password=<password>
 */

export async function login(username, password) {

  const response = await fetch(
    `${API_URL}${endpoints.auth.login}`,
    {
      method: "POST",

      headers: {
        "Content-Type":
          "application/x-www-form-urlencoded",
      },

      body: new URLSearchParams({
        username,
        password,
      }),
    }
  );


  const contentType =
    response.headers.get("content-type") || "";

  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();


  if (!response.ok) {

    const message =
      typeof data === "object" && data?.detail
        ? typeof data.detail === "string"
          ? data.detail
          : JSON.stringify(data.detail)
        : "Login failed";

    throw new Error(message);
  }


  /*
   * Save JWT automatically.
   */

  if (data?.access_token) {

    localStorage.setItem(
      "seatrace_token",
      data.access_token
    );
  }


  return data;
}


/* =========================================================
   Logout
   ========================================================= */

export function logout() {

  localStorage.removeItem(
    "seatrace_token"
  );
}


/* =========================================================
   Get authentication token
   ========================================================= */

export function getToken() {

  return localStorage.getItem(
    "seatrace_token"
  );
}


/* =========================================================
   Authentication state
   ========================================================= */

export function isAuthenticated() {

  return Boolean(
    localStorage.getItem(
      "seatrace_token"
    )
  );
}


/* =========================================================
   Export API URL
   ========================================================= */

export { API_URL };