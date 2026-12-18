export class View {
  constructor(container) {
    if (!container) throw new Error("View requires a container element.");
    this.container = container;
  }

  render(markup) {
    this.container.innerHTML = markup;
  }

  renderError(message) {
    this.render(`<div class="empty-state" role="alert"><h2>Could not load data</h2><p>${message}</p></div>`);
  }

  renderSpinner(label = "Loading") {
    this.render(`<div class="spinner" role="status" aria-label="${label}"></div>`);
  }
}
