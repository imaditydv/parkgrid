
document.addEventListener("DOMContentLoaded", () => {

  // ==================================
  // PARKGRID APP NAVIGATION
  // ==================================

  const screens = document.querySelectorAll(".screen");
  const navItems = document.querySelectorAll(".nav-item");

  function openScreen(screenName) {

    const target = document.getElementById(screenName);

    if (!target) return;

    screens.forEach(screen => {
      screen.classList.remove("active");
    });

    navItems.forEach(item => {
      item.classList.remove("active");
    });

    target.classList.add("active");

    const activeNav = document.querySelector(
      `.nav-item[data-screen="${screenName}"]`
    );

    if (activeNav) {
      activeNav.classList.add("active");
    }

    history.replaceState(null, "", "#" + screenName);

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  // Bottom navigation
  navItems.forEach(item => {

    item.addEventListener("click", () => {
      openScreen(item.dataset.screen);
    });

  });

  // Home quick action buttons
  document.querySelectorAll("[data-action]").forEach(button => {

    button.addEventListener("click", () => {

      const action = button.dataset.action;

      if (action === "explore") {
        openScreen("explore");
      }

      if (action === "bookings") {
        openScreen("bookings");
      }

      if (action === "host") {
        openScreen("host");
      }

      if (action === "profile") {
        openScreen("profile");
      }

    });

  });

  // Open screen from URL
  const initialScreen = location.hash.replace("#", "");

  if (initialScreen && document.getElementById(initialScreen)) {
    openScreen(initialScreen);
  }

  // ==================================
  // PWA INSTALLATION
  // ==================================

  let installPrompt = null;

  const installButton = document.getElementById("installBtn");

  window.addEventListener("beforeinstallprompt", event => {

    event.preventDefault();

    installPrompt = event;

    if (installButton) {
      installButton.style.display = "inline-flex";
      installButton.textContent = "↓ Install App";
    }

  });

  if (installButton) {

    installButton.addEventListener("click", async () => {

      if (!installPrompt) {

        alert(
          "If installation is unavailable, open your browser menu and choose Install App or Add to Home Screen."
        );

        return;
      }

      installPrompt.prompt();

      const result = await installPrompt.userChoice;

      if (result.outcome === "accepted") {
        installButton.textContent = "✓ Installed";
      }

      installPrompt = null;

    });

  }

  // Installation completed
  window.addEventListener("appinstalled", () => {

    if (installButton) {
      installButton.textContent = "✓ Installed";
    }

  });

  // ==================================
  // SERVICE WORKER
  // ==================================

  if ("serviceWorker" in navigator) {

    window.addEventListener("load", () => {

      navigator.serviceWorker.register("./sw.js")
        .then(registration => {
          console.log(
            "ParkGrid App service worker registered:",
            registration.scope
          );
        })
        .catch(error => {
          console.error(
            "ParkGrid App service worker error:",
            error
          );
        });

    });

  }

  console.log("ParkGrid App ready.");

});
