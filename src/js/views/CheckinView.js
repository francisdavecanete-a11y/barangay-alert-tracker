import { View } from "./View.js";
import { setFieldError, showToast } from "../helpers.js";

export class CheckinView extends View {
  addHandlerSubmit(handler) {
    this.container.addEventListener("submit", (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const data = Object.fromEntries(new FormData(form).entries());
      form.querySelectorAll(".field-error").forEach((el) => { el.textContent = ""; });
      const statusInput = document.getElementById("checkin-status");
      if (!data.status) {
        setFieldError(statusInput, "Please choose your status.");
        return;
      }
      handler(data, form);
    });
  }

  setStatus(message, isError = false) {
    const status = document.getElementById("checkin-status-msg");
    if (status) { status.textContent = message; status.style.color = isError ? "var(--danger)" : "var(--success)"; }
  }
}
