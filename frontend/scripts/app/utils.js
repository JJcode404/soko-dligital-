export const STORAGE_KEYS = Object.freeze({
  apiBaseUrl: "soko-safi.api-base-url",
  token: "soko-safi.jwt",
  user: "soko-safi.user",
  role: "soko-safi.role",
  cartItems: "soko-safi.cart-items"
});

export const ROUTE_FILES = Object.freeze({
  home: "index.html",
  login: "pages/login.html",
  register: "pages/register.html",
  customer: "pages/customer.html",
  vendor: "pages/vendor.html",
  product: "pages/product.html",
  cart: "pages/cart.html"
});

export function qs(selector, parent = document) {
  return parent.querySelector(selector);
}

export function qsa(selector, parent = document) {
  return Array.from(parent.querySelectorAll(selector));
}

export function getAppRoot() {
  return document.body.dataset.root || ".";
}

export function relativeRoute(name, root = getAppRoot()) {
  return `${root}/${ROUTE_FILES[name]}`;
}

export function buildRouteUrl(name, params = {}, root = getAppRoot()) {
  const url = new URL(relativeRoute(name, root), window.location.href);

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  return url.toString();
}

export function navigateTo(name, params = {}, root = getAppRoot()) {
  window.location.href = buildRouteUrl(name, params, root);
}

export function safeJsonParse(value, fallback = null) {
  if (!value) {
    return fallback;
  }

  try {
    return JSON.parse(value);
  } catch (error) {
    return fallback;
  }
}

export function readStoredJson(key, fallback = null) {
  return safeJsonParse(localStorage.getItem(key), fallback);
}

export function writeStoredJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function clearAppStorage(options = {}) {
  const { preserveApiBaseUrl = false } = options;

  Object.values(STORAGE_KEYS).forEach((key) => {
    if (preserveApiBaseUrl && key === STORAGE_KEYS.apiBaseUrl) {
      return;
    }

    localStorage.removeItem(key);
  });
}

export function normalizeApiBaseUrl(value) {
  return String(value || "").trim().replace(/\/$/, "");
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function decodeJwt(token) {
  try {
    const payload = token.split(".")[1];
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(
      Math.ceil(normalized.length / 4) * 4,
      "="
    );
    const decoded = JSON.parse(atob(padded));

    return {
      id: decoded.userId,
      userId: decoded.userId,
      username: decoded.username || decoded.sub,
      email: decoded.email,
      role: decoded.role
    };
  } catch (error) {
    return null;
  }
}

export function formatCurrency(value) {
  const amount = Number(value || 0);

  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    minimumFractionDigits: 2
  }).format(amount);
}

export function toNumber(value, fallback = 0) {
  const nextValue = Number(value);
  return Number.isFinite(nextValue) ? nextValue : fallback;
}

export function sumBy(items, projector) {
  return (items || []).reduce(
    (total, item) => total + toNumber(projector(item), 0),
    0
  );
}
