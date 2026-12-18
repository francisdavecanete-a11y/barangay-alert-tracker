import { View } from "./View.js";
import { escapeHtml } from "../helpers.js";
import { validateAlert } from "../logic.js";
import { setFieldError, showToast } from "../helpers.js";

export class AlertFormView extends View {
  addHandlerSubmit(handler) {
    this.container.addEventListener("submit", (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const data = Object.fromEntries(new FormData(form).entries());
      document.querySelectorAll(".field-error").forEach((el) => { el.textContent = ""; });
      form.querySelectorAll("input,select,textarea").forEach((input) => input.setAttribute("aria-invalid", "false"));
      try {
        validateAlert(data);
        handler(data, form);
      } catch (error) {
        showToast(error.message, true);
        if (error.field === "alert") {
          const fieldMap = { title: "alert-title", description: "alert-description", hazard_type: "alert-hazard", severity: "alert-severity", affected_purok: "alert-purok" };
          Object.entries(fieldMap).forEach(([key, id]) => {
            const input = document.getElementById(id);
            const msg = error.message.toLowerCase().includes(key === "hazard_type" ? "hazard" : key === "affected_purok" ? "purok" : key) ? error.message : "";
            if (input) setFieldError(input, msg);
          });
        }
      }
    });
  }

  setStatus(message, isError = false) {
    const status = document.getElementById("form-status");
    if (status) { status.textContent = message; status.style.color = isError ? "var(--danger)" : "var(--success)"; }
  }

  reset() { this.container.reset(); }
}
