export class ValidationError extends Error {
  constructor(message, field = "") {
    super(message);
    this.name = "ValidationError";
    this.field = field;
  }
}

const HAZARDS = ["typhoon", "flood", "earthquake", "landslide", "fire", "other"];
const SEVERITIES = ["advisory", "watch", "warning", "evacuate"];
const SEVERITY_RANK = { advisory: 1, watch: 2, warning: 3, evacuate: 4 };

export function validateAlert(alert) {
  const errors = [];
  if (!alert || typeof alert !== "object") throw new ValidationError("Alert must be an object.");
  const title = String(alert.title ?? "").trim();
  const description = String(alert.description ?? "").trim();
  const hazard_type = String(alert.hazard_type ?? "").trim();
  const severity = String(alert.severity ?? "").trim();
  const affected_purok = String(alert.affected_purok ?? "").trim();
  if (title.length < 5 || title.length > 120) errors.push("Title must be 5-120 characters.");
  if (description.length < 10 || description.length > 1000) errors.push("Description must be 10-1000 characters.");
  if (!HAZARDS.includes(hazard_type)) errors.push("Select a valid hazard type.");
  if (!SEVERITIES.includes(severity)) errors.push("Select a valid severity.");
  if (!affected_purok) errors.push("Affected purok is required.");
  if (errors.length) throw new ValidationError(errors.join(" "), "alert");
  return { title, description, hazard_type, severity, affected_purok, status: alert.status === "resolved" ? "resolved" : "active" };
}

export function validateCenter(center) {
  if (!center || typeof center !== "object") throw new ValidationError("Center must be an object.");
  const name = String(center.name ?? "").trim();
  const address_purok = String(center.address_purok ?? "").trim();
  const capacity = Number(center.capacity);
  const current_occupants = Number(center.current_occupants);
  const relief_fund_php = Number(center.relief_fund_php);
  const errors = [];
  if (name.length < 3) errors.push("Center name is required.");
  if (!address_purok) errors.push("Address/purok is required.");
  if (!Number.isFinite(capacity) || capacity <= 0) errors.push("Capacity must be greater than 0.");
  if (!Number.isFinite(current_occupants) || current_occupants < 0 || current_occupants > capacity) errors.push("Occupants must be between 0 and capacity.");
  if (!Number.isFinite(relief_fund_php) || relief_fund_php < 0) errors.push("Relief fund must be 0 or more.");
  if (errors.length) throw new ValidationError(errors.join(" "), "center");
  return { name, address_purok, capacity, current_occupants, relief_fund_php, contact_number: String(center.contact_number ?? "").trim(), status_note: String(center.status_note ?? "").trim() };
}

export function computeOccupancyPercent(center) {
  if (!center || !Number.isFinite(Number(center.capacity)) || Number(center.capacity) <= 0) throw new ValidationError("Capacity must be greater than 0.", "capacity");
  const occupants = Number(center.current_occupants);
  if (!Number.isFinite(occupants) || occupants < 0) throw new ValidationError("Occupants must be 0 or more.", "current_occupants");
  return Math.round((occupants / Number(center.capacity)) * 100);
}

export function getCapacityStatus(center) {
  const pct = computeOccupancyPercent(center);
  if (pct >= 100) return "Full";
  if (pct >= 70) return "Filling up";
  return "Available";
}

export function getSeverityRank(severity) {
  if (!SEVERITIES.includes(severity)) throw new ValidationError("Invalid severity.", "severity");
  return SEVERITY_RANK[severity];
}

export function sortAlertsByPriority(alerts) {
  if (!Array.isArray(alerts)) throw new ValidationError("Alerts must be an array.", "alerts");
  return [...alerts].sort((a, b) => {
    const verifiedDiff = Number(b.verified || 0) - Number(a.verified || 0);
    if (verifiedDiff) return verifiedDiff;
    const rankDiff = getSeverityRank(b.severity) - getSeverityRank(a.severity);
    if (rankDiff) return rankDiff;
    return new Date(b.created_at) - new Date(a.created_at);
  });
}

export function formatPeso(amount) {
  const value = Number(amount);
  if (!Number.isFinite(value)) throw new ValidationError("Amount must be a number.", "amount");
  return new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(value);
}

export function formatDateTime(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) throw new ValidationError("Invalid date.", "date");
  return new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila", dateStyle: "medium", timeStyle: "short"
  }).format(date);
}
