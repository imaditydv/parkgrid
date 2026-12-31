
document.addEventListener("DOMContentLoaded", () => {

  // SCREEN NAVIGATION
  const screens = document.querySelectorAll(".screen");
  const navItems = document.querySelectorAll(".nav-item");
  const screenButtons = document.querySelectorAll("[data-screen]");

  function showScreen(screenName) {
    screens.forEach(screen => {
      screen.classList.toggle("active", screen.id === screenName);
    });

    navItems.forEach(item => {
      item.classList.toggle(
        "active",
        item.dataset.screen === screenName
      );
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  screenButtons.forEach(button => {
    button.addEventListener("click", () => {
      showScreen(button.dataset.screen);
    });
  });

  // PWA INSTALL
  let installPrompt = null;
  const installBtn = document.getElementById("installBtn");

  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;

    if (installBtn) {
      installBtn.style.display = "block";
    }
  });

  if (installBtn) {
    installBtn.addEventListener("click", async () => {

      if (!installPrompt) {
        alert(
          "To install ParkGrid, open your browser menu and select Install App or Add to Home Screen."
        );
        return;
      }

      installPrompt.prompt();

      await installPrompt.userChoice;
      installPrompt = null;
    });
  }

  // SERVICE WORKER
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("./sw.js")
        .then(() => {
          console.log("ParkGrid App service worker registered.");
        })
        .catch(error => {
          console.error("Service worker registration failed:", error);
        });
    });
  }

});
