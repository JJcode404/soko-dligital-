import { DEFAULT_API_BASE_URL, getApiBaseUrl, setApiBaseUrl } from "./api.js";
import { getSession, hydrateSession, isAuthenticated, logout } from "./auth.js";
import { getAppRoot, qs, qsa } from "./utils.js";

const componentCache = new Map();

const fallbackComponents = {
  navbar: `
    <nav class="site-nav reveal" aria-label="Primary">
      <a class="nav-brand" href="{{ROOT}}/index.html">
        <span class="brand-badge">SS</span>
        <span class="brand-copy">
          <strong>Soko Safi</strong>
          <small>Marketplace architecture</small>
        </span>
      </a>
      <div class="nav-links">
        <a class="nav-link" data-route="home" href="{{ROOT}}/index.html">Marketplace</a>
        <a class="nav-link" data-route="cart" href="{{ROOT}}/pages/cart.html">Cart</a>
        <a class="nav-link" data-route="login" data-visibility="guest" href="{{ROOT}}/pages/login.html">Login</a>
        <a class="nav-link" data-route="register" data-visibility="guest" href="{{ROOT}}/pages/register.html">Register</a>
        <a class="nav-link" data-route="customer" data-visibility="customer" href="{{ROOT}}/pages/customer.html">Customer Hub</a>
        <a class="nav-link" data-route="vendor" data-visibility="vendor" href="{{ROOT}}/pages/vendor.html">Vendor Studio</a>
      </div>
      <div class="nav-actions">
        <span class="nav-pill" data-session-pill>Browsing as guest</span>
        <button class="button ghost small hidden" data-action="logout" data-visibility="authenticated" type="button">Logout</button>
      </div>
    </nav>
  `,
  footer: `
    <footer class="site-footer reveal">
      <div class="footer-grid">
        <div>
          <p class="eyebrow">Shared Frontend Shell</p>
          <h2>Reusable components, modular scripts, and guarded routes.</h2>
          <p class="footer-note">Static pages share the same navbar, footer, and API client.</p>
        </div>
        <div class="footer-links">
          <a href="{{ROOT}}/index.html">Marketplace</a>
          <a href="{{ROOT}}/pages/login.html">Login</a>
          <a href="{{ROOT}}/pages/register.html">Register</a>
        </div>
      </div>
    </footer>
  `
};

async function loadComponentTemplate(name) {
  if (componentCache.has(name)) {
    return componentCache.get(name);
  }

  const root = getAppRoot();

  try {
    const response = await fetch(`${root}/components/${name}.html`);

    if (!response.ok) {
      throw new Error(`Component ${name} failed to load.`);
    }

    const template = await response.text();
    componentCache.set(name, template);
    return template;
  } catch (error) {
    const fallback = fallbackComponents[name] || "";
    componentCache.set(name, fallback);
    return fallback;
  }
}

async function mountComponent(name) {
  const host = qs(`[data-component="${name}"]`);

  if (!host) {
    return;
  }

  const template = await loadComponentTemplate(name);
  host.innerHTML = template.replaceAll("{{ROOT}}", getAppRoot());
}

function applyVisibilityRules() {
  const role = getSession().role;

  qsa("[data-visibility]").forEach((element) => {
    const rule = element.dataset.visibility;
    let visible = true;

    if (rule === "guest") {
      visible = !role;
    } else if (rule === "authenticated") {
      visible = Boolean(role);
    } else if (rule === "customer") {
      visible = role === "CUSTOMER";
    } else if (rule === "vendor") {
      visible = role === "VENDOR";
    }

    element.classList.toggle("hidden", !visible);
  });
}

function highlightActiveRoute(page) {
  qsa("[data-route]").forEach((link) => {
    link.classList.toggle("active", link.dataset.route === page);
  });
}

function renderSessionPill() {
  const pill = qs("[data-session-pill]");

  if (!pill) {
    return;
  }

  hydrateSession();
  const session = getSession();

  if (!isAuthenticated()) {
    pill.textContent = "Browsing as guest";
    return;
  }

  pill.textContent = `${session.user?.username || "Signed in"} • ${session.role}`;
}

export async function initSharedLayout({ page }) {
  await Promise.all([mountComponent("navbar"), mountComponent("footer")]);
  highlightActiveRoute(page);
  applyVisibilityRules();
  renderSessionPill();
  bindLogoutButtons();
}

export function bindLogoutButtons(parent = document) {
  qsa('[data-action="logout"]', parent).forEach((button) => {
    button.addEventListener("click", () => {
      logout();
    });
  });
}

export function createFlash(element) {
  let timeoutId = null;

  return {
    show(message, options = {}) {
      const { error = false, timeout = 5000 } = options;

      clearTimeout(timeoutId);
      element.textContent = message;
      element.classList.remove("hidden", "error");
      element.classList.toggle("error", error);

      if (timeout) {
        timeoutId = window.setTimeout(() => {
          this.clear();
        }, timeout);
      }
    },
    clear() {
      clearTimeout(timeoutId);
      element.textContent = "";
      element.classList.add("hidden");
      element.classList.remove("error");
    }
  };
}

export function bindApiBaseForm(form, flash, options = {}) {
  const { onSaved } = options;

  if (!form) {
    return;
  }

  const input = qs('[name="apiBaseUrl"]', form);
  input.value = getApiBaseUrl() || DEFAULT_API_BASE_URL;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    try {
      const nextValue = setApiBaseUrl(input.value);
      flash.show(`API base URL saved: ${nextValue}`);

      if (typeof onSaved === "function") {
        onSaved(nextValue);
      }
    } catch (error) {
      flash.show(error.message, { error: true });
    }
  });
}

export function showReasonFromQuery(flash) {
  const reason = new URLSearchParams(window.location.search).get("reason");

  if (!reason) {
    return;
  }

  const messages = {
    auth: "Please log in to continue.",
    unauthorized: "That page is reserved for a different role. Please log in with the correct account.",
    expired: "Your session expired. Please log in again.",
    registered: "Account created successfully. You can log in now.",
    logout: "You have been logged out."
  };

  const message = messages[reason];

  if (message) {
    flash.show(message, { timeout: 5500 });
  }
}

export function renderEmptyState(container, message) {
  container.innerHTML = `<div class="empty-state">${message}</div>`;
}
