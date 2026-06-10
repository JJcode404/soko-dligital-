import {
  STORAGE_KEYS,
  clearAppStorage,
  normalizeApiBaseUrl,
  safeJsonParse
} from "./utils.js";

export const DEFAULT_API_BASE_URL = "http://localhost:8080/api";

export function getApiBaseUrl() {
  return (
    normalizeApiBaseUrl(localStorage.getItem(STORAGE_KEYS.apiBaseUrl)) ||
    DEFAULT_API_BASE_URL
  );
}

export function setApiBaseUrl(value) {
  const nextValue = normalizeApiBaseUrl(value);

  if (!nextValue) {
    throw new Error("Enter a valid API base URL.");
  }

  localStorage.setItem(STORAGE_KEYS.apiBaseUrl, nextValue);
  return nextValue;
}

function getAuthToken() {
  return localStorage.getItem(STORAGE_KEYS.token) || "";
}

// Centralized fetch wrapper so every module uses the same base URL and auth flow.
export async function apiRequest(path, options = {}) {
  const { method = "GET", body, auth = false } = options;
  const headers = {
    Accept: "application/json"
  };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (auth && getAuthToken()) {
    headers.Authorization = `Bearer ${getAuthToken()}`;
  }

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  const raw = await response.text();
  const data = safeJsonParse(raw, null);

  if (!response.ok) {
    if (response.status === 401) {
      clearAppStorage({ preserveApiBaseUrl: true });
      window.dispatchEvent(new CustomEvent("soko:auth-expired"));
    }

    const apiMessage = data?.message || data?.error;
    throw new Error(apiMessage || `Request failed with status ${response.status}.`);
  }

  return data;
}

export const api = {
  auth: {
    login(payload) {
      return apiRequest("/auth/login", {
        method: "POST",
        body: payload
      });
    },
    register(payload) {
      return apiRequest("/auth/register", {
        method: "POST",
        body: payload
      });
    },
    me() {
      return apiRequest("/auth/me", { auth: true });
    }
  },
  categories: {
    list() {
      return apiRequest("/categories");
    },
    create(payload) {
      return apiRequest("/categories", {
        method: "POST",
        auth: true,
        body: payload
      });
    }
  },
  products: {
    list(options = {}) {
      const {
        page = 0,
        size = 100,
        sortBy = "createdAt",
        sortDir = "desc",
        search = ""
      } = options;

      if (search) {
        return apiRequest(
          `/products/search?name=${encodeURIComponent(search)}&page=${page}&size=${size}`
        );
      }

      return apiRequest(
        `/products?page=${page}&size=${size}&sortBy=${sortBy}&sortDir=${sortDir}`
      );
    },
    getById(productId) {
      return apiRequest(`/products/${productId}`);
    },
    create(payload) {
      return apiRequest("/products", {
        method: "POST",
        auth: true,
        body: payload
      });
    }
  },
  cart: {
    get() {
      return apiRequest("/cart", { auth: true });
    },
    addItem(payload) {
      return apiRequest("/cart/items", {
        method: "POST",
        auth: true,
        body: payload
      });
    },
    updateItem(itemId, payload) {
      return apiRequest(`/cart/items/${itemId}`, {
        method: "PATCH",
        auth: true,
        body: payload
      });
    },
    removeItem(itemId) {
      return apiRequest(`/cart/items/${itemId}`, {
        method: "DELETE",
        auth: true
      });
    }
  },
  orders: {
    list() {
      return apiRequest("/orders", { auth: true });
    },
    checkout() {
      return apiRequest("/orders/checkout", {
        method: "POST",
        auth: true
      });
    }
  }
};
