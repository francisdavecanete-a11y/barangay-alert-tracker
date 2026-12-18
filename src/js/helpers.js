// Presentation-only helpers used by views. No business rules here.
export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));
}

export function showToast(message, isError = false) {
  document.querySelector(".toast")?.remove();
  const toast = document.createElement("div");
  toast.className = `toast${isError ? " is-error" : ""}`;
  toast.setAttribute("role", isError ? "alert" : "status");
  toast.textContent = message;
  document.body.append(toast);
  setTimeout(() => toast.remove(), 3500);
}

export function setFieldError(input, message) {
  const errorEl = document.getElementById(`${input.id}-error`) || input.nextElementSibling;
  if (errorEl && errorEl.classList.contains("field-error")) errorEl.textContent = message || "";
  input.setAttribute("aria-invalid", message ? "true" : "false");
}
