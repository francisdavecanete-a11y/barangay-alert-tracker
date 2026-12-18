import { View } from "./View.js";
import { escapeHtml } from "../helpers.js";
import { HAZARD_META } from "../config.js";
import { severityBadge } from "./AlertListView.js";
import { formatDateTime } from "../logic.js";

export class AlertDetailView extends View {
  constructor(container) {
    super(container);
    this.alert = null;
    this.canManage = false;
  }

  renderAlert(alert, canManage = false) {
    this.alert = alert;
    this.canManage = canManage;
    const management = canManage ? `
      <section class="card" aria-labelledby="official-controls-title">
        <h2 id="official-controls-title">Official controls</h2>
        <p class="field-hint">Only barangay officials can verify, resolve, or remove alerts.</p>
        <div class="actions-row">
          <button class="btn btn-secondary btn-sm" type="button" data-alert-action="verify">${alert.verified ? "Unmark verified" : "Mark verified"}</button>
          <button class="btn btn-secondary btn-sm" type="button" data-alert-action="status">${alert.status === "active" ? "Resolve alert" : "Reopen alert"}</button>
          <button class="btn btn-danger btn-sm" type="button" data-alert-action="delete">Delete alert</button>
        </div>
        <p id="alert-action-status" role="status" aria-live="polite"></p>
      </section>` : "";
    this.render(`
      <article class="card">
        <div class="detail-header">${severityBadge(alert.severity)} ${alert.verified ? '<span class="badge badge-verified">Verified by official</span>' : '<span class="badge badge-unverified">Unverified community report</span>'} <span class="badge badge-neutral">${alert.status === "active" ? "Active" : "Resolved"}</span></div>
        <h1>${escapeHtml(alert.title)}</h1>
        <p>${escapeHtml(alert.description).replace(/\n/g, "<br>")}</p>
        <ul class="info-list">
          <li><span class="label">Hazard type</span><strong>${escapeHtml(HAZARD_META[alert.hazard_type] || alert.hazard_type)}</strong></li>
          <li><span class="label">Affected purok</span><strong>${escapeHtml(alert.affected_purok)}</strong></li>
          <li><span class="label">Posted by</span><strong>${escapeHtml(alert.author_name || "Unknown")}</strong></li>
          <li><span class="label">Posted</span><strong>${formatDateTime(alert.created_at)}</strong></li>
          <li><span class="label">Last updated</span><strong>${formatDateTime(alert.updated_at || alert.created_at)}</strong></li>
        </ul>
        <div class="actions-row"><a class="btn btn-secondary" href="alerts.html">Back to all alerts</a></div>
      </article>
      ${management}
    `);
  }

  setActionStatus(message, isError = false) {
    const status = document.getElementById("alert-action-status");
    if (status) {
      status.textContent = message;
      status.style.color = isError ? "var(--danger)" : "var(--success)";
    }
  }
}
