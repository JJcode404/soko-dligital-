import {
  getCurrentRole,
  redirectToLogin,
  requireRole
} from "../app/auth.js";
import {
  checkoutCart,
  getCartMetrics,
  renderCartItems,
  renderCartSummary,
  updateItem,
  removeItem
} from "../app/cart.js";
import {
  getCustomerSummary,
  loadCustomerDashboard,
  renderOrders
} from "../app/customer.js";
import { createFlash, initSharedLayout } from "../app/ui.js";
import { formatCurrency, qs } from "../app/utils.js";

document.addEventListener("DOMContentLoaded", init);

async function init() {
  await initSharedLayout({ page: "customer" });

  const flash = createFlash(qs("#pageFlash"));
  const user = await requireRole("CUSTOMER");

  if (!user) {
    return;
  }

  const elements = {
    customerGreeting: qs("#customerGreeting"),
    customerCartCount: qs("#customerCartCount"),
    customerOrderCount: qs("#customerOrderCount"),
    customerSpent: qs("#customerSpent"),
    cartPreview: qs("#cartPreview"),
    ordersList: qs("#ordersList"),
    customerRefreshBtn: qs("#customerRefreshBtn"),
    dashboardCheckoutBtn: qs("#dashboardCheckoutBtn")
  };
  const state = {
    cart: null,
    orders: []
  };

  window.addEventListener(
    "soko:auth-expired",
    () => {
      flash.show("Your session expired. Redirecting to login...", {
        error: true,
        timeout: 0
      });
      window.setTimeout(() => {
        redirectToLogin("expired");
      }, 300);
    },
    { once: true }
  );

  elements.customerRefreshBtn.addEventListener("click", async () => {
    await refreshDashboard(true);
  });

  elements.dashboardCheckoutBtn.addEventListener("click", async () => {
    const metrics = getCartMetrics(state.cart);

    if (!metrics.lineCount) {
      flash.show("Your cart is empty.", { error: true });
      return;
    }

    try {
      await checkoutCart();
      await refreshDashboard(false);
      flash.show("Order placed successfully.");
    } catch (error) {
      handleProtectedError(error);
    }
  });

  await refreshDashboard(false);

  async function refreshDashboard(announce) {
    try {
      const data = await loadCustomerDashboard();
      state.cart = data.cart;
      state.orders = data.orders;
      renderPage();

      if (announce) {
        flash.show("Customer dashboard refreshed.");
      }
    } catch (error) {
      handleProtectedError(error);
    }
  }

  function renderPage() {
    const summary = getCustomerSummary(state.cart, state.orders);

    elements.customerGreeting.textContent = `${user.username}, track orders and keep checkout moving.`;
    elements.customerCartCount.textContent = String(summary.cartCount);
    elements.customerOrderCount.textContent = String(summary.orderCount);
    elements.customerSpent.textContent = formatCurrency(summary.totalSpent);

    elements.cartPreview.innerHTML =
      '<div data-cart-preview-summary></div><div class="subsection-spacer"></div><div data-cart-preview-items></div>';

    renderCartSummary(qs("[data-cart-preview-summary]", elements.cartPreview), state.cart);
    renderCartItems(qs("[data-cart-preview-items]", elements.cartPreview), state.cart, {
      onUpdate: handleUpdateItem,
      onRemove: handleRemoveItem,
      emptyMessage: "Your cart is empty. Browse the marketplace to add products."
    });

    renderOrders(elements.ordersList, state.orders);
  }

  async function handleUpdateItem(itemId, quantity) {
    try {
      state.cart = await updateItem(itemId, quantity);
      renderPage();
      flash.show("Cart updated.");
    } catch (error) {
      handleProtectedError(error);
    }
  }

  async function handleRemoveItem(itemId) {
    try {
      state.cart = await removeItem(itemId);
      renderPage();
      flash.show("Item removed from cart.");
    } catch (error) {
      handleProtectedError(error);
    }
  }

  function handleProtectedError(error) {
    flash.show(error.message, { error: true });

    if (!getCurrentRole()) {
      window.setTimeout(() => {
        redirectToLogin("expired");
      }, 300);
    }
  }
}
