
document.addEventListener("DOMContentLoaded", () => {
  const screens = document.querySelectorAll(".screen");
  const navItems = document.querySelectorAll(".nav-item");
  const screenButtons = document.querySelectorAll("[data-screen]");
  const installBtn = document.getElementById("installBtn");

  // SCREEN NAVIGATION
  function showScreen(screenName) {
    const target = document.getElementById(screenName);

    if (!target || !target.classList.contains("screen")) return;

    screens.forEach(screen => {
      screen.classList.toggle("active", screen.id === screenName);
    });

    navItems.forEach(item => {
      const isActive = item.dataset.screen === screenName;

      item.classList.toggle("active", isActive);

      if (isActive) {
        item.setAttribute("aria-current", "page");
      } else {
        item.removeAttribute("aria-current");
      }
    });

    history.replaceState(null, "", "#" + screenName);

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

  // OPEN SCREEN FROM URL HASH
  const initialScreen = window.location.hash.replace("#", "");

  if (initialScreen && document.getElementById(initialScreen)) {
    showScreen(initialScreen);
  } else {
    showScreen("home");
  }

  // PWA INSTALL
  let installPrompt = null;

  if (installBtn) {
    installBtn.style.display = "none";
  }

  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;

    if (installBtn) {
      installBtn.style.display = "block";
      installBtn.textContent = "Install App";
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

      const result = await installPrompt.userChoice;

      if (result.outcome === "accepted") {
        installBtn.style.display = "none";
      }

      installPrompt = null;
    });
  }

  window.addEventListener("appinstalled", () => {
    if (installBtn) {
      installBtn.style.display = "none";
    }
  });

  // SERVICE WORKER
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", async () => {
      try {
        const registration = await navigator.serviceWorker.register("./sw.js");

        console.log("ParkGrid App service worker registered.");

        registration.update().catch(error => {
          console.log("Service worker update check:", error);
        });

        registration.addEventListener("updatefound", () => {
          const newWorker = registration.installing;

          if (!newWorker) return;

          newWorker.addEventListener("statechange", () => {
            if (
              newWorker.state === "installed" &&
              navigator.serviceWorker.controller
            ) {
              console.log("A new ParkGrid App version is ready.");
            }
          });
        });

      } catch (error) {
        console.error("Service worker registration failed:", error);
      }
    });
  }
});
