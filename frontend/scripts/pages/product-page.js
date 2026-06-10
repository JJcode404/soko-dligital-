import { getCurrentRole, isCustomer } from "../app/auth.js";
import { addItem } from "../app/cart.js";
import { api } from "../app/api.js";
import {
  getRelatedProducts,
  loadCatalogue,
  renderProductDetail,
  renderProductGrid
} from "../app/products.js";
import {
  createFlash,
  initSharedLayout,
  renderEmptyState
} from "../app/ui.js";
import { qs } from "../app/utils.js";

document.addEventListener("DOMContentLoaded", init);

async function init() {
  await initSharedLayout({ page: "product" });

  const flash = createFlash(qs("#pageFlash"));
  const productDetail = qs("#productDetail");
  const relatedProducts = qs("#relatedProducts");
  const productId = new URLSearchParams(window.location.search).get("id");

  if (!productId) {
    renderEmptyState(productDetail, "Pick a product from the marketplace to view its details.");
    renderEmptyState(relatedProducts, "Related products appear after a product is selected.");
    return;
  }

  renderEmptyState(productDetail, "Loading product details...");

  try {
    const [catalogue, product] = await Promise.all([
      loadCatalogue(),
      api.products.getById(productId)
    ]);
    const related = getRelatedProducts(catalogue.products, product, 3);

    renderProductDetail(productDetail, product, catalogue.categories, {
      canAddToCart: isCustomer(),
      viewerRole: getCurrentRole(),
      onAddToCart: handleAddToCart
    });

    renderProductGrid(relatedProducts, related, catalogue.categories, {
      canAddToCart: isCustomer(),
      viewerRole: getCurrentRole(),
      onAddToCart: handleAddToCart,
      emptyMessage: "No related products were found for this listing."
    });
  } catch (error) {
    flash.show(error.message, { error: true });
    renderEmptyState(productDetail, "We couldn't load this product right now.");
    renderEmptyState(relatedProducts, "Related products are unavailable right now.");
  }

  async function handleAddToCart(nextProductId, quantity) {
    if (!isCustomer()) {
      flash.show("Log in as a customer to add products to cart.", {
        error: true
      });
      return;
    }

    try {
      await addItem(nextProductId, quantity);
      flash.show("Product added to cart.");
    } catch (error) {
      flash.show(error.message, { error: true });
    }
  }
}
