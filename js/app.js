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
      signInBtn.hidden = true;
      pill.hidden = false;
      nameEl.textContent = user.name.split(' ')[0];
    } else {
      signInBtn.hidden = false;
      pill.hidden = true;
    }
  }

  function filterSpots(spots) {
    return spots.filter((s) => {
      if (activeFilter === 'all') return true;
      if (activeFilter === 'available') return s.isAvailable;
      return Array.isArray(s.vehicleTypes) && s.vehicleTypes.includes(activeFilter);
    });
  }

  function renderAll() {
    const esc = window.ParkGridStore.escapeHtml;
    const allSpots = window.ParkGridStore.getSpots();
    const bookings = window.ParkGridStore.getBookings();
    const activeCount = bookings.filter((b) => b.status !== 'completed').length;

    document.getElementById('stat-spots').textContent = allSpots.filter((s) => s.isAvailable).length;
    document.getElementById('stat-passes').textContent = activeCount;
    document.getElementById('stat-saved').textContent = `${140 + bookings.length * 18}m`;

    const badge = document.getElementById('passes-badge');
    badge.textContent = activeCount;
    badge.hidden = activeCount === 0;

    const center = window.ParkGridMap.getCenter();
    const filtered = filterSpots(allSpots)
      .map((s) => ({ ...s, dist: window.ParkGridMap.haversineKm(center.lat, center.lng, s.lat, s.lng) }))
      .sort((a, b) => a.dist - b.dist);

    document.getElementById('spots-count').textContent = `${filtered.length} spot${filtered.length === 1 ? '' : 's'} live`;
    window.ParkGridMap.renderMarkers(filtered);

    const listEl = document.getElementById('spots-list');
    if (!filtered.length) {
      listEl.innerHTML = '<div class="empty-state">No spots match this filter yet. Try "All Spots" or list a driveway!</div>';
      return;
    }

    listEl.innerHTML = filtered.map((s) => {
      const distLabel = s.dist < 1 ? `${Math.round(s.dist * 1000)}m away` : `${s.dist.toFixed(1)} km away`;
      const fb = s.fallbackPhotoUrl || window.ParkGridStore.latLngToSatTile(s.lat, s.lng, 16);
      return `
        <article class="spot-card" data-spot-id="${esc(s.id)}">
          <div class="spot-preview">
            <img class="spot-img" src="${esc(s.photoUrl)}" data-fallback="${esc(fb)}" alt="${esc(s.title)}" loading="lazy" />
            <span class="spot-badge ${s.isAvailable ? 'open' : 'busy'}">${s.isAvailable ? 'Available' : 'Occupied'}</span>
            <span class="spot-rate-tag tabular">₹${Number(s.hourlyRate)}/hr</span>
          </div>
          <div class="spot-body">
            <div class="spot-title">${esc(s.title)}</div>
            <div class="spot-loc">${esc(s.area)}, ${esc(s.city)} &bull; ${distLabel}</div>
            <div class="spot-tags">
              ${s.vehicleTypes.map((v) => `<span class="v-tag">${v === '2W' ? '2-Wheeler' : v === '4W' ? '4-Wheeler' : 'EV Plug'}</span>`).join('')}
            </div>
            <div class="spot-footer">
              <span>&starf; ${Number(s.rating).toFixed(1)} &bull; ${esc(s.openFrom)}–${esc(s.openTill)}</span>
              <strong class="accent">${s.isAvailable ? 'Book &rarr;' : 'View'}</strong>
            </div>
          </div>
        </article>
      `;
    }).join('');

    // Auto-fallback to real aerial satellite tile if local driveway photo isn't added yet
    listEl.querySelectorAll('img.spot-img').forEach((img) => {
      img.addEventListener('error', () => {
        const fb = img.getAttribute('data-fallback');
        if (fb && img.src !== fb) img.src = fb;
      }, { once: true });
    });

    listEl.querySelectorAll('.spot-card').forEach((card) => {
      const id = card.getAttribute('data-spot-id');
      const spot = allSpots.find((x) => x.id === id);
      card.addEventListener('mouseenter', () => {
        if (spot) window.ParkGridMap.flyToSpot(spot);
      });
      card.addEventListener('click', () => window.ParkGridBooking.openBookingModal(id));
    });
  }

  function setFilter(next) {
    activeFilter = next;
    document.querySelectorAll('#filter-chips .chip').forEach((c) => {
      c.classList.toggle('active', c.getAttribute('data-filter') === next);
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
      window.ParkGridMap.flyTo(first.lat, first.lng, first.zoom || 14);
      document.getElementById('explorer').scrollIntoView({ behavior: 'smooth' });
      setTimeout(renderAll, 600);
      toast(`Showing parking near ${first.name}`);
    }

    input?.addEventListener('input', () => {
      clearTimeout(searchTimer);
      const q = input.value.trim();
      if (q.length < 2) { sugBox.hidden = true; return; }
      searchTimer = setTimeout(async () => {
        const hits = await window.ParkGridMap.searchPlaces(q);
        if (!hits.length) { sugBox.hidden = true; return; }
        const esc = window.ParkGridStore.escapeHtml;
        sugBox.innerHTML = hits.map((h, i) => `
          <button type="button" class="suggestion-item" data-idx="${i}">
            <span>${esc(h.name)}</span>
            <span class="suggestion-sub">${esc(h.sub)}</span>
          </button>
        `).join('');
        sugBox.hidden = false;
        sugBox.querySelectorAll('.suggestion-item').forEach((btn) => {
          btn.addEventListener('click', () => {
            const p = hits[Number(btn.getAttribute('data-idx'))];
            input.value = p.name;
            sugBox.hidden = true;
            window.ParkGridMap.flyTo(p.lat, p.lng, p.zoom || 14);
            document.getElementById('explorer').scrollIntoView({ behavior: 'smooth' });
            setTimeout(renderAll, 600);
          });
        });
      }, 320);
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-shell')) sugBox.hidden = true;
    });

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      sugBox.hidden = true;
      if (input.value.trim()) runJump(input.value);
      else document.getElementById('explorer').scrollIntoView({ behavior: 'smooth' });
    });

    expInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && expInput.value.trim()) {
        e.preventDefault();
        runJump(expInput.value);
      }
    });

    async function handleGPS() {
      try {
        toast('Locating you via GPS...');
        const coords = await window.ParkGridMap.locateUser();
        window.ParkGridMap.flyTo(coords.lat, coords.lng, 14.8);
        document.getElementById('explorer').scrollIntoView({ behavior: 'smooth' });
        setTimeout(renderAll, 600);
        toast('Moved map to your current location!');
      } catch (err) {
        toast(err.message, true);
      }
    }

    document.getElementById('btn-gps-hero')?.addEventListener('click', handleGPS);
    document.getElementById('btn-gps-map')?.addEventListener('click', handleGPS);
  }

  function setupCalculator() {
    const hrs = document.getElementById('calc-hours');
    const rate = document.getElementById('calc-rate');
    const days = document.getElementById('calc-days');
    const fmt = (n) => '₹' + Math.round(n).toLocaleString('en-IN');

    function update() {
      const h = Number(hrs.value);
      const r = Number(rate.value);
      const d = Number(days.value);
      const monthly = h * r * d * 0.85;
      document.getElementById('calc-hours-val').textContent = `${h} hrs`;
      document.getElementById('calc-rate-val').textContent = `₹${r} / hr`;
      document.getElementById('calc-days-val').textContent = `${d} days`;
      document.getElementById('calc-monthly').textContent = fmt(monthly);
      document.getElementById('calc-yearly').textContent = fmt(monthly * 12);
    }

    [hrs, rate, days].forEach((el) => el?.addEventListener('input', update));
    update();
  }

  function setupModalsAndNav() {
    document.addEventListener('click', (e) => {
      const closeBtn = e.target.closest('[data-close-modal]');
      if (closeBtn) {
        const id = closeBtn.getAttribute('data-close-modal');
        document.getElementById(id).hidden = true;
        if (id === 'host-modal') window.ParkGridHost.stopScanner();
      }
      if (e.target.classList.contains('modal-backdrop')) {
        e.target.hidden = true;
        if (e.target.id === 'host-modal') window.ParkGridHost.stopScanner();
      }
    });

    const openPasses = () => {
      window.ParkGridBooking.renderMyPasses();
      document.getElementById('passes-modal').hidden = false;
      document.getElementById('mobile-menu').hidden = true;
    };
    const openHost = () => {
      window.ParkGridHost.openHostModal('list');
      document.getElementById('mobile-menu').hidden = true;
    };

    document.getElementById('open-passes-nav')?.addEventListener('click', openPasses);
    document.getElementById('mobile-open-passes')?.addEventListener('click', openPasses);
    document.getElementById('open-host-nav')?.addEventListener('click', openHost);
    document.getElementById('mobile-open-host')?.addEventListener('click', openHost);
    document.getElementById('hero-host-cta')?.addEventListener('click', openHost);
    document.getElementById('btn-open-host-inline')?.addEventListener('click', openHost);
    document.getElementById('calc-cta')?.addEventListener('click', openHost);

    document.getElementById('open-safety-modal')?.addEventListener('click', () => {
      document.getElementById('safety-modal').hidden = false;
    });

    document.getElementById('nav-sign-in')?.addEventListener('click', () => {
      document.getElementById('auth-modal').hidden = false;
    });
    document.getElementById('nav-user-pill')?.addEventListener('click', () => {
      const user = window.ParkGridStore.getUser();
      if (user && confirm(`Signed in as ${user.name}. Sign out?`)) {
        window.ParkGridStore.saveUser(null);
        syncAuthUI();
        toast('Signed out.');
      }
    });

    document.getElementById('auth-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      window.ParkGridStore.saveUser({
        name: document.getElementById('auth-name').value.trim(),
        phone: document.getElementById('auth-phone').value.trim(),
        vehicle: document.getElementById('auth-vehicle').value.trim().toUpperCase()
      });
      syncAuthUI();
      document.getElementById('auth-modal').hidden = true;
      toast('Welcome to ParkGrid!');
    });

    document.getElementById('nav-mobile-toggle')?.addEventListener('click', () => {
      const menu = document.getElementById('mobile-menu');
      menu.hidden = !menu.hidden;
    });

    document.querySelectorAll('#filter-chips .chip').forEach((chip) => {
      chip.addEventListener('click', () => setFilter(chip.getAttribute('data-filter')));
    });

    document.querySelectorAll('[data-quick-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setFilter(btn.getAttribute('data-quick-filter'));
        document.getElementById('explorer').scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  function setupRevealsAndTilt() {
    if (typeof IntersectionObserver !== 'undefined') {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) en.target.classList.add('is-visible');
        });
      }, { threshold: 0.12 });
      document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
    } else {
      document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
    }

    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const rx = ((e.clientY - r.top) / r.height - 0.5) * -7;
        const ry = ((e.clientX - r.left) / r.width - 0.5) * 7;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const openBook = (spotId) => window.ParkGridBooking.openBookingModal(spotId);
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
      if (!document.getElementById('host-modal').hidden) window.ParkGridHost.renderManageLists();
      if (!document.getElementById('passes-modal').hidden) window.ParkGridBooking.renderMyPasses();
    });

    if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  });
})();