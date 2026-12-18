import { View } from "./View.js";
import { setFieldError, showToast } from "../helpers.js";

export class AuthView extends View {
  addHandlerSubmit(handler) {
    this.container.addEventListener("submit", (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const data = Object.fromEntries(new FormData(form).entries());
      form.querySelectorAll(".field-error").forEach((el) => { el.textContent = ""; });
      form.querySelectorAll("input,select").forEach((input) => input.setAttribute("aria-invalid", "false"));
      const errors = {};
      if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = "Enter a valid email address.";
      if (!data.password || data.password.length < 8) errors.password = "Password must be at least 8 characters.";
      if (form.id === "register-form") {
        if (!data.full_name || data.full_name.length < 2) errors.full_name = "Full name is required.";
        if (!data.purok) errors.purok = "Purok is required.";
      }
      Object.entries(errors).forEach(([name, message]) => {
        const input = form.elements[name];
        if (input) setFieldError(input, message);
      });
      if (Object.keys(errors).length) { showToast("Please fix the highlighted fields.", true); return; }
      handler(data, form);
    });
  }

  setStatus(message, isError = false) {
    const id = this.container.id === "login-form" ? "login-status" : "register-status";
    const status = document.getElementById(id);
    if (status) { status.textContent = message; status.style.color = isError ? "var(--danger)" : "var(--success)"; }
  }
}
