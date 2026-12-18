(function () {
  function showMessage() {
    document.body.innerHTML = `
      <div class="container">
        <div class="card" style="max-width:680px;margin:0 auto;text-align:center">
          <h1>Open this app through the server</h1>
          <p>You opened <code>index.html</code> directly from your disk (<code>file://</code>). Browsers block JavaScript modules and API calls from <code>file://</code>.</p>
          <p>Run <code>npm run dev</code> in the project folder, then open <a href="http://localhost:3000">http://localhost:3000</a>.</p>
        </div>
      </div>
    `;
  }

  function startApp() {
    const script = document.createElement("script");
    script.type = "module";
    script.src = "js/controller.js";
    document.body.append(script);
  }

  const ready = document.readyState !== "loading";

  if (location.protocol === "file:") {
    if (ready) showMessage();
    else document.addEventListener("DOMContentLoaded", showMessage, { once: true });
  } else if (ready) {
    startApp();
  } else {
    document.addEventListener("DOMContentLoaded", startApp, { once: true });
  }
})();
