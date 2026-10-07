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
        : `Request failed with status ${response.status}`;

    throw new Error(message);
  }

  return data;
}

/* =========================================================
   HTTP helpers
   ========================================================= */

export const api = {
  get: (path) => request(path),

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
     Batches / Catch
     ------------------------------------------------------- */

  batches: {
    base: "/api/batches",

    list: "/api/batches",

    get: (batchId) =>
      `/api/batches/${batchId}`,

    create: "/api/batches",

    update: (batchId) =>
      `/api/batches/${batchId}`,

    delete: (batchId) =>
      `/api/batches/${batchId}`,
  },

  /* -------------------------------------------------------
     Processing
     ------------------------------------------------------- */

  processing: {
    base: "/api/processing",

    list: "/api/processing",

    get: (processingId) =>
      `/api/processing/${processingId}`,

    create: "/api/processing",

    update: (processingId) =>
      `/api/processing/${processingId}`,

    delete: (processingId) =>
      `/api/processing/${processingId}`,
  },

  /* -------------------------------------------------------
     Storage
     ------------------------------------------------------- */

  storage: {
    base: "/api/storage",

    list: "/api/storage",

    get: (storageId) =>
      `/api/storage/${storageId}`,

    create: "/api/storage",

    update: (storageId) =>
      `/api/storage/${storageId}`,

    delete: (storageId) =>
      `/api/storage/${storageId}`,
  },

  /* -------------------------------------------------------
     Inspections
     ------------------------------------------------------- */

  inspections: {
    base: "/api/inspections",

    list: "/api/inspections",

    get: (inspectionId) =>
      `/api/inspections/${inspectionId}`,

    create: "/api/inspections",

    update: (inspectionId) =>
      `/api/inspections/${inspectionId}`,

    delete: (inspectionId) =>
      `/api/inspections/${inspectionId}`,
  },

  /* -------------------------------------------------------
     Shipments
     ------------------------------------------------------- */

  shipments: {
    base: "/api/shipments",

    list: "/api/shipments",

    get: (shipmentId) =>
      `/api/shipments/${shipmentId}`,

    create: "/api/shipments",

    update: (shipmentId) =>
      `/api/shipments/${shipmentId}`,

    delete: (shipmentId) =>
      `/api/shipments/${shipmentId}`,

    linkBatch: (shipmentId, batchId) =>
      `/api/shipments/${shipmentId}/batches/${batchId}`,
  },

  /* -------------------------------------------------------
     QR / Seafood Passport
     ------------------------------------------------------- */

  qr: {
    base: "/api/qr",

    generate: (batchId) =>
      `/api/qr/${batchId}`,

    verify: (token) =>
      `/api/qr/verify/${token}`,
  },

  /* -------------------------------------------------------
     Compliance Readiness AI
     ------------------------------------------------------- */

  compliance: {
    base: "/api/compliance",

    check: (batchId) =>
      `/api/compliance/${batchId}`,

    aiAnalysis: (batchId) =>
      `/api/compliance/${batchId}/ai-analysis`,
  },

  /* -------------------------------------------------------
     Provenance
     ------------------------------------------------------- */

  provenance: {
    base: "/api/provenance",

    get: (batchId) =>
      `/api/provenance/${batchId}`,

    query: "/api/provenance/query",
  },

  /* -------------------------------------------------------
     Audit Trail
     ------------------------------------------------------- */

  audit: {
    base: "/api/audit",

    list: "/api/audit",

    get: (auditId) =>
      `/api/audit/${auditId}`,

    verify: "/api/audit/verify",

    /* Demo / security verification endpoints */
    demo: {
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
  },

  /* -------------------------------------------------------
     Reports
     ------------------------------------------------------- */

  reports: {
    base: "/api/reports",

    get: (batchId) =>
      `/api/reports/${batchId}`,
  },
};

/* =========================================================
   Authentication
   ========================================================= */

/**
 * Login using FastAPI OAuth2 password flow.
 *
 * FastAPI expects:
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
   * Store the JWT automatically so all subsequent
   * api.get/api.post/etc. requests are authenticated.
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
  localStorage.removeItem("seatrace_token");
}

/* =========================================================
   Get stored authentication token
   ========================================================= */

export function getToken() {
  return localStorage.getItem("seatrace_token");
}

/* =========================================================
   Check whether the user is logged in
   ========================================================= */

export function isAuthenticated() {
  return Boolean(
    localStorage.getItem("seatrace_token")
  );
}

/* =========================================================
   Export API URL
   ========================================================= */

export { API_URL };