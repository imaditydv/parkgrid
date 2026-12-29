
(() => {
  let deferredPrompt = null;

  const installButtons = [
    document.getElementById('pwa-install-btn'),
    document.getElementById('mobile-pwa-install'),
    document.getElementById('install-app-btn')
  ].filter(Boolean);

  // Register service worker independently of install buttons
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', async () => {
      try {
        const registration = await navigator.serviceWorker.register('./sw.js', {
          scope: './'
        });

        console.log('ParkGrid Service Worker registered:', registration.scope);
      } catch (error) {
        console.error('Service Worker registration failed:', error);
      }
    });
  }

  // Hide install buttons until browser allows installation
  installButtons.forEach(button => {
    button.hidden = true;
  });

  // Capture Android Chrome install prompt
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferredPrompt = event;

    installButtons.forEach(button => {
      button.hidden = false;
    });

    console.log('ParkGrid installation is available');
  });

  // Handle install button clicks
  installButtons.forEach(button => {
    button.addEventListener('click', async () => {
      if (!deferredPrompt) {
        alert('ParkGrid installation is not currently available. Open Chrome menu and select Install app or Add to Home screen.');
        return;
      }

      deferredPrompt.prompt();

      const result = await deferredPrompt.userChoice;

      console.log('Installation result:', result.outcome);

      deferredPrompt = null;

      installButtons.forEach(item => {
        item.hidden = true;
      });
    });
  });

  // Detect successful installation
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;

    installButtons.forEach(button => {
      button.hidden = true;
    });

    console.log('ParkGrid installed successfully');
  });
})();
