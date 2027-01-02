/* ParkGrid App Controller — Responsive Spot Cards + Host Details */
(function () {
  let activeFilter = 'all';
  let searchTimer = null;

  function toast(message, isError = false) {
    const box = document.getElementById('toast-container');
    if (!box) return;

    const el = document.createElement('div');
    el.className = `toast${isError ? ' error' : ''}`;
    el.textContent = message;
    box.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }

  window.ParkGridUI = { toast };

  function syncAuthUI() {
    const user = window.ParkGridStore.getUser();
    const signInBtn = document.getElementById('nav-sign-in');
    const pill = document.getElementById('nav-user-pill');
    const nameEl = document.getElementById('nav-user-name');

    if (user) {
      if (signInBtn) signInBtn.hidden = true;
      if (pill) pill.hidden = false;
      if (nameEl) nameEl.textContent = user.name.split(' ')[0];
    } else {
      if (signInBtn) signInBtn.hidden = false;
      if (pill) pill.hidden = true;
    }
  }

  function filterSpots(spots) {
    return spots.filter((s) => {
      if (activeFilter === 'all') return true;
      if (activeFilter === 'available') return s.isAvailable;
      return Array.isArray(s.vehicleTypes) &&
        s.vehicleTypes.includes(activeFilter);
    });
  }

  function renderAll() {
    const store = window.ParkGridStore;
    const esc = store.escapeHtml;
    const allSpots = store.getSpots();
    const bookings = store.getBookings();
    const activeCount = bookings.filter(
      (b) => b.status !== 'completed'
    ).length;

    const statSpots = document.getElementById('stat-spots');
    const statPasses = document.getElementById('stat-passes');
    const statSaved = document.getElementById('stat-saved');
    const badge = document.getElementById('passes-badge');
    const count = document.getElementById('spots-count');
    const listEl = document.getElementById('spots-list');

    if (statSpots) {
      statSpots.textContent =
        allSpots.filter((s) => s.isAvailable).length;
    }

    if (statPasses) statPasses.textContent = activeCount;
    if (statSaved) {
      statSaved.textContent = `${140 + bookings.length * 18}m`;
    }

    if (badge) {
      badge.textContent = activeCount;
      badge.hidden = activeCount === 0;
    }

       // LIVE PARKING ANALYTICS
    const totalSpots = allSpots.length;
    const availableSpots = allSpots.filter(
      spot => spot.isAvailable
    ).length;
    const unavailableSpots = totalSpots - availableSpots;
    const totalBookings = bookings.length;

    const availabilityPercent = totalSpots > 0
      ? Math.round((availableSpots / totalSpots) * 100)
      : 0;

    const analyticsValues = {
      'analytics-total': totalSpots,
      'analytics-available': availableSpots,
      'analytics-unavailable': unavailableSpots,
      'analytics-bookings': totalBookings,
      'analytics-percent': `${availabilityPercent}%`,
      'analytics-available-legend': availableSpots,
      'analytics-unavailable-legend': unavailableSpots,
      'analytics-total-legend': totalSpots,
      'analytics-ready': availableSpots,
      'analytics-busy': unavailableSpots
    };

    Object.entries(analyticsValues).forEach(([id, value]) => {
      const element = document.getElementById(id);
      if (element) element.textContent = value;
    });

    const analyticsDonut = document.getElementById('analytics-donut');
    const analyticsProgress = document.getElementById('analytics-progress');

    if (analyticsDonut) {
      analyticsDonut.style.background =
        `conic-gradient(#16a34a 0% ${availabilityPercent}%, #ef4444 ${availabilityPercent}% 100%)`;
    }

    if (analyticsProgress) {
      analyticsProgress.style.width = `${availabilityPercent}%`;
    } 
    const barAvailable = document.getElementById('analytics-bar-available');
const barUnavailable = document.getElementById('analytics-bar-unavailable');

const barAvailableValue = document.getElementById('analytics-bar-available-value');
const barUnavailableValue = document.getElementById('analytics-bar-unavailable-value');
const barTotal = document.getElementById('analytics-bar-total');

if (barAvailable) {
  barAvailable.style.width = `${availabilityPercent}%`;
}

if (barUnavailable) {
  barUnavailable.style.width = `${totalSpots > 0 ? 100 - availabilityPercent : 0}%`;
}

if (barAvailableValue) barAvailableValue.textContent = availableSpots;
if (barUnavailableValue) barUnavailableValue.textContent = unavailableSpots;
if (barTotal) barTotal.textContent = `${totalSpots} spots`;
    if (!listEl) return;

    const center = window.ParkGridMap.getCenter();

    const filtered = filterSpots(allSpots)
      .map((s) => ({
        ...s,
        dist: window.ParkGridMap.haversineKm(
          center.lat,
          center.lng,
          s.lat,
          s.lng
        )
      }))
      .sort((a, b) => a.dist - b.dist);

    if (count) {
      count.textContent =
        `${filtered.length} spot${filtered.length === 1 ? '' : 's'} live`;
    }

    window.ParkGridMap.renderMarkers(filtered);

    if (!filtered.length) {
      listEl.innerHTML = `
        <div class="empty-state">
          No spots match this filter yet.
          Try All Spots or list a driveway!
        </div>
      `;
      return;
    }

    listEl.innerHTML = filtered.map((s) => {
      const distLabel = s.dist < 1
        ? `${Math.round(s.dist * 1000)}m away`
        : `${s.dist.toFixed(1)} km away`;

      const fallback =
        s.fallbackPhotoUrl ||
        store.latLngToSatTile(s.lat, s.lng, 16);

      const photo =
        s.photoUrl || fallback;

      const host =
        s.hostName || 'Verified Host';

      const vehicleLabels = (s.vehicleTypes || [])
        .map((v) => {
          if (v === '2W') return '2-Wheeler';
          if (v === '4W') return '4-Wheeler';
          if (v === 'EV') return 'EV Charging';
          return esc(v);
        })
        .map((v) => `<span class="v-tag">${v}</span>`)
        .join('');

      return `
        <article
          class="spot-card"
          data-spot-id="${esc(s.id)}"
          tabindex="0"
          role="button"
          aria-label="View ${esc(s.title)} hosted by ${esc(host)}"
        >
          <div class="spot-preview">
            <img
              class="spot-img"
              src="${esc(photo)}"
              data-fallback="${esc(fallback)}"
              alt="${esc(s.title)} parking space"
              loading="lazy"
              decoding="async"
            />

            <span class="spot-badge ${s.isAvailable ? 'open' : 'busy'}">
              ${s.isAvailable ? 'Available' : 'Occupied'}
            </span>

            <span class="spot-rate-tag tabular">
              ₹${Number(s.hourlyRate)}/hr
            </span>
          </div>

          <div class="spot-body">
            <div class="spot-title">
              ${esc(s.title)}
            </div>

            <div class="spot-loc">
              ${esc(s.area)}, ${esc(s.city)}
              &bull; ${distLabel}
            </div>

            <div class="spot-host">
              <span class="spot-host-icon" aria-hidden="true">👤</span>
              <span class="spot-host-label">Hosted by</span>
              <strong class="spot-host-name">
                ${esc(host)}
              </strong>
              ${s.verified ? `
                <span class="spot-host-verified"
                  title="Demo listing — verification not independently confirmed">
                  ✓
                </span>
              ` : ''}
            </div>

            <div class="spot-tags">
              ${vehicleLabels}
            </div>

            <div class="spot-footer">
              <span>
                ★ ${Number(s.rating || 0).toFixed(1)}
                &bull;
                ${esc(s.openFrom || '08:00')}–${esc(s.openTill || '22:00')}
              </span>

              <strong class="accent">
                ${s.isAvailable ? 'Book →' : 'View'}
              </strong>
            </div>
          </div>
        </article>
      `;
    }).join('');

    // Fallback to map satellite imagery if a local photo is missing.
    listEl.querySelectorAll('img.spot-img').forEach((img) => {
      img.addEventListener('error', () => {
        const fallback = img.getAttribute('data-fallback');

        if (fallback && img.src !== fallback) {
          img.src = fallback;
        }
      }, { once: true });
    });

    // Card interactions work with mouse, keyboard and touch.
    listEl.querySelectorAll('.spot-card').forEach((card) => {
      const id = card.getAttribute('data-spot-id');
      const spot = allSpots.find((x) => x.id === id);

      card.addEventListener('mouseenter', () => {
        if (spot && window.ParkGridMap.flyToSpot) {
          window.ParkGridMap.flyToSpot(spot);
        }
      });

      card.addEventListener('click', () => {
        window.ParkGridBooking.openBookingModal(id);
      });

      card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          window.ParkGridBooking.openBookingModal(id);
        }
      });
    });
  }

  function setFilter(next) {
    activeFilter = next;

    document.querySelectorAll('#filter-chips .chip').forEach((chip) => {
      chip.classList.toggle(
        'active',
        chip.getAttribute('data-filter') === next
      );
    });

    renderAll();
  }

  function setupSearch() {
    const input = document.getElementById('hero-search-input');
    const sugBox = document.getElementById('search-suggestions');
    const form = document.getElementById('hero-search-form');
    const expInput = document.getElementById('explorer-search-input');

    async function runJump(query) {
      const hits = await window.ParkGridMap.searchPlaces(query);

      if (!hits.length) {
        toast('Place not found. Try a city name or 6-digit PIN code.', true);
        return;
      }

      const first = hits[0];

      window.ParkGridMap.flyTo(
        first.lat,
        first.lng,
        first.zoom || 14
      );

      document.getElementById('explorer')
        ?.scrollIntoView({ behavior: 'smooth' });

      setTimeout(renderAll, 600);
      toast(`Showing parking near ${first.name}`);
    }

    input?.addEventListener('input', () => {
      clearTimeout(searchTimer);

      const query = input.value.trim();

      if (query.length < 2) {
        if (sugBox) sugBox.hidden = true;
        return;
      }

      searchTimer = setTimeout(async () => {
        const hits = await window.ParkGridMap.searchPlaces(query);

        if (!hits.length || !sugBox) {
          if (sugBox) sugBox.hidden = true;
          return;
        }

        const esc = window.ParkGridStore.escapeHtml;

        sugBox.innerHTML = hits.map((hit, index) => `
          <button
            type="button"
            class="suggestion-item"
            data-idx="${index}"
          >
            <span>${esc(hit.name)}</span>
            <span class="suggestion-sub">${esc(hit.sub)}</span>
          </button>
        `).join('');

        sugBox.hidden = false;

        sugBox.querySelectorAll('.suggestion-item').forEach((btn) => {
          btn.addEventListener('click', () => {
            const place = hits[
              Number(btn.getAttribute('data-idx'))
            ];

            input.value = place.name;
            sugBox.hidden = true;

            window.ParkGridMap.flyTo(
              place.lat,
              place.lng,
              place.zoom || 14
            );

            document.getElementById('explorer')
              ?.scrollIntoView({ behavior: 'smooth' });

            setTimeout(renderAll, 600);
          });
        });
      }, 320);
    });

    document.addEventListener('click', (event) => {
      if (
        sugBox &&
        !event.target.closest('.search-shell')
      ) {
        sugBox.hidden = true;
      }
    });

    form?.addEventListener('submit', (event) => {
      event.preventDefault();

      if (sugBox) sugBox.hidden = true;

      if (input?.value.trim()) {
        runJump(input.value);
      } else {
        document.getElementById('explorer')
          ?.scrollIntoView({ behavior: 'smooth' });
      }
    });

    expInput?.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && expInput.value.trim()) {
        event.preventDefault();
        runJump(expInput.value);
      }
    });

    async function handleGPS() {
      try {
        toast('Locating you via GPS...');

        const coords = await window.ParkGridMap.locateUser();

        window.ParkGridMap.flyTo(
          coords.lat,
          coords.lng,
          14.8
        );

        document.getElementById('explorer')
          ?.scrollIntoView({ behavior: 'smooth' });

        setTimeout(renderAll, 600);
        toast('Moved map to your current location!');
      } catch (error) {
        toast(error.message, true);
      }
    }

    document.getElementById('btn-gps-hero')
      ?.addEventListener('click', handleGPS);

    document.getElementById('btn-gps-map')
      ?.addEventListener('click', handleGPS);
  }

  function setupCalculator() {
    const hrs = document.getElementById('calc-hours');
    const rate = document.getElementById('calc-rate');
    const days = document.getElementById('calc-days');

    const fmt = (number) =>
      '₹' + Math.round(number).toLocaleString('en-IN');

    function update() {
      if (!hrs || !rate || !days) return;

      const h = Number(hrs.value);
      const r = Number(rate.value);
      const d = Number(days.value);
      const monthly = h * r * d * 0.85;

      document.getElementById('calc-hours-val').textContent =
        `${h} hrs`;

      document.getElementById('calc-rate-val').textContent =
        `₹${r} / hr`;

      document.getElementById('calc-days-val').textContent =
        `${d} days`;

      document.getElementById('calc-monthly').textContent =
        fmt(monthly);

      document.getElementById('calc-yearly').textContent =
        fmt(monthly * 12);
    }

    [hrs, rate, days].forEach((element) => {
      element?.addEventListener('input', update);
    });

    update();
  }

  function setupModalsAndNav() {
    document.addEventListener('click', (event) => {
      const closeBtn = event.target.closest('[data-close-modal]');

      if (closeBtn) {
        const id = closeBtn.getAttribute('data-close-modal');
        const modal = document.getElementById(id);

        if (modal) modal.hidden = true;

        if (
          id === 'host-modal' &&
          window.ParkGridHost
        ) {
          window.ParkGridHost.stopScanner();
        }
      }

      if (event.target.classList.contains('modal-backdrop')) {
        event.target.hidden = true;

        if (
          event.target.id === 'host-modal' &&
          window.ParkGridHost
        ) {
          window.ParkGridHost.stopScanner();
        }
      }
    });

    const openPasses = () => {
      window.ParkGridBooking.renderMyPasses();

      const modal = document.getElementById('passes-modal');
      const menu = document.getElementById('mobile-menu');

      if (modal) modal.hidden = false;
      if (menu) menu.hidden = true;
    };

    const openHost = () => {
      window.ParkGridHost.openHostModal('list');

      const menu = document.getElementById('mobile-menu');
      if (menu) menu.hidden = true;
    };

    document.getElementById('open-passes-nav')
      ?.addEventListener('click', openPasses);

    document.getElementById('mobile-open-passes')
      ?.addEventListener('click', openPasses);

    document.getElementById('open-host-nav')
      ?.addEventListener('click', openHost);

    document.getElementById('mobile-open-host')
      ?.addEventListener('click', openHost);

    document.getElementById('hero-host-cta')
      ?.addEventListener('click', openHost);

    document.getElementById('btn-open-host-inline')
      ?.addEventListener('click', openHost);

    document.getElementById('calc-cta')
      ?.addEventListener('click', openHost);

    document.getElementById('open-safety-modal')
      ?.addEventListener('click', () => {
        const modal = document.getElementById('safety-modal');
        if (modal) modal.hidden = false;
      });

    document.getElementById('nav-sign-in')
      ?.addEventListener('click', () => {
        const modal = document.getElementById('auth-modal');
        if (modal) modal.hidden = false;
      });

    document.getElementById('nav-user-pill')
      ?.addEventListener('click', () => {
        const user = window.ParkGridStore.getUser();

        if (user && confirm(
          `Signed in as ${user.name}. Sign out?`
        )) {
          window.ParkGridStore.saveUser(null);
          syncAuthUI();
          toast('Signed out.');
        }
      });

    document.getElementById('auth-form')
      ?.addEventListener('submit', (event) => {
        event.preventDefault();

        window.ParkGridStore.saveUser({
          name: document.getElementById('auth-name').value.trim(),
          phone: document.getElementById('auth-phone').value.trim(),
          vehicle: document.getElementById('auth-vehicle')
            .value.trim().toUpperCase()
        });

        syncAuthUI();

        document.getElementById('auth-modal').hidden = true;
        toast('Welcome to ParkGrid!');
      });

    document.getElementById('nav-mobile-toggle')
      ?.addEventListener('click', () => {
        const menu = document.getElementById('mobile-menu');
        if (menu) menu.hidden = !menu.hidden;
      });

    document.querySelectorAll('#filter-chips .chip')
      .forEach((chip) => {
        chip.addEventListener('click', () => {
          setFilter(chip.getAttribute('data-filter'));
        });
      });

    document.querySelectorAll('[data-quick-filter]')
      .forEach((btn) => {
        btn.addEventListener('click', () => {
          setFilter(btn.getAttribute('data-quick-filter'));

          document.getElementById('explorer')
            ?.scrollIntoView({ behavior: 'smooth' });
        });
      });
  }

  function setupRevealsAndTilt() {
    if (typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      }, { threshold: 0.12 });

      document.querySelectorAll('.reveal')
        .forEach((element) => observer.observe(element));
    } else {
      document.querySelectorAll('.reveal')
        .forEach((element) => element.classList.add('is-visible'));
    }

    // Disable 3D tilt on touch devices to avoid awkward mobile movement.
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      document.querySelectorAll('.tilt-card').forEach((card) => {
        card.addEventListener('pointermove', (event) => {
          const rect = card.getBoundingClientRect();

          const rx =
            ((event.clientY - rect.top) / rect.height - 0.5) * -7;

          const ry =
            ((event.clientX - rect.left) / rect.width - 0.5) * 7;

          card.style.transform =
            `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
        });

        card.addEventListener('pointerleave', () => {
          card.style.transform = '';
        });
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const openBook = (spotId) => {
      window.ParkGridBooking.openBookingModal(spotId);
    };

    window.ParkGridMap.initMap(openBook);
    window.ParkGridMap.initHeroPreviewMap(openBook);
    window.ParkGridHost.initHost();

    syncAuthUI();
    setupSearch();
    setupCalculator();
    setupModalsAndNav();
    setupRevealsAndTilt();
    renderAll();

    window.ParkGridStore.subscribe(() => {
      renderAll();

      const hostModal = document.getElementById('host-modal');
      const passesModal = document.getElementById('passes-modal');

      if (
        hostModal &&
        !hostModal.hidden &&
        window.ParkGridHost
      ) {
        window.ParkGridHost.renderManageLists();
      }

      if (
        passesModal &&
        !passesModal.hidden &&
        window.ParkGridBooking
      ) {
        window.ParkGridBooking.renderMyPasses();
      }

      syncAuthUI();
    });

    if (
      'serviceWorker' in navigator &&
      /^https?:/.test(location.protocol)
    ) {
      navigator.serviceWorker
        .register('./sw.js')
        .catch((error) => {
          console.warn('ParkGrid service worker:', error);
        });
    }
  });
})();
