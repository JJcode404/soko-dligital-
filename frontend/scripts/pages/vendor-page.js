import {
  getCurrentRole,
  redirectToLogin,
  requireRole
} from "../app/auth.js";
import { loadCatalogue } from "../app/products.js";
import { createFlash, initSharedLayout } from "../app/ui.js";
import { qs } from "../app/utils.js";
import {
  createCategory,
  createProduct,
  getInventoryUnits,
  getVendorCollections,
  populateCategorySelect,
  renderVendorCategories,
  renderVendorProducts
} from "../app/vendor.js";

document.addEventListener("DOMContentLoaded", init);

async function init() {
  await initSharedLayout({ page: "vendor" });

  const flash = createFlash(qs("#pageFlash"));
  const user = await requireRole("VENDOR");

  if (!user) {
    return;
  }

  const elements = {
    vendorGreeting: qs("#vendorGreeting"),
    vendorCategoryForm: qs("#vendorCategoryForm"),
    vendorProductForm: qs("#vendorProductForm"),
    vendorCategorySelect: qs("#vendorCategorySelect"),
    vendorCategoryList: qs("#vendorCategoryList"),
    vendorProductList: qs("#vendorProductList"),
    vendorCategoryCount: qs("#vendorCategoryCount"),
    vendorProductCount: qs("#vendorProductCount"),
    vendorInventoryCount: qs("#vendorInventoryCount"),
    vendorRefreshBtn: qs("#vendorRefreshBtn")
  };
  const state = {
    categories: [],
    products: []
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

  elements.vendorRefreshBtn.addEventListener("click", async () => {
    await refreshWorkspace(true);
  });

  elements.vendorCategoryForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    try {
      await createCategory({ name: formData.get("name") });
      event.currentTarget.reset();
      await refreshWorkspace(false);
      flash.show("Category created.");
    } catch (error) {
      handleProtectedError(error);
    }
  });

  elements.vendorProductForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const categoryId = Number(formData.get("categoryId"));
    const price = Number(formData.get("price"));

    if (!categoryId) {
      flash.show("Create a category first, then select it for the product.", {
        error: true
      });
      return;
    }

    try {
      await createProduct({
        name: formData.get("name"),
        description: formData.get("description"),
        quantity: Number(formData.get("quantity")),
        price,
        priceDouble: price,
        categoryId
      });

      event.currentTarget.reset();
      await refreshWorkspace(false);
      flash.show("Product created.");
    } catch (error) {
      handleProtectedError(error);
    }
  });

  await refreshWorkspace(false);

  async function refreshWorkspace(announce) {
    try {
      const data = await loadCatalogue();
      state.categories = data.categories;
      state.products = data.products;
      renderPage();

      if (announce) {
        flash.show("Vendor studio refreshed.");
      }
    } catch (error) {
      handleProtectedError(error);
    }
  }

  function renderPage() {
    const vendorData = getVendorCollections(
      user.id,
      state.categories,
      state.products
    );

    elements.vendorGreeting.textContent = `${user.username}, build and manage your storefront inventory.`;
    elements.vendorCategoryCount.textContent = String(vendorData.categories.length);
    elements.vendorProductCount.textContent = String(vendorData.products.length);
    elements.vendorInventoryCount.textContent = String(
      getInventoryUnits(vendorData.products)
    );

    populateCategorySelect(elements.vendorCategorySelect, vendorData.categories);
    renderVendorCategories(elements.vendorCategoryList, vendorData.categories);
    renderVendorProducts(
      elements.vendorProductList,
      vendorData.products,
      vendorData.categories
    );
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
