const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

async function request(endpoint, options = {}) {
  const isFormData = options.body instanceof FormData;

  const response = await fetch(API_URL + endpoint, {
    ...options,
    credentials: "include",
    headers: isFormData ? {} : { "Content-Type": "application/json" },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || "Something went wrong.");
    error.errors = data.errors || {};
    error.status = response.status;
    throw error;
  }

  return data;
}

export function assetUrl(path) {
  return path ? API_URL + path : "";
}

export function formatDate(value) {
  if (!value) return "";

  return new Date(String(value).slice(0, 10) + "T00:00:00").toLocaleDateString(
    undefined,
    {
      month: "short",
      day: "numeric",
      year: "numeric",
    },
  );
}

function post(endpoint, body) {
  return request(endpoint, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export const api = {
  register: (user) => post("/api/auth/register", user),
  login: (email, password) => post("/api/auth/login", { email, password }),
  logout: () => request("/api/auth/logout", { method: "POST" }),
  getCurrentUser: () => request("/api/auth/me"),

  updateProfile: (full_name) =>
    request("/api/auth/profile", {
      method: "PATCH",
      body: JSON.stringify({ full_name }),
    }),

  changePassword: (current_password, new_password) =>
    request("/api/auth/password", {
      method: "PATCH",
      body: JSON.stringify({ current_password, new_password }),
    }),

  getItems(filters = {}) {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key === "search" ? "q" : key, value);
    });

    return request("/api/items?" + params);
  },
  getMyItems: () => request("/api/items/mine"),
  getItem: (id) => request("/api/items/" + id),
  addItem: (formData) =>
    request("/api/items", { method: "POST", body: formData }),
  updateItem: (id, data) =>
    request("/api/items/" + id, {
      method: "PUT",
      body: data instanceof FormData ? data : JSON.stringify(data),
    }),
  updateItemStatus: (id, status) =>
    request("/api/items/" + id + "/status", {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  deleteItem: (id) => request("/api/items/" + id, { method: "DELETE" }),

  submitClaim: (itemId, details) =>
    post("/api/claims", { item_id: itemId, identifying_details: details }),
  getMyClaims: () => request("/api/claims/mine"),
  getClaims: (status) => request("/api/claims?status=" + status),
  reviewClaim: (id, status, adminNote) =>
    request("/api/claims/" + id, {
      method: "PATCH",
      body: JSON.stringify({ status, admin_note: adminNote }),
    }),
  cancelClaim: (id) => request("/api/claims/" + id, { method: "DELETE" }),

  getCategories: () => request("/api/categories"),
  addCategory: (category) => post("/api/categories", category),
  deleteCategory: (id) =>
    request("/api/categories/" + id, { method: "DELETE" }),
  getLocations: () => request("/api/locations"),
  addLocation: (location) => post("/api/locations", location),
  deleteLocation: (id) => request("/api/locations/" + id, { method: "DELETE" }),
  getNotifications: () => request("/api/notifications"),

  markNotificationRead: (id) =>
    request("/api/notifications/" + id + "/read", {
      method: "PATCH",
    }),
};
