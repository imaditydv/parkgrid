/* Host Dashboard: Add Spot + Client Photo Compression + QR Camera Scanner */
(function () {
  let compressedPhoto = '';
  let html5Scanner = null;

  function compressImage(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const maxW = 720;
          const scale = Math.min(1, maxW / img.width);
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.72));
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function switchTab(tab) {
    const isList = tab === 'list';
    document.getElementById('host-tab-list').classList.toggle('active', isList);
    document.getElementById('host-tab-manage').classList.toggle('active', !isList);
    document.getElementById('host-panel-list').hidden = !isList;
    document.getElementById('host-panel-manage').hidden = isList;

    if (isList) {
      stopScanner();
      window.ParkGridMap.initHostPicker((lat, lng) => {
        document.getElementById('host-lat').value = lat.toFixed(6);
        document.getElementById('host-lng').value = lng.toFixed(6);
      });
    } else {
      renderManageLists();
    }
  }

  function renderManageLists() {
    const esc = window.ParkGridStore.escapeHtml;
    const spotsBox = document.getElementById('host-spots-list');
    const bkBox = document.getElementById('host-bookings-list');
    if (!spotsBox || !bkBox) return;

    const bookings = window.ParkGridStore.getBookings();
    bkBox.innerHTML = bookings.length
      ? bookings.map((b) => `
          <div class="manage-item">
            <div class="manage-info">
              <strong>${esc(b.token)} &bull; ${esc(b.vehicleNumber)}</strong>
              <span>${esc(b.spotTitle)} &bull; ₹${Number(b.totalAmount)} &bull; Status: ${esc(b.status.toUpperCase())}</span>
            </div>
            <div class="manage-actions">
              ${b.status === 'confirmed' ? `<button type="button" class="btn btn-primary btn-sm" data-checkin="${esc(b.token)}">Check In</button>` : ''}
              ${b.status !== 'completed' ? `<button type="button" class="btn btn-ghost btn-sm" data-finish="${esc(b.id)}">End &amp; Release</button>` : ''}
            </div>
          </div>
        `).join('')
      : '<div class="empty-state">No incoming bookings yet. Book any spot in Parker view to test check-in.</div>';

    bkBox.querySelectorAll('[data-checkin]').forEach((btn) => {
      btn.addEventListener('click', () => {
        try {
          window.ParkGridStore.verifyCheckIn(btn.getAttribute('data-checkin'));
          window.ParkGridUI.toast('Driver checked in successfully!');
          renderManageLists();
        } catch (err) {
          window.ParkGridUI.toast(err.message, true);
        }
      });
    });

    bkBox.querySelectorAll('[data-finish]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.ParkGridStore.completeBooking(btn.getAttribute('data-finish'));
        window.ParkGridUI.toast('Parking ended. Spot is green again on the map!');
        renderManageLists();
      });
    });

    const spots = window.ParkGridStore.getSpots();
    spotsBox.innerHTML = spots.map((s) => `
      <div class="manage-item">
        <div class="manage-info">
          <strong>${esc(s.title)}</strong>
          <span>${esc(s.area)}, ${esc(s.city)} &bull; ₹${Number(s.hourlyRate)}/hr &bull; ${s.isAvailable ? 'Available' : 'Occupied'}</span>
        </div>
        <div class="manage-actions">
          <button type="button" class="btn ${s.isAvailable ? 'btn-danger' : 'btn-primary'} btn-sm" data-toggle-spot="${esc(s.id)}">
            ${s.isAvailable ? 'Mark Full' : 'Mark Open'}
          </button>
        </div>
      </div>
    `).join('');

    spotsBox.querySelectorAll('[data-toggle-spot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.ParkGridStore.toggleSpotAvailability(btn.getAttribute('data-toggle-spot'));
        renderManageLists();
      });
    });
  }

  function startScanner() {
    const status = document.getElementById('scan-status');
    const startBtn = document.getElementById('btn-start-scan');
    const stopBtn = document.getElementById('btn-stop-scan');

    if (typeof Html5Qrcode === 'undefined') {
      status.textContent = 'QR scanner library failed to load. Use manual token entry below.';
      return;
    }

    html5Scanner = new Html5Qrcode('qr-reader');
    status.textContent = 'Requesting camera permission...';
    startBtn.hidden = true;
    stopBtn.hidden = false;

    html5Scanner.start(
      { facingMode: 'environment' },
      { fps: 10, qrbox: { width: 210, height: 210 } },
      (decodedText) => {
        try {
          const bk = window.ParkGridStore.verifyCheckIn(decodedText);
          window.ParkGridUI.toast(`Verified ${bk.vehicleNumber} (${bk.token})`);
          stopScanner();
          renderManageLists();
        } catch (err) {
          status.textContent = err.message;
        }
      },
      () => {}
    ).then(() => {
      status.textContent = 'Point camera at driver QR parking pass.';
    }).catch(() => {
      status.textContent = 'Camera unavailable or blocked. Use manual token verification below.';
      startBtn.hidden = false;
      stopBtn.hidden = true;
    });
  }

  function stopScanner() {
    const startBtn = document.getElementById('btn-start-scan');
    const stopBtn = document.getElementById('btn-stop-scan');
    if (html5Scanner) {
      html5Scanner.stop().catch(() => {}).finally(() => {
        html5Scanner = null;
        if (startBtn) startBtn.hidden = false;
        if (stopBtn) stopBtn.hidden = true;
      });
    }
  }

  function initHost() {
    document.getElementById('host-tab-list')?.addEventListener('click', () => switchTab('list'));
    document.getElementById('host-tab-manage')?.addEventListener('click', () => switchTab('manage'));
    document.getElementById('btn-start-scan')?.addEventListener('click', startScanner);
    document.getElementById('btn-stop-scan')?.addEventListener('click', stopScanner);

    document.getElementById('btn-manual-verify')?.addEventListener('click', () => {
      const inp = document.getElementById('manual-token-input');
      try {
        const bk = window.ParkGridStore.verifyCheckIn(inp.value);
        window.ParkGridUI.toast(`Checked in ${bk.vehicleNumber} (${bk.token})!`);
        inp.value = '';
        renderManageLists();
      } catch (err) {
        window.ParkGridUI.toast(err.message, true);
      }
    });

    document.getElementById('host-use-center')?.addEventListener('click', () => {
      const c = window.ParkGridMap.getCenter();
      document.getElementById('host-lat').value = c.lat.toFixed(6);
      document.getElementById('host-lng').value = c.lng.toFixed(6);
      window.ParkGridMap.setHostPickerCoords(c.lat, c.lng);
    });

    document.getElementById('host-photo')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      const preview = document.getElementById('host-photo-preview');
      if (!file) return;
      compressedPhoto = await compressImage(file);
      preview.innerHTML = `<img src="${compressedPhoto}" alt="Driveway preview" />`;
      preview.hidden = false;
    });

    document.getElementById('host-spot-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const vtypes = Array.from(document.querySelectorAll('input[name="host-vtype"]:checked')).map((el) => el.value);
      const spot = window.ParkGridStore.addSpot({
        title: document.getElementById('host-title').value,
        area: document.getElementById('host-area').value,
        city: document.getElementById('host-city').value,
        pincode: document.getElementById('host-pincode').value,
        exactAddress: document.getElementById('host-address').value,
        rate: document.getElementById('host-rate').value,
        hourlyRate: document.getElementById('host-rate').value,
        openFrom: document.getElementById('host-open').value,
        openTill: document.getElementById('host-close').value,
        lat: document.getElementById('host-lat').value,
        lng: document.getElementById('host-lng').value,
        vehicleTypes: vtypes,
        photoUrl: compressedPhoto
      });

      e.target.reset();
      compressedPhoto = '';
      const preview = document.getElementById('host-photo-preview');
      preview.hidden = true;
      preview.innerHTML = '';

      document.getElementById('host-modal').hidden = true;
      window.ParkGridMap.flyToSpot(spot);
      window.ParkGridUI.toast(`Published "${spot.title}" live on the 3D map!`);
    });
  }

  function openHostModal(tab = 'list') {
    document.getElementById('host-modal').hidden = false;
    switchTab(tab);
  }

  window.ParkGridHost = { initHost, openHostModal, stopScanner, renderManageLists };
})();