
/* Real Streets, Satellite + Place Labels & Optional 3D Tilt Pan-India Map */
(function () {
  const DEFAULT_CENTER = [80.96, 26.853];
  const DEFAULT_ZOOM = 12.6;

  const INDIA_FALLBACK_PLACES = [
    { name: 'Hazratganj, Lucknow', sub: 'Uttar Pradesh • 226001', lat: 26.8505, lng: 80.9462, zoom: 14 },
    { name: 'Gomti Nagar, Lucknow', sub: 'Uttar Pradesh • 226010', lat: 26.8559, lng: 80.9985, zoom: 14 },
    { name: 'Connaught Place, New Delhi', sub: 'Delhi • 110001', lat: 28.6315, lng: 77.2167, zoom: 14 },
    { name: 'Indiranagar, Bengaluru', sub: 'Karnataka • 560038', lat: 12.9719, lng: 77.6412, zoom: 14 },
    { name: 'Koramangala, Bengaluru', sub: 'Karnataka • 560034', lat: 12.9352, lng: 77.6245, zoom: 14 },
    { name: 'Bandra West, Mumbai', sub: 'Maharashtra • 400050', lat: 19.0607, lng: 72.8362, zoom: 14 },
    { name: 'Koregaon Park, Pune', sub: 'Maharashtra • 411001', lat: 18.5362, lng: 73.8939, zoom: 14 },
    { name: 'Jubilee Hills, Hyderabad', sub: 'Telangana • 500033', lat: 17.4319, lng: 78.4073, zoom: 14 },
    { name: 'Malviya Nagar, Jaipur', sub: 'Rajasthan • 302017', lat: 26.8511, lng: 75.8058, zoom: 14 },
    { name: 'Civil Lines, Prayagraj', sub: 'Uttar Pradesh • 211001', lat: 25.4520, lng: 81.8350, zoom: 13.5 },
    { name: 'T. Nagar, Chennai', sub: 'Tamil Nadu • 600017', lat: 13.0418, lng: 80.2341, zoom: 14 },
    { name: 'Park Street, Kolkata', sub: 'West Bengal • 700016', lat: 22.5519, lng: 88.3526, zoom: 14 },
    { name: 'Sector 18, Noida', sub: 'Uttar Pradesh • 201301', lat: 28.5706, lng: 77.3261, zoom: 14 },
    { name: 'India Overview', sub: 'All Cities', lat: 22.5937, lng: 78.9629, zoom: 4.5 }
  ];

  function buildStyle(mode) {
    if (mode === 'satellite') {
      return {
        version: 8,
        sources: {
          sat: {
            type: 'raster',
            tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
            tileSize: 256,
            maxzoom: 19,
            attribution: '&copy; Esri World Imagery'
          },
          labels: {
            type: 'raster',
            tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}'],
            tileSize: 256,
            maxzoom: 19
          }
        },
        layers: [
          { id: 'bg', type: 'background', paint: { 'background-color': '#0b1220' } },
          { id: 'sat-layer', type: 'raster', source: 'sat' },
          { id: 'labels-layer', type: 'raster', source: 'labels', paint: { 'raster-opacity': 0.92 } }
        ]
      };
    }

    const tiles = mode === 'dark'
      ? ['https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png']
      : ['https://a.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png'];

    return {
      version: 8,
      sources: {
        basemap: {
          type: 'raster',
          tiles,
          tileSize: 256,
          maxzoom: 19,
          attribution: '&copy; OpenStreetMap &copy; CARTO'
        }
      },
      layers: [
        { id: 'bg', type: 'background', paint: { 'background-color': mode === 'dark' ? '#070b12' : '#e5e7eb' } },
        { id: 'basemap-layer', type: 'raster', source: 'basemap' }
      ]
    };
  }

  let map = null;
  let heroMap = null;
  let heroMarkers = [];
  let markers = [];
  let mapMode = 'streets';
  let heroMode = 'satellite';
  let isTilted = false;
  let onMarkerClick = null;

  let pickerMap = null;
  let pickerMarker = null;

  function setMapMode(nextMode) {
    mapMode = nextMode;

    document.getElementById('btn-map-streets')?.classList.toggle('active', nextMode === 'streets');
    document.getElementById('btn-map-satellite')?.classList.toggle('active', nextMode === 'satellite');
    document.getElementById('btn-map-dark')?.classList.toggle('active', nextMode === 'dark');

    if (map) map.setStyle(buildStyle(nextMode));
  }

  function initHeroPreviewMap(clickHandler) {
    const el = document.getElementById('hero-live-map');
    if (!el || typeof maplibregl === 'undefined') return;

    heroMap = new maplibregl.Map({
      container: el,
      style: buildStyle(heroMode),
      center: [80.9462, 26.8505],
      zoom: 14.5,
      pitch: 0,
      bearing: 0,
      attributionControl: false
    });

    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(() => heroMap && heroMap.resize()).observe(el);
    }

    document.getElementById('btn-hero-sat')?.addEventListener('click', (e) => {
      heroMode = 'satellite';
      e.currentTarget.classList.add('active');
      document.getElementById('btn-hero-str')?.classList.remove('active');
      heroMap.setStyle(buildStyle('satellite'));
    });

    document.getElementById('btn-hero-str')?.addEventListener('click', (e) => {
      heroMode = 'streets';
      e.currentTarget.classList.add('active');
      document.getElementById('btn-hero-sat')?.classList.remove('active');
      heroMap.setStyle(buildStyle('streets'));
    });

    renderHeroMarkers(window.ParkGridStore.getSpots(), clickHandler);
  }

  function renderHeroMarkers(spots, clickHandler) {
    if (!heroMap) return;

    heroMarkers.forEach((m) => m.remove());
    heroMarkers = [];

    spots.forEach((spot) => {
      const el = document.createElement('div');
      el.className = `pg-marker ${spot.isAvailable ? 'open' : 'busy'}`;
      el.innerHTML = `<div class="pg-pin-pill">₹${Number(spot.hourlyRate)}</div><div class="pg-pin-stem"></div><div class="pg-pin-shadow"></div>`;

      el.addEventListener('click', () => {
        document.getElementById('explorer')?.scrollIntoView({ behavior: 'smooth' });
        flyToSpot(spot);
        if (clickHandler) clickHandler(spot.id);
      });

      heroMarkers.push(
        new maplibregl.Marker({ element: el, anchor: 'bottom' })
          .setLngLat([spot.lng, spot.lat])
          .addTo(heroMap)
      );
    });
  }

  function initMap(clickHandler) {
    onMarkerClick = clickHandler;

    const container = document.getElementById('map-container');
    if (!container || typeof maplibregl === 'undefined') return;

    map = new maplibregl.Map({
      container,
      style: buildStyle(mapMode),
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      pitch: 0,
      bearing: 0,
      antialias: true
    });

    map.addControl(
      new maplibregl.NavigationControl({ visualizePitch: true }),
      'bottom-right'
    );

    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(() => map && map.resize()).observe(container);
    }

    document.getElementById('btn-map-streets')?.addEventListener('click', () => setMapMode('streets'));
    document.getElementById('btn-map-satellite')?.addEventListener('click', () => setMapMode('satellite'));
    document.getElementById('btn-map-dark')?.addEventListener('click', () => setMapMode('dark'));

    document.getElementById('btn-map-tilt')?.addEventListener('click', (e) => {
      isTilted = !isTilted;
      e.currentTarget.classList.toggle('active', isTilted);

      map.easeTo({
        pitch: isTilted ? 52 : 0,
        bearing: isTilted ? -14 : 0,
        duration: 650
      });
    });

    document.getElementById('btn-map-reset')?.addEventListener('click', () => {
      map.flyTo({
        center: DEFAULT_CENTER,
        zoom: DEFAULT_ZOOM,
        pitch: isTilted ? 52 : 0,
        bearing: isTilted ? -14 : 0,
        duration: 850
      });
    });
  }

  function renderMarkers(spots) {
    if (!map) return;

    markers.forEach((m) => m.remove());
    markers = [];

    spots.forEach((spot) => {
      const el = document.createElement('div');
      el.className = `pg-marker ${spot.isAvailable ? 'open' : 'busy'}`;
      el.title = `${spot.title} • ₹${spot.hourlyRate}/hr`;

      el.innerHTML = `
        <div class="pg-pin-pill">₹${Number(spot.hourlyRate)}</div>
        <div class="pg-pin-stem"></div>
        <div class="pg-pin-shadow"></div>
      `;

      el.addEventListener('click', () => {
        flyToSpot(spot);
        if (onMarkerClick) onMarkerClick(spot.id);
      });

      const marker = new maplibregl.Marker({
        element: el,
        anchor: 'bottom'
      })
        .setLngLat([spot.lng, spot.lat])
        .addTo(map);

      markers.push(marker);
    });

    renderHeroMarkers(spots, onMarkerClick);
  }

  // Improved map movement with coordinate validation and load handling.
  function flyTo(lat, lng, zoom = 14) {
    if (!map) {
      console.warn('ParkGrid map is not initialized yet.');
      return;
    }

    const latitude = Number(lat);
    const longitude = Number(lng);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      console.error('Invalid location coordinates:', lat, lng);
      return;
    }

    const moveMap = () => {
      if (!map) return;

      map.resize();

      map.flyTo({
        center: [longitude, latitude],
        zoom: Number(zoom) || 14,
        pitch: isTilted ? 52 : 0,
        bearing: isTilted ? -10 : 0,
        duration: 1400,
        essential: true
      });
    };

    if (!map.loaded()) {
      map.once('load', moveMap);
    } else {
      moveMap();
    }
  }

  function flyToSpot(spot) {
    if (!spot) return;
    flyTo(spot.lat, spot.lng, 15.6);
  }

  function getCenter() {
    if (!map) {
      return {
        lat: DEFAULT_CENTER[1],
        lng: DEFAULT_CENTER[0]
      };
    }

    const c = map.getCenter();

    return {
      lat: c.lat,
      lng: c.lng
    };
  }

  function haversineKm(lat1, lng1, lat2, lng2) {
    const toRad = (v) => (v * Math.PI) / 180;
    const R = 6371;

    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) ** 2;

    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  async function searchPlaces(query) {
    const q = String(query || '').trim();

    if (q.length < 2) return [];

    const lower = q.toLowerCase();

    const localHits = INDIA_FALLBACK_PLACES.filter(
      (p) =>
        p.name.toLowerCase().includes(lower) ||
        p.sub.toLowerCase().includes(lower)
    );

    try {
      const url =
        `https://nominatim.openstreetmap.org/search?format=json&countrycodes=in&limit=5&q=${encodeURIComponent(q)}`;

      const res = await fetch(url, {
        headers: { Accept: 'application/json' }
      });

      if (!res.ok) return localHits;

      const data = await res.json();

      const apiHits = data.map((item) => {
        const parts = String(item.display_name || '').split(',');

        return {
          name: parts.slice(0, 2).join(',').trim(),
          sub: parts.slice(2, 4).join(',').trim() || 'India',
          lat: Number(item.lat),
          lng: Number(item.lon),
          zoom: 14.2
        };
      }).filter(
        (place) =>
          Number.isFinite(place.lat) &&
          Number.isFinite(place.lng)
      );

      return apiHits.length ? apiHits : localHits;
    } catch (e) {
      console.error('Place search failed:', e);
      return localHits;
    }
  }

  function locateUser() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('GPS is not supported on this browser.'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        }),
        () => reject(
          new Error('Location permission denied. Search any city or PIN code instead.')
        ),
        {
          enableHighAccuracy: true,
          timeout: 8000
        }
      );
    });
  }

  function initHostPicker(onPick) {
    const el = document.getElementById('host-map-picker');

    if (!el || typeof maplibregl === 'undefined') return;

    const c = getCenter();

    if (!pickerMap) {
      pickerMap = new maplibregl.Map({
        container: el,
        style: buildStyle('streets'),
        center: [c.lng, c.lat],
        zoom: 13.5
      });

      pickerMarker = new maplibregl.Marker({
        color: '#10B981',
        draggable: true
      })
        .setLngLat([c.lng, c.lat])
        .addTo(pickerMap);

      pickerMap.on('click', (e) => {
        pickerMarker.setLngLat(e.lngLat);
        onPick(e.lngLat.lat, e.lngLat.lng);
      });

      pickerMarker.on('dragend', () => {
        const ll = pickerMarker.getLngLat();
        onPick(ll.lat, ll.lng);
      });
    } else {
      pickerMap.setCenter([c.lng, c.lat]);
      pickerMarker.setLngLat([c.lng, c.lat]);
    }

    onPick(c.lat, c.lng);

    setTimeout(() => {
      if (pickerMap) pickerMap.resize();
    }, 120);
  }

  function setHostPickerCoords(lat, lng) {
    if (pickerMap && pickerMarker) {
      pickerMarker.setLngLat([lng, lat]);
      pickerMap.flyTo({
        center: [lng, lat],
        zoom: 14.5
      });
    }
  }

  window.ParkGridMap = {
    initMap,
    initHeroPreviewMap,
    renderMarkers,
    flyTo,
    flyToSpot,
    getCenter,
    haversineKm,
    searchPlaces,
    locateUser,
    initHostPicker,
    setHostPickerCoords
  };
})();
