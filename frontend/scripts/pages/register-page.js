import { register, requireGuest } from "../app/auth.js";
import {
  bindApiBaseForm,
  createFlash,
  initSharedLayout
} from "../app/ui.js";
import { navigateTo, qs } from "../app/utils.js";

document.addEventListener("DOMContentLoaded", init);

async function init() {
  if (!requireGuest()) {
    return;
  }

  await initSharedLayout({ page: "register" });

  const flash = createFlash(qs("#pageFlash"));
  bindApiBaseForm(qs("#apiBaseForm"), flash);

  qs("#registerForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    try {
      await register({
        username: formData.get("username"),
        email: formData.get("email"),
        password: formData.get("password"),
        role: formData.get("role")
      });

      flash.show("Account created. Redirecting you to login...");
      event.currentTarget.reset();

      window.setTimeout(() => {
        navigateTo("login", { reason: "registered" });
      }, 450);
    } catch (error) {
      flash.show(error.message, { error: true });
    }
  });
}
