import { View } from "./View.js";
import { escapeHtml } from "../helpers.js";
import { SEVERITY_META, HAZARD_META } from "../config.js";
import { sortAlertsByPriority, formatDateTime } from "../logic.js";

function icon(name) {
  const paths = {
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
    eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/>',
    triangle: '<path d="M12 3 2 20h20L12 3Z"/><path d="M12 9v5"/><path d="M12 17h.01"/>',
    arrow: '<path d="M12 3v13"/><path d="m6 11 6 6 6-6"/><path d="M4 21h16"/>'
  };
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${paths[name] || paths.info}</svg>`;
}

export function severityBadge(severity) {
  const meta = SEVERITY_META[severity] || { label: severity, icon: "info" };
  return `<span class="badge badge-${escapeHtml(severity)}">${icon(meta.icon)} ${escapeHtml(meta.label)}</span>`;
}

export class AlertListView extends View {
  constructor(container, summary, pagination) {
    super(container);
    this.summary = summary;
    this.pagination = pagination;
  }

  addHandlerFilter(handler) {
    document.getElementById("alert-filters")?.addEventListener("submit", (event) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      handler(Object.fromEntries(form.entries()));
    });
  }

  addHandlerPage(handler) {
    this.pagination?.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-page]");
      if (button) handler(Number(button.dataset.page));
    });
  }

  renderList(alerts, meta = {}) {
    if (!alerts.length) {
      this.render(`<div class="empty-state"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 9v4"/><path d="M12 17h.01"/><circle cx="12" cy="12" r="9"/></svg><h2>No alerts found</h2><p>Try removing a filter or check back later. Verified official alerts appear here first.</p></div>`);
    } else {
      this.render(sortAlertsByPriority(alerts).map((alert) => `
        <article class="card alert-card sev-${escapeHtml(alert.severity)}">
          <div class="detail-header">${severityBadge(alert.severity)} ${alert.verified ? '<span class="badge badge-verified">Verified</span>' : '<span class="badge badge-unverified">Unverified report</span>'}</div>
          <h3><a href="alert-detail.html?id=${alert.id}">${escapeHtml(alert.title)}</a></h3>
          <p>${escapeHtml(alert.description.slice(0, 140))}${alert.description.length > 140 ? "…" : ""}</p>
          <div class="alert-meta"><span class="tag">${escapeHtml(HAZARD_META[alert.hazard_type] || alert.hazard_type)}</span><span>${escapeHtml(alert.affected_purok)}</span><span>${formatDateTime(alert.created_at)}</span></div>
        </article>
      `).join(""));
    }
    if (this.summary) this.summary.textContent = meta.total ? `Showing ${alerts.length} of ${meta.total} alerts.` : "";
    this.renderPagination(meta);
  }

  renderPagination(meta) {
    if (!this.pagination || !meta.total) { if (this.pagination) this.pagination.innerHTML = ""; return; }
    const totalPages = Math.ceil(meta.total / meta.limit);
    const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
    this.pagination.innerHTML = pages.map((page) => `<button class="btn btn-sm btn-secondary" data-page="${page}" ${page === meta.page ? 'aria-current="page"' : ""}>${page}</button>`).join("");
  }
}
