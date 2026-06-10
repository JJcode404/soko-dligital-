import { api } from "./api.js";
import {
  STORAGE_KEYS,
  clearAppStorage,
  decodeJwt,
  navigateTo,
  readStoredJson
} from "./utils.js";

export function getToken() {
  return localStorage.getItem(STORAGE_KEYS.token) || "";
}

export function getCurrentUser() {
  const storedUser = readStoredJson(STORAGE_KEYS.user, null);

  if (storedUser) {
    return storedUser;
  }

  if (!getToken()) {
    return null;
  }

  return decodeJwt(getToken());
}

export function getCurrentRole() {
  return localStorage.getItem(STORAGE_KEYS.role) || getCurrentUser()?.role || "";
}

export function getSession() {
  const token = getToken();
  const user = getCurrentUser();
  const role = getCurrentRole();

  return { token, user, role };
}

export function hydrateSession() {
  const { token, user } = getSession();

  if (token && user) {
    persistSession({ token, user });
  }

  return getSession();
}

export function persistSession(session) {
  const token = session?.token || getToken();
  const user = session?.user || decodeJwt(token);

  if (!token || !user?.role) {
    return null;
  }

  localStorage.setItem(STORAGE_KEYS.token, token);
  localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
  localStorage.setItem(STORAGE_KEYS.role, user.role);

  return user;
}

export function clearSession(options = {}) {
  const { preserveApiBaseUrl = true } = options;
  clearAppStorage({ preserveApiBaseUrl });
}

export function isAuthenticated() {
  const { token, role } = getSession();
  return Boolean(token && role);
}

export function isCustomer() {
  return getCurrentRole() === "CUSTOMER";
}

export function isVendor() {
  return getCurrentRole() === "VENDOR";
}

export async function login(credentials) {
  const response = await api.auth.login(credentials);
  const user = persistSession(response);
  return user;
}

export function register(payload) {
  return api.auth.register(payload);
}

export async function fetchCurrentUser() {
  const user = await api.auth.me();
  persistSession({ token: getToken(), user });
  return user;
}

export function getRoleHome(role = getCurrentRole()) {
  if (role === "CUSTOMER") {
    return "customer";
  }

  if (role === "VENDOR") {
    return "vendor";
  }

  return "login";
}

export function redirectAfterLogin() {
  navigateTo(getRoleHome());
}

export function redirectToLogin(reason = "auth") {
  navigateTo("login", { reason });
}

export function requireGuest() {
  const session = hydrateSession();

  if (session.token && session.role) {
    redirectAfterLogin();
    return false;
  }

  return true;
}

// Static pages are guarded during bootstrap so protected routes never render role data for the wrong user.
export async function requireRole(requiredRole) {
  const session = hydrateSession();

  if (!session.token || !session.role) {
    redirectToLogin("auth");
    return null;
  }

  if (session.role !== requiredRole) {
    redirectToLogin("unauthorized");
    return null;
  }

  try {
    const user = await fetchCurrentUser();

    if (user.role !== requiredRole) {
      clearSession();
      redirectToLogin("unauthorized");
      return null;
    }

    return user;
  } catch (error) {
    clearSession();
    redirectToLogin("expired");
    return null;
  }
}

export function logout() {
  clearAppStorage();
  navigateTo("login", { reason: "logout" });
}
