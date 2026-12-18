import { View } from "./View.js";
import { severityBadge } from "./AlertListView.js";
import { escapeHtml } from "../helpers.js";
import { sortAlertsByPriority } from "../logic.js";
import { HAZARD_META } from "../config.js";

export class HomeView extends View {
  renderLatest(alerts) {
    if (!alerts.length) { this.render('<div class="empty-state"><p>No alerts right now.</p></div>'); return; }
    this.render(sortAlertsByPriority(alerts).slice(0, 3).map((alert) => `
      <article class="card alert-card sev-${escapeHtml(alert.severity)}">
        <div class="detail-header">${severityBadge(alert.severity)}</div>
        <h3><a href="alert-detail.html?id=${alert.id}">${escapeHtml(alert.title)}</a></h3>
        <p>${escapeHtml(alert.affected_purok)} &middot; ${escapeHtml(HAZARD_META[alert.hazard_type] || alert.hazard_type)}</p>
      </article>
    `).join(""));
  }
}
