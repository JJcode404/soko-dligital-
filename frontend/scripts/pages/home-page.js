import { getCurrentRole, hydrateSession, isCustomer } from "../app/auth.js";
import { addItem } from "../app/cart.js";
import {
  filterProductsByCategory,
  loadCatalogue,
  renderCategoryFilters,
  renderProductGrid
} from "../app/products.js";
import {
  bindApiBaseForm,
  createFlash,
  initSharedLayout,
  renderEmptyState
} from "../app/ui.js";
import { qs } from "../app/utils.js";

document.addEventListener("DOMContentLoaded", init);

async function init() {
  hydrateSession();
  await initSharedLayout({ page: "home" });

  const flash = createFlash(qs("#pageFlash"));
  const elements = {
    apiBaseForm: qs("#apiBaseForm"),
    searchForm: qs("#catalogueSearchForm"),
    searchInput: qs("#searchInput"),
    clearFiltersBtn: qs("#clearFiltersBtn"),
    categoryFilters: qs("#categoryFilters"),
    productGrid: qs("#productGrid"),
    resultsSummary: qs("#resultsSummary"),
    homeProductCount: qs("#homeProductCount"),
    homeCategoryCount: qs("#homeCategoryCount")
  };
  const state = {
    search: "",
    selectedCategoryId: "",
    categories: [],
    products: []
  };

  bindApiBaseForm(elements.apiBaseForm, flash, {
    onSaved: async () => {
      await refreshCatalogue();
    }
  });

  elements.searchForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    state.search = elements.searchInput.value.trim();
    await refreshCatalogue();
  });

  elements.clearFiltersBtn.addEventListener("click", async () => {
    state.search = "";
    state.selectedCategoryId = "";
    elements.searchInput.value = "";
    await refreshCatalogue();
  });

  window.addEventListener("soko:auth-expired", () => {
    flash.show("Your session expired. Please log in again to continue shopping.", {
      error: true
    });
  });

  await refreshCatalogue();

  async function refreshCatalogue() {
    renderEmptyState(elements.productGrid, "Loading products...");

    try {
      const data = await loadCatalogue({ search: state.search });
      state.categories = data.categories;
      state.products = data.products;
      renderPage();
    } catch (error) {
      flash.show(error.message, { error: true });
      renderEmptyState(
        elements.productGrid,
        "We couldn't load the catalogue. Check the API URL and try again."
      );
    }
  }

  function renderPage() {
    const filteredProducts = filterProductsByCategory(
      state.products,
      state.selectedCategoryId
    );

    renderCategoryFilters(
      elements.categoryFilters,
      state.categories,
      state.selectedCategoryId,
      (nextCategoryId) => {
        state.selectedCategoryId = nextCategoryId;
        renderPage();
      }
    );

    renderProductGrid(elements.productGrid, filteredProducts, state.categories, {
      canAddToCart: isCustomer(),
      viewerRole: getCurrentRole(),
      onAddToCart: handleAddToCart,
      emptyMessage: "No products match the current search or category filter."
    });

    elements.homeProductCount.textContent = String(state.products.length);
    elements.homeCategoryCount.textContent = String(state.categories.length);
    elements.resultsSummary.textContent = `${filteredProducts.length} products ${
      state.search ? `matching "${state.search}"` : "available"
    } across ${state.categories.length} categories.`;
  }

  async function handleAddToCart(productId, quantity) {
    if (!isCustomer()) {
      flash.show("Log in as a customer to add products to cart.", {
        error: true
      });
      return;
    }

    try {
      await addItem(productId, quantity);
      flash.show("Product added to cart.");
    } catch (error) {
      flash.show(error.message, { error: true });
    }
  }
}
