(() => {
  let deferredPrompt = null;

  const installButton = document.getElementById('install-app-btn');

  if (!installButton) return;

  // Register service worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', async () => {
      try {
        await navigator.serviceWorker.register('./sw.js');
      } catch (error) {
        console.error('Service worker registration failed:', error);
      }
    });
  }

  // Capture browser installation prompt
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();

    deferredPrompt = event;
    installButton.hidden = false;
  });

  // Install button
  installButton.addEventListener('click', async () => {
    if (!deferredPrompt) {
      alert(
        'To install ParkGrid on iPhone: open Safari, tap Share, then Add to Home Screen. On Android, use your browser menu and select Install App or Add to Home Screen.'
      );
      return;
    }

    deferredPrompt.prompt();

    const result = await deferredPrompt.userChoice;

    if (result.outcome === 'accepted') {
      installButton.hidden = true;
    }

    deferredPrompt = null;
  });

  // Detect completed installation
  window.addEventListener('appinstalled', () => {
    installButton.hidden = true;
    deferredPrompt = null;
  });
})();