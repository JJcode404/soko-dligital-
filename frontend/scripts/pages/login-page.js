import {
  login,
  redirectAfterLogin,
  requireGuest
} from "../app/auth.js";
import {
  bindApiBaseForm,
  createFlash,
  initSharedLayout,
  showReasonFromQuery
} from "../app/ui.js";
import { qs } from "../app/utils.js";

document.addEventListener("DOMContentLoaded", init);

async function init() {
  if (!requireGuest()) {
    return;
  }

  await initSharedLayout({ page: "login" });

  const flash = createFlash(qs("#pageFlash"));
  bindApiBaseForm(qs("#apiBaseForm"), flash);
  showReasonFromQuery(flash);

  qs("#loginForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    try {
      const user = await login({
        username: formData.get("username"),
        password: formData.get("password")
      });

      flash.show(`Welcome back, ${user.username}. Redirecting...`, {
        timeout: 1200
      });
      window.setTimeout(() => {
        redirectAfterLogin();
      }, 250);
    } catch (error) {
      flash.show(error.message, { error: true });
    }
  });
}
