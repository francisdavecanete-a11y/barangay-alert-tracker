import { API_BASE } from "./config.js";

export class Model {
  constructor() {
    this.state = {
      alerts: [], centers: [], checkins: [], user: null,
      alertQuery: { q: "", severity: "", hazard: "", purok: "", page: 1, limit: 9 },
      centerQuery: { purok: "" },
      loading: false, error: ""
    };
    this.listeners = new Set();
  }

  get isLoggedIn() {
    return Boolean(this.state.user);
  }

  get isOfficial() {
    return this.state.user?.role === "official";
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    this.listeners.forEach((listener) => listener(this.state));
  }

  async restoreSession() {
    if (!localStorage.getItem("ba_token")) return;
    try {
      const result = await this.request("/auth/me");
      this.state.user = result.user;
    } catch {
      localStorage.removeItem("ba_token");
      this.state.user = null;
    }
    this.notify();
  }

  async request(path, options = {}) {
    const token = localStorage.getItem("ba_token");
    const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
    if (token) headers.Authorization = `Bearer ${token}`;
    let response;
    try {
      response = await fetch(`${API_BASE}${path}`, { ...options, headers });
    } catch {
      throw new Error("Cannot reach the API. Run npm run dev, then open http://localhost:3000.");
    }
    let payload = null;
    if (response.status !== 204) {
      const text = await response.text();
      try {
        payload = text ? JSON.parse(text) : null;
      } catch {
        payload = { error: `Request failed (${response.status})` };
      }
    }
    if (!response.ok) {
      const fallback = response.status === 405
        ? "Wrong server. Open http://localhost:3000 using npm run dev, not Live Server."
        : `Request failed (${response.status})`;
      const error = new Error(payload?.error || fallback);
      error.status = response.status;
      error.details = payload?.details;
      throw error;
    }
    return payload;
  }

  async loadAlerts(params = this.state.alertQuery) {
    this.state.alertQuery = { ...this.state.alertQuery, ...params };
    const query = new URLSearchParams(Object.entries(this.state.alertQuery).filter(([, v]) => v !== "" && v !== null));
    const result = await this.request(`/alerts?${query}`);
    this.state.alerts = result.data;
    this.state.total = result.total;
    this.notify();
  }

  async loadAlert(id) {
    return this.request(`/alerts/${encodeURIComponent(id)}`);
  }

  async addAlert(payload) {
    const created = await this.request("/alerts", { method: "POST", body: JSON.stringify(payload) });
    await this.loadAlerts();
    return created;
  }

  async loadCenters(params = this.state.centerQuery) {
    this.state.centerQuery = { ...this.state.centerQuery, ...params };
    const query = new URLSearchParams(Object.entries(this.state.centerQuery).filter(([, v]) => v !== ""));
    const result = await this.request(`/centers?${query}`);
    this.state.centers = result.data;
    this.notify();
  }

  async addCheckin(payload) {
    return this.request("/checkins", { method: "POST", body: JSON.stringify(payload) });
  }

  async loadCheckins() {
    return this.request("/checkins");
  }

  async verifyAlert(id, verified) {
    return this.request(`/alerts/${encodeURIComponent(id)}/verify`, {
      method: "PATCH", body: JSON.stringify({ verified })
    });
  }

  async setAlertStatus(id, status) {
    return this.request(`/alerts/${encodeURIComponent(id)}/status`, {
      method: "PATCH", body: JSON.stringify({ status })
    });
  }

  async deleteAlert(id) {
    return this.request(`/alerts/${encodeURIComponent(id)}`, { method: "DELETE" });
  }

  async updateCenter(id, payload) {
    return this.request(`/centers/${encodeURIComponent(id)}`, {
      method: "PUT", body: JSON.stringify(payload)
    });
  }

  async login(credentials) {
    const result = await this.request("/auth/login", { method: "POST", body: JSON.stringify(credentials) });
    localStorage.setItem("ba_token", result.token);
    this.state.user = result.user;
    this.notify();
    return result;
  }

  async register(payload) {
    const result = await this.request("/auth/register", { method: "POST", body: JSON.stringify(payload) });
    localStorage.setItem("ba_token", result.token);
    this.state.user = result.user;
    this.notify();
    return result;
  }

  async logout() {
    try {
      await this.request("/auth/logout", { method: "POST" });
    } catch {
      localStorage.removeItem("ba_token");
    }
    localStorage.removeItem("ba_token");
    this.state.user = null;
    this.notify();
  }
}
