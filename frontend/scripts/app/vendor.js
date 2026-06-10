import { api } from "./api.js";
import { escapeHtml, formatCurrency, sumBy } from "./utils.js";

export function getVendorCollections(userId, categories, products) {
  return {
    categories: (categories || []).filter(
      (category) => Number(category.vendorId) === Number(userId)
    ),
    products: (products || []).filter(
      (product) => Number(product.vendorId) === Number(userId)
    )
  };
}

export function getInventoryUnits(products) {
  return sumBy(products || [], (product) => product.quantity);
}

export function populateCategorySelect(select, categories) {
  if (!categories?.length) {
    select.innerHTML = `<option value="">Create a category first</option>`;
    select.disabled = true;
    return;
  }

  select.disabled = false;
  select.innerHTML = categories
    .map(
      (category) =>
        `<option value="${category.id}">${escapeHtml(category.name)}</option>`
    )
    .join("");
}

export function renderVendorCategories(container, categories) {
  if (!categories?.length) {
    container.innerHTML = `<div class="empty-state">No categories yet. Start by creating one for your catalogue.</div>`;
    return;
  }

  container.innerHTML = categories
    .map(
      (category) => `
        <article class="simple-card">
          <h3>${escapeHtml(category.name)}</h3>
          <p>Category ID: ${category.id}</p>
        </article>
      `
    )
    .join("");
}

export function renderVendorProducts(container, products, categories) {
  if (!products?.length) {
    container.innerHTML = `<div class="empty-state">No products yet. Use the form above to publish your first item.</div>`;
    return;
  }

  container.innerHTML = products
    .map((product) => {
      const categoryName =
        categories.find((category) => Number(category.id) === Number(product.categoryId))
          ?.name || "Unsorted";

      return `
        <article class="simple-card">
          <div class="product-card-top">
            <h3>${escapeHtml(product.name)}</h3>
            <span class="price">${formatCurrency(
              product.priceDouble ?? product.price
            )}</span>
          </div>
          <p>${escapeHtml(product.description || "No description provided.")}</p>
          <div class="meta-row">
            <span class="meta-pill">Stock ${Number(product.quantity ?? 0)}</span>
            <span class="meta-pill">${escapeHtml(categoryName)}</span>
          </div>
        </article>
      `;
    })
    .join("");
}

export function createCategory(payload) {
  return api.categories.create(payload);
}

export function createProduct(payload) {
  return api.products.create(payload);
}
