import { api } from "./api.js";
import {
  STORAGE_KEYS,
  escapeHtml,
  formatCurrency,
  readStoredJson,
  sumBy,
  writeStoredJson
} from "./utils.js";

export function getStoredCartItems() {
  return readStoredJson(STORAGE_KEYS.cartItems, []);
}

export function createCartSnapshot(items = getStoredCartItems()) {
  const safeItems = Array.isArray(items) ? items : [];

  return {
    items: safeItems,
    totalQuantity: sumBy(safeItems, (item) => item.quantity),
    totalAmount: sumBy(
      safeItems,
      (item) => item.subtotal ?? Number(item.quantity) * Number(item.unitPrice ?? item.price)
    )
  };
}

export function syncCartStorage(cart) {
  writeStoredJson(STORAGE_KEYS.cartItems, cart?.items || []);
  return cart;
}

export async function fetchCart() {
  const cart = await api.cart.get();
  return syncCartStorage(cart);
}

export async function addItem(productId, quantity = 1) {
  await api.cart.addItem({ productId, quantity });
  return fetchCart();
}

export async function updateItem(itemId, quantity) {
  const cart = await api.cart.updateItem(itemId, { quantity });
  return syncCartStorage(cart);
}

export async function removeItem(itemId) {
  await api.cart.removeItem(itemId);
  return fetchCart();
}

export async function checkoutCart() {
  const order = await api.orders.checkout();
  syncCartStorage({ items: [] });
  return order;
}

export function getCartMetrics(cart) {
  const snapshot = cart || createCartSnapshot();
  const items = snapshot.items || [];

  return {
    items,
    lineCount: items.length,
    totalQuantity: Number(snapshot.totalQuantity || 0),
    totalAmount: Number(snapshot.totalAmount || 0)
  };
}

export function renderCartSummary(container, cart) {
  const metrics = getCartMetrics(cart);

  if (!metrics.lineCount) {
    container.innerHTML = `<div class="empty-state">Your cart is empty. Add products from the marketplace to begin checkout.</div>`;
    return;
  }

  container.innerHTML = `
    <div class="summary-card">
      <div class="summary-line">
        <span>Line items</span>
        <strong>${metrics.lineCount}</strong>
      </div>
      <div class="summary-line">
        <span>Total quantity</span>
        <strong>${metrics.totalQuantity}</strong>
      </div>
      <div class="summary-line">
        <span>Total amount</span>
        <strong>${formatCurrency(metrics.totalAmount)}</strong>
      </div>
    </div>
  `;
}

export function renderCartItems(container, cart, options = {}) {
  const {
    onUpdate,
    onRemove,
    emptyMessage = "No items in cart yet."
  } = options;
  const metrics = getCartMetrics(cart);

  if (!metrics.lineCount) {
    container.innerHTML = `<div class="empty-state">${emptyMessage}</div>`;
    return;
  }

  container.innerHTML = metrics.items
    .map((item) => {
      const unitPrice = item.unitPrice ?? item.price;
      const subtotal =
        item.subtotal ?? Number(item.quantity || 0) * Number(unitPrice || 0);

      return `
        <article class="cart-row">
          <div class="cart-row-top">
            <div>
              <h3>${escapeHtml(item.productName || "Product")}</h3>
              <p>${formatCurrency(unitPrice)} each</p>
            </div>
            <span class="price">${formatCurrency(subtotal)}</span>
          </div>
          <div class="cart-row-actions">
            <input
              type="number"
              min="1"
              step="1"
              value="${Number(item.quantity || 1)}"
              data-cart-qty="${item.id}"
              aria-label="Quantity for ${escapeHtml(item.productName || "product")}"
            />
            ${
              typeof onUpdate === "function"
                ? `<button class="button small secondary" type="button" data-update-cart="${item.id}">Update</button>`
                : ""
            }
            ${
              typeof onRemove === "function"
                ? `<button class="button small danger" type="button" data-remove-cart="${item.id}">Remove</button>`
                : ""
            }
          </div>
        </article>
      `;
    })
    .join("");

  if (typeof onUpdate === "function") {
    container.querySelectorAll("[data-update-cart]").forEach((button) => {
      button.addEventListener("click", async () => {
        const itemId = Number(button.dataset.updateCart);
        const input = container.querySelector(`[data-cart-qty="${itemId}"]`);
        const quantity = Math.max(1, Number(input?.value || 1));
        await onUpdate(itemId, quantity);
      });
    });
  }

  if (typeof onRemove === "function") {
    container.querySelectorAll("[data-remove-cart]").forEach((button) => {
      button.addEventListener("click", async () => {
        await onRemove(Number(button.dataset.removeCart));
      });
    });
  }
}
