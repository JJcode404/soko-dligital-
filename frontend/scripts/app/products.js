import { api } from "./api.js";
import { buildRouteUrl, escapeHtml, formatCurrency } from "./utils.js";

export async function loadCatalogue(options = {}) {
  const { search = "" } = options;

  const [categories, productPage] = await Promise.all([
    api.categories.list(),
    api.products.list({ search, size: 100 })
  ]);

  return {
    categories: categories || [],
    products: Array.isArray(productPage?.content) ? productPage.content : []
  };
}

export function filterProductsByCategory(products, categoryId) {
  if (!categoryId) {
    return products;
  }

  return (products || []).filter(
    (product) => Number(product.categoryId) === Number(categoryId)
  );
}

export function getCategoryName(categories, categoryId) {
  return (
    categories.find((category) => Number(category.id) === Number(categoryId))
      ?.name || "Unsorted"
  );
}

export function getRelatedProducts(products, currentProduct, limit = 3) {
  const currentId = Number(currentProduct?.id);
  const currentCategoryId = Number(currentProduct?.categoryId);

  return (products || [])
    .filter((product) => Number(product.id) !== currentId)
    .sort((left, right) => {
      const leftScore =
        Number(left.categoryId) === currentCategoryId ? 1 : 0;
      const rightScore =
        Number(right.categoryId) === currentCategoryId ? 1 : 0;
      return rightScore - leftScore;
    })
    .slice(0, limit);
}

export function renderCategoryFilters(
  container,
  categories,
  selectedCategoryId,
  onSelect
) {
  const filterItems = [{ id: "", name: "All categories" }, ...(categories || [])];

  container.innerHTML = filterItems
    .map((category) => {
      const active = String(category.id) === String(selectedCategoryId);

      return `
        <button
          class="chip ${active ? "active" : ""}"
          type="button"
          data-category-id="${category.id ?? ""}"
        >
          ${escapeHtml(category.name)}
        </button>
      `;
    })
    .join("");

  container.querySelectorAll("[data-category-id]").forEach((button) => {
    button.addEventListener("click", () => {
      onSelect(button.dataset.categoryId || "");
    });
  });
}

function renderProductActions(product, options) {
  const { canAddToCart, onAddToCart, viewerRole } = options;
  const detailUrl = buildRouteUrl("product", { id: product.id });

  if (canAddToCart && typeof onAddToCart === "function") {
    return `
      <div class="product-card-actions">
        <a class="button ghost small" href="${detailUrl}">View details</a>
        <input
          type="number"
          min="1"
          step="1"
          value="1"
          data-qty-for="${product.id}"
          aria-label="Quantity for ${escapeHtml(product.name)}"
        />
        <button class="button small" type="button" data-add-to-cart="${product.id}">
          Add to cart
        </button>
      </div>
    `;
  }

  if (viewerRole === "VENDOR") {
    return `
      <div class="product-card-actions">
        <a class="button ghost small" href="${detailUrl}">View details</a>
        <span class="muted">Vendor accounts can inspect listings but not purchase them.</span>
      </div>
    `;
  }

  return `
    <div class="product-card-actions">
      <a class="button ghost small" href="${detailUrl}">View details</a>
      <a class="button small" href="${buildRouteUrl("login")}">Login to buy</a>
    </div>
  `;
}

export function renderProductGrid(container, products, categories, options = {}) {
  const {
    canAddToCart = false,
    onAddToCart,
    viewerRole = "",
    emptyMessage = "No products match the current filters."
  } = options;

  if (!products?.length) {
    container.innerHTML = `<div class="empty-state">${emptyMessage}</div>`;
    return;
  }

  container.innerHTML = products
    .map((product) => {
      const categoryName = getCategoryName(categories, product.categoryId);
      const productPrice = product.priceDouble ?? product.price;

      return `
        <article class="product-card">
          <div class="product-art">${escapeHtml(
            (product.name || "?").slice(0, 1).toUpperCase()
          )}</div>
          <div class="product-card-top">
            <div>
              <h3>${escapeHtml(product.name)}</h3>
              <p>${escapeHtml(
                product.description || "No description provided yet."
              )}</p>
            </div>
            <span class="price">${formatCurrency(productPrice)}</span>
          </div>
          <div class="meta-row">
            <span class="meta-pill">Stock ${Number(product.quantity ?? 0)}</span>
            <span class="meta-pill">${escapeHtml(categoryName)}</span>
            <span class="meta-pill">Vendor #${escapeHtml(
              String(product.vendorId ?? "n/a")
            )}</span>
          </div>
          ${renderProductActions(product, {
            canAddToCart,
            onAddToCart,
            viewerRole
          })}
        </article>
      `;
    })
    .join("");

  if (!canAddToCart || typeof onAddToCart !== "function") {
    return;
  }

  container.querySelectorAll("[data-add-to-cart]").forEach((button) => {
    button.addEventListener("click", async () => {
      const productId = Number(button.dataset.addToCart);
      const input = container.querySelector(`[data-qty-for="${productId}"]`);
      const quantity = Math.max(1, Number(input?.value || 1));
      await onAddToCart(productId, quantity);
    });
  });
}

export function renderProductDetail(
  container,
  product,
  categories,
  options = {}
) {
  const {
    canAddToCart = false,
    onAddToCart,
    viewerRole = ""
  } = options;

  if (!product) {
    container.innerHTML = `<div class="empty-state">Product not found.</div>`;
    return;
  }

  const productPrice = product.priceDouble ?? product.price;
  const categoryName = getCategoryName(categories, product.categoryId);

  container.innerHTML = `
    <article class="detail-card">
      <div class="detail-media">${escapeHtml(
        (product.name || "?").slice(0, 1).toUpperCase()
      )}</div>
      <div class="section-intro tight">
        <div>
          <p class="eyebrow">Marketplace Item</p>
          <h2>${escapeHtml(product.name)}</h2>
        </div>
        <span class="price">${formatCurrency(productPrice)}</span>
      </div>
      <p>${escapeHtml(product.description || "No description provided yet.")}</p>
      <div class="meta-row">
        <span class="meta-pill">${escapeHtml(categoryName)}</span>
        <span class="meta-pill">Stock ${Number(product.quantity ?? 0)}</span>
        <span class="meta-pill">Vendor #${escapeHtml(
          String(product.vendorId ?? "n/a")
        )}</span>
      </div>
    </article>

    <aside class="sticky-card">
      <p class="eyebrow">Purchase Panel</p>
      <h3>Order workflow</h3>
      <p>
        Customers can add this item to the cart, then move through
        <code>cart.html</code> and <code>customer.html</code> for checkout and
        order history.
      </p>
      ${
        canAddToCart && typeof onAddToCart === "function"
          ? `
            <div class="product-card-actions">
              <input
                type="number"
                min="1"
                step="1"
                value="1"
                data-product-detail-qty="${product.id}"
                aria-label="Quantity for ${escapeHtml(product.name)}"
              />
              <button class="button full" type="button" data-product-detail-add="${product.id}">
                Add to cart
              </button>
            </div>
          `
          : viewerRole === "VENDOR"
            ? `<div class="empty-state">Vendor accounts can preview product details here, but customer carts remain role-protected.</div>`
            : `<a class="button full" href="${buildRouteUrl("login")}">Login as customer</a>`
      }
      <a class="button ghost full" href="${buildRouteUrl("cart")}">Open cart</a>
    </aside>
  `;

  const addButton = container.querySelector("[data-product-detail-add]");

  if (addButton && typeof onAddToCart === "function") {
    addButton.addEventListener("click", async () => {
      const input = container.querySelector("[data-product-detail-qty]");
      const quantity = Math.max(1, Number(input?.value || 1));
      await onAddToCart(Number(addButton.dataset.productDetailAdd), quantity);
    });
  }
}
