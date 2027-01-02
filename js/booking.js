
/* Booking Flow + 3D Flippable Glass QR Parking Pass */
(function () {
  const esc = () => window.ParkGridStore.escapeHtml;
  let timerInterval = null;

  function openBookingModal(spotId) {
    const spot = window.ParkGridStore.getSpots().find(
      (s) => s.id === spotId
    );

    const modal = document.getElementById('booking-modal');
    const body = document.getElementById('booking-modal-body');

    if (!spot || !modal || !body) return;

    const e = esc();
    const user = window.ParkGridStore.getUser();

    if (!spot.isAvailable) {
      body.innerHTML = `
        <div class="modal-header">
          <span class="section-kicker" style="color:var(--danger)">
            Currently Occupied
          </span>
          <h3>${e(spot.title)}</h3>
          <p class="muted small">
            ${e(spot.area)}, ${e(spot.city)} &bull;
            Try another available parking bay.
          </p>
        </div>
        <button type="button" class="btn btn-ghost btn-block"
          data-close-modal="booking-modal">
          Back to Map
        </button>
      `;

      modal.hidden = false;
      return;
    }

    body.innerHTML = `
      <div class="modal-header">
        <span class="section-kicker">Instant Reservation</span>
        <h3>${e(spot.title)}</h3>
        <p class="muted small">
          ${e(spot.area)}, ${e(spot.city)}
          (${e(spot.pincode || '')})
          &bull; Host: ${e(spot.hostName || 'Host')}
          &starf; ${Number(spot.rating || 0).toFixed(1)}
        </p>
      </div>

      <form id="confirm-booking-form" class="host-form">

        <label class="field">
          <span>Vehicle Registration Number *</span>
          <input
            type="text"
            id="bk-vehicle"
            value="${e(user?.vehicle || '')}"
            placeholder="e.g. UP 62 AB 1234"
            required
          />
        </label>

        <label class="field">
          <span>Duration (Hours) *</span>
          <select id="bk-hours">
            ${[1, 2, 3, 4, 6, 8, 12].map((h) =>
              `<option value="${h}">
                ${h} hour${h > 1 ? 's' : ''}
              </option>`
            ).join('')}
          </select>
        </label>

        <div class="book-summary">
          <div class="sum-row">
            <span>Hourly rate</span>
            <span class="tabular">
              ₹${Number(spot.hourlyRate)} / hr
            </span>
          </div>

          <div class="sum-row">
            <span>Platform safety fee</span>
            <span class="accent">₹0 (Hackathon Demo)</span>
          </div>

          <div class="sum-row sum-total">
            <span>Total payable (Test UPI)</span>
            <span class="tabular" id="bk-total">
              ₹${Number(spot.hourlyRate)}
            </span>
          </div>
        </div>

        <p class="muted small">
          Exact gate address and host contact unlock after
          demo confirmation.
        </p>

        <button type="submit" class="btn btn-primary btn-block">
          Generate 3D QR Parking Pass
        </button>

      </form>
    `;

    modal.hidden = false;

    const hoursSel = document.getElementById('bk-hours');
    const totalEl = document.getElementById('bk-total');

    hoursSel.addEventListener('change', () => {
      totalEl.textContent =
        `₹${Number(spot.hourlyRate) * Number(hoursSel.value)}`;
    });

    document.getElementById('confirm-booking-form')
      .addEventListener('submit', (ev) => {
        ev.preventDefault();

        try {
          const vehicleNumber =
            document.getElementById('bk-vehicle').value.trim();

          const booking = window.ParkGridStore.createBooking({
            spotId: spot.id,
            vehicleNumber,
            hours: hoursSel.value
          });

          window.ParkGridUI.toast(
            `Spot locked! Token ${booking.token} generated.`
          );

          renderPassInsideBooking(booking);

        } catch (err) {
          window.ParkGridUI.toast(err.message, true);
        }
      });
  }

  function formatRemaining(ms) {
    if (ms <= 0) return '00:00:00';

    const totalSec = Math.floor(ms / 1000);
    const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
    const m = String(
      Math.floor((totalSec % 3600) / 60)
    ).padStart(2, '0');
    const s = String(totalSec % 60).padStart(2, '0');

    return `${h}:${m}:${s}`;
  }

  function buildPassCardEl(bk) {
    const e = esc();
    const wrap = document.createElement('div');

    wrap.className = 'pass-perspective';

    const statusLabel =
      bk.status === 'checked_in'
        ? 'Checked In'
        : bk.status === 'completed'
          ? 'Completed'
          : 'Confirmed';

    // FIXED: Correct Google Maps Directions URL.
    const hasCoordinates =
      Number.isFinite(Number(bk.lat)) &&
      Number.isFinite(Number(bk.lng)) &&
      bk.lat !== null &&
      bk.lng !== null;

    const destination = hasCoordinates
      ? `${bk.lat},${bk.lng}`
      : [bk.exactAddress, bk.area, bk.city]
          .filter(Boolean)
          .join(', ');

    const dirUrl =
      `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;

    wrap.innerHTML = `
      <div
        class="pass-card"
        data-pass-id="${e(bk.id)}"
        title="Tap to flip for QR & Gate Address"
      >

        <div class="pass-face pass-front">

          <div class="pass-top">
            <strong class="brand-text" style="font-size:1.05rem;">
              Park<span class="accent">Grid</span> Pass
            </strong>

            <span class="pass-status ${e(bk.status)}">
              ${statusLabel}
            </span>
          </div>

          <div>
            <div class="muted small" style="margin-bottom:4px;">
              ${e(bk.spotTitle)}
            </div>

            <div style="font-weight:600;font-size:0.9rem;">
              ${e(bk.area)}
            </div>
          </div>

          <div class="pass-plate">
            ${e(bk.vehicleNumber)}
          </div>

          <div class="pass-top">
            <div>
              <div class="muted small">Token</div>
              <strong class="tabular">
                ${e(bk.token)}
              </strong>
            </div>

            <div style="text-align:right;">
              <div class="muted small">
                ${bk.status === 'completed' ? 'Total Paid' : 'Time Left'}
              </div>

              <div
                class="pass-timer tabular"
                data-expires="${bk.expiresAt}"
                data-status="${e(bk.status)}"
              >
                ${
                  bk.status === 'completed'
                    ? '₹' + Number(bk.totalAmount)
                    : formatRemaining(bk.expiresAt - Date.now())
                }
              </div>
            </div>
          </div>

          <div class="muted small" style="text-align:center;">
            Tap card to flip for QR Code &amp; Gate Address &#x21BB;
          </div>

        </div>

        <div class="pass-face pass-back">

          <div class="muted small">
            Show this QR at Host Gate
          </div>

          <div class="qr-box" id="qr-${e(bk.id)}"></div>

          <strong class="tabular">
            ${e(bk.token)}
          </strong>

          <p class="pass-addr">
            <strong>Unlocked Address:</strong><br/>
            ${e(bk.exactAddress || bk.area || 'Address unavailable')}
          </p>

          <div style="display:flex;gap:8px;width:100%;">

            <a
              href="${e(dirUrl)}"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-primary btn-sm"
              style="flex:1;"
              onclick="event.stopPropagation()"
            >
              Directions
            </a>

            ${
              bk.status !== 'completed'
                ? `<button
                    type="button"
                    class="btn btn-ghost btn-sm"
                    data-end-pass="${e(bk.id)}"
                    onclick="event.stopPropagation()"
                  >End</button>`
                : ''
            }

          </div>

        </div>
      </div>
    `;

    const card = wrap.querySelector('.pass-card');

    card.addEventListener('click', () => {
      card.classList.toggle('is-flipped');
    });

    // Subtle 3D hover tilt
    wrap.addEventListener('pointermove', (ev) => {
      if (card.classList.contains('is-flipped')) return;

      const r = wrap.getBoundingClientRect();

      const rx =
        ((ev.clientY - r.top) / r.height - 0.5) * -10;

      const ry =
        ((ev.clientX - r.left) / r.width - 0.5) * 10;

      card.style.transform =
        `rotateX(${rx}deg) rotateY(${ry}deg)`;
    });

    wrap.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });

    const endBtn = wrap.querySelector('[data-end-pass]');

    if (endBtn) {
      endBtn.addEventListener('click', () => {
        window.ParkGridStore.completeBooking(bk.id);

        window.ParkGridUI.toast(
          'Parking ended. Bay released back to green!'
        );

        renderMyPasses();
      });
    }

    // Generate QR code
    setTimeout(() => {
      const box = wrap.querySelector(`#qr-${bk.id}`);

      if (!box) return;

      box.innerHTML = '';

      if (typeof QRCode !== 'undefined') {
        new QRCode(box, {
          text: bk.token,
          width: 122,
          height: 122,
          colorDark: '#0F172A',
          colorLight: '#FFFFFF'
        });
      } else {
        box.innerHTML = `
          <span style="color:#0F172A;font-weight:700;padding:12px;">
            ${e(bk.token)}
          </span>
        `;
      }
    }, 30);

    return wrap;
  }

  function renderPassInsideBooking(bk) {
    const body =
      document.getElementById('booking-modal-body');

    if (!body) return;

    body.innerHTML = `
      <div class="modal-header">
        <span class="section-kicker">Pass Ready</span>
        <h3>Your 3D Parking Ticket</h3>
      </div>

      <div id="single-pass-slot"></div>

      <button
        type="button"
        class="btn btn-ghost btn-block"
        style="margin-top:16px;"
        data-close-modal="booking-modal"
      >
        Done
      </button>
    `;

    document
      .getElementById('single-pass-slot')
      .appendChild(buildPassCardEl(bk));

    startTimerLoop();
  }

  function renderMyPasses() {
    const list = document.getElementById('passes-list');

    if (!list) return;

    const bookings = window.ParkGridStore.getBookings();

    list.innerHTML = '';

    if (!bookings.length) {
      list.innerHTML = `
        <div class="empty-state">
          No parking passes yet. Select an available parking spot
          to book your first driveway.
        </div>
      `;
      return;
    }

    bookings.forEach((bk) => {
      list.appendChild(buildPassCardEl(bk));
    });

    startTimerLoop();
  }

  function startTimerLoop() {
    if (timerInterval) {
      clearInterval(timerInterval);
    }

    timerInterval = setInterval(() => {
      document.querySelectorAll('.pass-timer[data-expires]')
        .forEach((el) => {
          if (el.getAttribute('data-status') === 'completed') {
            return;
          }

          const exp =
            Number(el.getAttribute('data-expires'));

          el.textContent =
            formatRemaining(exp - Date.now());
        });
    }, 1000);
  }

  window.ParkGridBooking = {
    openBookingModal,
    renderMyPasses
  };

})();
