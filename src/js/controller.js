import { Model } from "./model.js";
import { HomeView } from "./views/HomeView.js";
import { AlertListView } from "./views/AlertListView.js";
import { AlertDetailView } from "./views/AlertDetailView.js";
import { AlertFormView } from "./views/AlertFormView.js";
import { CenterListView } from "./views/CenterListView.js";
import { CheckinView } from "./views/CheckinView.js";
import { AuthView } from "./views/AuthView.js";
import { escapeHtml, showToast } from "./helpers.js";

const model = new Model();
const page = location.pathname.split("/").pop() || "index.html";
const allowedPages = new Set(["index.html", "alerts.html", "alert-detail.html", "alert-form.html", "centers.html", "safety-tips.html"]);

await model.restoreSession();

function returnPageFromQuery() {
  const value = new URLSearchParams(location.search).get("return") || "";
  const name = value.split(/[\\/]/).pop();
  return allowedPages.has(name) ? name : "index.html";
}

function goToLogin(returnPage) {
  location.href = `login.html?return=${encodeURIComponent(returnPage)}`;
}

function setupNavigation() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  toggle?.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  const authItem = nav?.querySelector("li:last-child");
  if (!authItem) return;
  if (!model.isLoggedIn) {
    authItem.innerHTML = '<a href="login.html">Log in</a>';
    return;
  }
  const roleLabel = model.isOfficial ? "Official" : "Resident";
  authItem.innerHTML = `<span class="nav-user">${escapeHtml(model.state.user.full_name)} <small>${roleLabel}</small></span><button class="btn btn-sm btn-secondary" type="button" id="logout-btn">Log out</button>`;
  authItem.querySelector("#logout-btn")?.addEventListener("click", async () => {
    await model.logout();
    location.href = "index.html";
  });
}

async function initHome() {
  const view = new HomeView(document.getElementById("latest-alerts"));
  view.renderSpinner("Loading latest alerts");
  try {
    await model.loadAlerts({ limit: 3 });
    view.renderLatest(model.state.alerts);
    const stats = document.getElementById("stats-grid");
    if (stats) {
      const verified = model.state.alerts.filter((a) => a.verified).length;
      stats.children[0].querySelector(".stat-value").textContent = String(model.state.total || model.state.alerts.length);
      stats.children[1].querySelector(".stat-value").textContent = String(verified);
    }
  } catch (error) {
    view.renderError(error.message);
  }
}

async function initAlerts() {
  const view = new AlertListView(document.getElementById("alert-list"), document.getElementById("result-summary"), document.getElementById("pagination"));
  view.renderSpinner("Loading alerts");
  view.addHandlerFilter(async (filters) => {
    view.renderSpinner("Filtering alerts");
    try { await model.loadAlerts({ ...filters, page: 1 }); view.renderList(model.state.alerts, { total: model.state.total, page: model.state.alertQuery.page, limit: model.state.alertQuery.limit }); }
    catch (error) { view.renderError(error.message); }
  });
  view.addHandlerPage(async (pageNumber) => {
    view.renderSpinner("Loading page");
    try { await model.loadAlerts({ page: pageNumber }); view.renderList(model.state.alerts, { total: model.state.total, page: model.state.alertQuery.page, limit: model.state.alertQuery.limit }); }
    catch (error) { view.renderError(error.message); }
  });
  try { await model.loadAlerts(); view.renderList(model.state.alerts, { total: model.state.total, page: model.state.alertQuery.page, limit: model.state.alertQuery.limit }); }
  catch (error) { view.renderError(error.message); }
}

async function initAlertDetail() {
  const view = new AlertDetailView(document.getElementById("alert-detail"));
  view.renderSpinner("Loading alert");
  const id = new URLSearchParams(location.search).get("id");
  if (!id) { view.renderError("No alert was selected."); return; }
  try {
    const alert = await model.loadAlert(id);
    view.renderAlert(alert, model.isOfficial);
    view.container.addEventListener("click", async (event) => {
      const button = event.target.closest("button[data-alert-action]");
      if (!button || !model.isOfficial) return;
      const action = button.dataset.alertAction;
      try {
        if (action === "delete") {
          if (!window.confirm("Delete this alert?")) return;
          await model.deleteAlert(id);
          location.href = "alerts.html";
          return;
        }
        if (action === "verify") await model.verifyAlert(id, !view.alert.verified);
        if (action === "status") await model.setAlertStatus(id, view.alert.status === "active" ? "resolved" : "active");
        const updated = await model.loadAlert(id);
        view.renderAlert(updated, model.isOfficial);
        view.setActionStatus(action === "verify" ? (updated.verified ? "Alert verified." : "Verification removed.") : `Alert ${updated.status}.`);
        showToast("Alert updated.");
      } catch (error) {
        view.setActionStatus(error.message, true);
        showToast(error.message, true);
      }
    });
  } catch (error) {
    view.renderError(error.message);
  }
}

function initAlertForm() {
  const view = new AlertFormView(document.getElementById("alert-form"));
  const notice = document.querySelector("main .notice");
  if (notice) {
    notice.textContent = model.isOfficial
      ? "You are posting as a verified barangay official. Your alert will be marked verified automatically."
      : "You are posting as a resident. Officials will review and verify your report.";
  }
  document.getElementById("alert-role")?.closest(".field")?.remove();
  view.addHandlerSubmit(async (data, form) => {
    if (!model.isLoggedIn) {
      view.setStatus("Log in first to post an alert.", true);
      showToast("Log in first to post an alert.", true);
      setTimeout(() => goToLogin("alert-form.html"), 900);
      return;
    }
    try {
      await model.addAlert(data);
      form.reset();
      view.setStatus("Alert posted successfully. Redirecting...");
      showToast("Alert posted.");
      setTimeout(() => { location.href = "alerts.html"; }, 900);
    } catch (error) {
      view.setStatus(error.message, true);
      showToast(error.details ? Object.values(error.details).join(" ") : error.message, true);
    }
  });
}

async function initCenters() {
  const view = new CenterListView(document.getElementById("center-list"));
  view.renderSpinner("Loading centers");
  const checkinForm = document.getElementById("checkin-form");
  const checkin = model.isLoggedIn && checkinForm ? new CheckinView(checkinForm) : null;

  if (!checkin && checkinForm) {
    const intro = document.getElementById("checkin-title")?.nextElementSibling;
    if (intro) intro.textContent = "Log in to link your check-in to your account. Officials can view all check-ins.";
    const loginLink = document.createElement("a");
    loginLink.className = "btn btn-primary";
    loginLink.href = `login.html?return=${encodeURIComponent("centers.html")}`;
    loginLink.textContent = "Log in to check in";
    checkinForm.replaceWith(loginLink);
  }

  if (checkin) {
    checkin.addHandlerSubmit(async (data, form) => {
      try {
        const centerOption = document.getElementById("checkin-center")?.selectedOptions[0];
        const center_name = centerOption?.value ? centerOption.textContent : null;
        await model.addCheckin({ ...data, center_name });
        form.reset();
        checkin.setStatus(`Check-in saved for ${model.state.user.full_name}. Thank you.`);
        showToast("Check-in saved.");
      } catch (error) {
        checkin.setStatus(error.message, true);
        showToast(error.message, true);
      }
    });
  }

  try { await model.loadCenters(); view.renderCenters(model.state.centers); view.fillCenterOptions(model.state.centers); }
  catch (error) { view.renderError(error.message); }
}

function initAuth() {
  const isLogin = page === "login.html";
  const form = document.getElementById(isLogin ? "login-form" : "register-form");
  if (!form) return;
  const view = new AuthView(form);
  view.addHandlerSubmit(async (data) => {
    try {
      const result = isLogin ? await model.login(data) : await model.register(data);
      view.setStatus(`Welcome, ${result.user.full_name}!`);
      showToast("Signed in.");
      setTimeout(() => { location.href = returnPageFromQuery(); }, 800);
    } catch (error) {
      view.setStatus(error.details ? Object.values(error.details).join(" ") : error.message, true);
    }
  });
}

setupNavigation();
if (page === "index.html") initHome();
else if (page === "alerts.html") initAlerts();
else if (page === "alert-detail.html") initAlertDetail();
else if (page === "alert-form.html") initAlertForm();
else if (page === "centers.html") initCenters();
else if (page === "login.html" || page === "register.html") initAuth();
