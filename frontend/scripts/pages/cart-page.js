import {
  fetchCurrentUser,
  getCurrentRole,
  redirectToLogin
} from "../app/auth.js";
import {
  checkoutCart,
  createCartSnapshot,
  fetchCart,
  getCartMetrics,
  renderCartItems,
  renderCartSummary,
  removeItem,
  updateItem
} from "../app/cart.js";
import {
  createFlash,
  initSharedLayout
} from "../app/ui.js";
import { qs } from "../app/utils.js";

document.addEventListener("DOMContentLoaded", init);

async function init() {
  await initSharedLayout({ page: "cart" });

  const flash = createFlash(qs("#pageFlash"));
  const elements = {
    cartSummary: qs("#cartSummary"),
    cartItemsList: qs("#cartItemsList"),
    cartLoginPrompt: qs("#cartLoginPrompt"),
    cartCheckoutBtn: qs("#cartCheckoutBtn"),
    cartRefreshBtn: qs("#cartRefreshBtn")
  };
  const state = {
    cart: null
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

  elements.cartRefreshBtn.addEventListener("click", async () => {
    if (getCurrentRole() === "CUSTOMER") {
      await refreshLiveCart(true);
      return;
    }

    renderGuestState();
  });

  elements.cartCheckoutBtn.addEventListener("click", async () => {
    if (getCurrentRole() !== "CUSTOMER") {
      flash.show("Login as a customer to checkout.", { error: true });
      return;
    }

    const metrics = getCartMetrics(state.cart);

    if (!metrics.lineCount) {
      flash.show("Your cart is empty.", { error: true });
      return;
    }

    try {
      await checkoutCart();
      await refreshLiveCart(false);
      flash.show("Order placed successfully.");
    } catch (error) {
      handleProtectedError(error);
    }
  });

  if (getCurrentRole() === "CUSTOMER") {
    try {
      await fetchCurrentUser();
      await refreshLiveCart(false);
    } catch (error) {
      redirectToLogin("expired");
    }
  } else {
    renderGuestState();
  }

  async function refreshLiveCart(announce) {
    try {
      state.cart = await fetchCart();
      renderLiveCart();

      if (announce) {
        flash.show("Cart refreshed.");
      }
    } catch (error) {
      handleProtectedError(error);
    }
  }

  function renderLiveCart() {
    elements.cartLoginPrompt.classList.add("hidden");
    elements.cartCheckoutBtn.disabled = false;
    renderCartSummary(elements.cartSummary, state.cart);
    renderCartItems(elements.cartItemsList, state.cart, {
      onUpdate: handleUpdateItem,
      onRemove: handleRemoveItem,
      emptyMessage: "Your cart is empty. Browse the marketplace to add products."
    });
  }

  function renderGuestState() {
    const role = getCurrentRole();
    const snapshot = createCartSnapshot();

    elements.cartCheckoutBtn.disabled = true;
    elements.cartLoginPrompt.classList.remove("hidden");
    elements.cartLoginPrompt.innerHTML =
      role === "VENDOR"
        ? "Customer carts are only available to CUSTOMER accounts. Log out and sign in as a customer to continue."
        : "Login as a customer to sync your cart and continue to checkout.";

    renderCartSummary(elements.cartSummary, snapshot);
    renderCartItems(elements.cartItemsList, snapshot, {
      emptyMessage: "No saved cart items found yet."
    });
  }

  async function handleUpdateItem(itemId, quantity) {
    try {
      state.cart = await updateItem(itemId, quantity);
      renderLiveCart();
      flash.show("Cart updated.");
    } catch (error) {
      handleProtectedError(error);
    }
  }

  async function handleRemoveItem(itemId) {
    try {
      state.cart = await removeItem(itemId);
      renderLiveCart();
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
