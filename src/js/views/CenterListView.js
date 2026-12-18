import { View } from "./View.js";
import { escapeHtml } from "../helpers.js";
import { computeOccupancyPercent, getCapacityStatus, formatPeso } from "../logic.js";

export class CenterListView extends View {
  addHandlerFilter(handler) {
    document.getElementById("center-filters")?.addEventListener("submit", (event) => {
      event.preventDefault();
      handler({ purok: new FormData(event.currentTarget).get("purok") || "" });
    });
  }

  renderCenters(centers) {
    if (!centers.length) {
      this.render(`<div class="empty-state"><h2>No centers found</h2><p>Try a different purok filter.</p></div>`);
      return;
    }
    this.render(centers.map((center) => {
      const percent = computeOccupancyPercent(center);
      const status = getCapacityStatus(center);
      const statusClass = status === "Full" ? "badge-full" : status === "Filling up" ? "badge-filling" : "badge-available";
      const fillClass = status === "Full" ? "is-full" : status === "Filling up" ? "is-filling" : "";
      return `
        <article class="card center-card">
          <div class="center-head"><h3>${escapeHtml(center.name)}</h3><span class="badge ${statusClass}">${escapeHtml(status)}</span></div>
          <p class="alert-meta">${escapeHtml(center.address_purok)}</p>
          <div class="capacity-label"><span><strong>${center.current_occupants}</strong> / ${center.capacity} occupants</span><strong>${percent}%</strong></div>
          <div class="progress-track" role="meter" aria-label="Capacity used at ${escapeHtml(center.name)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><div class="progress-fill ${fillClass}" data-width="${percent}"></div></div>
          <ul class="info-list">
            <li><span class="label">Contact</span><strong>${escapeHtml(center.contact_number)}</strong></li>
            <li><span class="label">Relief fund</span><strong>${formatPeso(center.relief_fund_php)}</strong></li>
            <li><span class="label">Note</span><strong>${escapeHtml(center.status_note || "—")}</strong></li>
          </ul>
        </article>
      `;
    }).join(""));
    requestAnimationFrame(() => this.container.querySelectorAll(".progress-fill").forEach((el) => { el.style.width = `${el.dataset.width}%`; }));
  }

  fillCenterOptions(centers) {
    const select = document.getElementById("checkin-center");
    if (select) select.innerHTML = `<option value="">None</option>${centers.map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join("")}`;
  }
}
