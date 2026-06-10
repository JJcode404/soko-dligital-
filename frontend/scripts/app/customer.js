import { api } from "./api.js";
import { fetchCart } from "./cart.js";
import { escapeHtml, formatCurrency, sumBy } from "./utils.js";

export async function loadCustomerDashboard() {
  const [cart, orders] = await Promise.all([fetchCart(), api.orders.list()]);

  return {
    cart,
    orders: Array.isArray(orders) ? orders : []
  };
}

export function getCustomerSummary(cart, orders) {
  return {
    cartCount: Number(cart?.totalQuantity || 0),
    orderCount: (orders || []).length,
    totalSpent: sumBy(orders || [], (order) => order.totalAmount)
  };
}

export function renderOrders(container, orders) {
  if (!orders?.length) {
    container.innerHTML = `<div class="empty-state">No orders yet. Checkout your cart when you are ready.</div>`;
    return;
  }

  container.innerHTML = orders
    .map((order) => {
      const itemPills = (order.items || [])
        .map(
          (item) =>
            `<span class="meta-pill">${escapeHtml(item.productName)} x${Number(
              item.quantity || 0
            )}</span>`
        )
        .join("");

      return `
        <article class="order-card">
          <div class="order-top">
            <div>
              <h3>Order #${order.id}</h3>
              <p>${escapeHtml(order.status || "PENDING")} on ${escapeHtml(
                order.createdAt || "n/a"
              )}</p>
            </div>
            <span class="price">${formatCurrency(order.totalAmount)}</span>
          </div>
          <div class="meta-row">${itemPills}</div>
        </article>
      `;
    })
    .join("");
}
