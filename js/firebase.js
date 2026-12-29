/* ParkGrid Store — Demo Spots, Host Names & Local Storage */
(function () {
  const FIREBASE_CONFIG = null;

  const KEYS = {
    spots: 'parkgrid_spots_v2',
    bookings: 'parkgrid_bookings_v1',
    user: 'parkgrid_user_v1'
  };

  const DEMO_HOSTS = {
    'pg-lko-1': 'Aditya Yadav',
    'pg-lko-2': 'Harshit Kumar Singh',
    'pg-del-1': 'Mahak Maurya',
    'pg-blr-1': 'Rahul Sharma',
    'pg-bom-1': 'Aman Verma',
    'pg-pun-1': 'Priya Singh',
    'pg-hyd-1': 'Rohan Gupta',
    'pg-jai-1': 'Neha Mishra'
  };

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  }

  function latLngToSatTile(lat, lng, z = 16) {
    const n = Math.pow(2, z);
    const x = Math.floor(((lng + 180) / 360) * n);
    const latRad = (lat * Math.PI) / 180;

    const y = Math.floor(
      (
        1 -
        Math.log(
          Math.tan(latRad) + 1 / Math.cos(latRad)
        ) / Math.PI
      ) / 2 * n
    );

    return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
  }

  function makeSvgPreview(accent, label) {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 180">
        <rect width="420" height="180" fill="${accent}"/>
        <text x="210" y="96" fill="#FFFFFF"
          font-family="sans-serif" font-size="18"
          font-weight="700" text-anchor="middle">${label}</text>
      </svg>
    `;

    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
  }

  const DEFAULT_SPOTS = [
    {
      id: 'pg-lko-1',
      title: 'Shaded Covered Gate Bay',
      area: 'Hazratganj',
      city: 'Lucknow',
      pincode: '226001',
      exactAddress: '18/4 Sapru Marg, Near Gate 2, Hazratganj, Lucknow',
      lat: 26.8505,
      lng: 80.9462,
      vehicleTypes: ['2W', '4W', 'EV'],
      hourlyRate: 40,
      openFrom: '08:00',
      openTill: '22:00',
      isAvailable: true,
      rating: 4.9,
      hostName: 'Aditya Yadav',
      hostPhone: '+91 90000 00001',
      verified: false,
      isDemo: true,
      photoUrl: 'assets/images/spot-1.jpg',
      fallbackPhotoUrl: latLngToSatTile(26.8505, 80.9462, 16)
    },
    {
      id: 'pg-lko-2',
      title: 'Wide Villa Driveway',
      area: 'Gomti Nagar',
      city: 'Lucknow',
      pincode: '226010',
      exactAddress: 'Plot 3/42, Vipul Khand, Gomti Nagar, Lucknow',
      lat: 26.8559,
      lng: 80.9985,
      vehicleTypes: ['4W', 'EV'],
      hourlyRate: 35,
      openFrom: '07:00',
      openTill: '23:00',
      isAvailable: true,
      rating: 4.8,
      hostName: 'Harshit Kumar Singh',
      hostPhone: '+91 90000 00002',
      verified: false,
      isDemo: true,
      photoUrl: 'assets/images/spot-2.jpg',
      fallbackPhotoUrl: latLngToSatTile(26.8559, 80.9985, 16)
    },
    {
      id: 'pg-del-1',
      title: 'Inner Circle Courtyard',
      area: 'Connaught Place',
      city: 'New Delhi',
      pincode: '110001',
      exactAddress: 'Block M-11 Rear Courtyard, CP, New Delhi',
      lat: 28.6315,
      lng: 77.2167,
      vehicleTypes: ['2W', '4W'],
      hourlyRate: 70,
      openFrom: '08:00',
      openTill: '21:30',
      isAvailable: true,
      rating: 4.7,
      hostName: 'Mahak Maurya',
      hostPhone: '+91 90000 00003',
      verified: false,
      isDemo: true,
      photoUrl: 'assets/images/spot-3.jpg',
      fallbackPhotoUrl: latLngToSatTile(28.6315, 77.2167, 16)
    },
    {
      id: 'pg-blr-1',
      title: 'EV Home Charger Slot',
      area: 'Indiranagar',
      city: 'Bengaluru',
      pincode: '560038',
      exactAddress: '12th Main, HAL 2nd Stage, Indiranagar, Bengaluru',
      lat: 12.9719,
      lng: 77.6412,
      vehicleTypes: ['4W', 'EV'],
      hourlyRate: 60,
      openFrom: '06:00',
      openTill: '23:30',
      isAvailable: true,
      rating: 4.9,
      hostName: 'Rahul Sharma',
      hostPhone: '+91 90000 00004',
      verified: false,
      isDemo: true,
      photoUrl: 'assets/images/spot-4.jpg',
      fallbackPhotoUrl: latLngToSatTile(12.9719, 77.6412, 16)
    },
    {
      id: 'pg-bom-1',
      title: 'Pali Hill Secure Porch',
      area: 'Bandra West',
      city: 'Mumbai',
      pincode: '400050',
      exactAddress: 'Rose Villa Porch, 16th Road, Bandra West, Mumbai',
      lat: 19.0607,
      lng: 72.8362,
      vehicleTypes: ['2W', '4W'],
      hourlyRate: 90,
      openFrom: '09:00',
      openTill: '22:00',
      isAvailable: false,
      rating: 4.8,
      hostName: 'Aman Verma',
      hostPhone: '+91 90000 00005',
      verified: false,
      isDemo: true,
      photoUrl: 'assets/images/spot-5.jpg',
      fallbackPhotoUrl: latLngToSatTile(19.0607, 72.8362, 16)
    },
    {
      id: 'pg-pun-1',
      title: 'Tree-Lined Bungalow Bay',
      area: 'Koregaon Park',
      city: 'Pune',
      pincode: '411001',
      exactAddress: 'Lane 6, Bungalow 9, Koregaon Park, Pune',
      lat: 18.5362,
      lng: 73.8939,
      vehicleTypes: ['2W', '4W', 'EV'],
      hourlyRate: 45,
      openFrom: '07:30',
      openTill: '22:30',
      isAvailable: true,
      rating: 4.9,
      hostName: 'Priya Singh',
      hostPhone: '+91 90000 00006',
      verified: false,
      isDemo: true,
      photoUrl: 'assets/images/spot-6.jpg',
      fallbackPhotoUrl: latLngToSatTile(18.5362, 73.8939, 16)
    },
    {
      id: 'pg-hyd-1',
      title: 'Corner Residence Slot',
      area: 'Jubilee Hills',
      city: 'Hyderabad',
      pincode: '500033',
      exactAddress: 'Road No. 36, Plot 148, Jubilee Hills, Hyderabad',
      lat: 17.4319,
      lng: 78.4073,
      vehicleTypes: ['4W', 'EV'],
      hourlyRate: 50,
      openFrom: '08:00',
      openTill: '23:00',
      isAvailable: true,
      rating: 4.8,
      hostName: 'Rohan Gupta',
      hostPhone: '+91 90000 00007',
      verified: false,
      isDemo: true,
      photoUrl: 'assets/images/spot-7.jpg',
      fallbackPhotoUrl: latLngToSatTile(17.4319, 78.4073, 16)
    },
    {
      id: 'pg-jai-1',
      title: 'Quiet Heritage Driveway',
      area: 'Malviya Nagar',
      city: 'Jaipur',
      pincode: '302017',
      exactAddress: 'Sector 4, House B-22, Malviya Nagar, Jaipur',
      lat: 26.8511,
      lng: 75.8058,
      vehicleTypes: ['2W', '4W'],
      hourlyRate: 30,
      openFrom: '07:00',
      openTill: '22:00',
      isAvailable: true,
      rating: 4.7,
      hostName: 'Neha Mishra',
      hostPhone: '+91 90000 00008',
      verified: false,
      isDemo: true,
      photoUrl: 'assets/images/spot-8.jpg',
      fallbackPhotoUrl: latLngToSatTile(26.8511, 75.8058, 16)
    }
  ];

  const listeners = new Set();
  let channel = null;

  try {
    channel = new BroadcastChannel('parkgrid_sync');
  } catch (error) {
    channel = null;
  }

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function writeJSON(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.warn('ParkGrid storage error:', error);
    }

    if (channel) {
      channel.postMessage({
        key,
        ts: Date.now()
      });
    }

    notify();
  }

  function notify() {
    listeners.forEach((fn) => {
      try {
        fn();
      } catch (error) {
        console.warn('ParkGrid listener error:', error);
      }
    });
  }

  // Keep tabs in sync when local data changes.
  if (channel) {
    channel.addEventListener('message', () => notify());
  }

  window.addEventListener('storage', (event) => {
    if (Object.values(KEYS).includes(event.key)) {
      notify();
    }
  });

  // Create demo spots for a fresh browser.
  if (!readJSON(KEYS.spots, null)) {
    writeJSON(KEYS.spots, DEFAULT_SPOTS);
  }

  // Update names of the eight existing demo spots without
  // changing any user-created listings.
  function migrateDemoHosts() {
    const spots = readJSON(KEYS.spots, DEFAULT_SPOTS);

    if (!Array.isArray(spots)) return;

    let changed = false;

    spots.forEach((spot) => {
      const newHostName = DEMO_HOSTS[spot.id];

      if (newHostName && spot.hostName !== newHostName) {
        spot.hostName = newHostName;
        changed = true;
      }

      if (newHostName && spot.isDemo !== true) {
        spot.isDemo = true;
        changed = true;
      }

      // Demo listings are not independently KYC verified.
      if (newHostName && spot.verified !== false) {
        spot.verified = false;
        changed = true;
      }

      if (
        newHostName &&
        !spot.fallbackPhotoUrl &&
        Number.isFinite(Number(spot.lat)) &&
        Number.isFinite(Number(spot.lng))
      ) {
        spot.fallbackPhotoUrl = latLngToSatTile(
          Number(spot.lat),
          Number(spot.lng),
          16
        );
        changed = true;
      }
    });

    if (changed) {
      writeJSON(KEYS.spots, spots);
    }
  }

  migrateDemoHosts();

  function getSpots() {
    const spots = readJSON(KEYS.spots, DEFAULT_SPOTS);
    return Array.isArray(spots) ? spots : DEFAULT_SPOTS;
  }

  function getBookings() {
    const list = readJSON(KEYS.bookings, []);
    return Array.isArray(list) ? list : [];
  }

  function getUser() {
    return readJSON(KEYS.user, null);
  }

  function saveUser(user) {
    writeJSON(KEYS.user, user);
  }

  function addSpot(payload) {
    const user = getUser();
    const spots = getSpots();

    const lat = Number(payload.lat);
    const lng = Number(payload.lng);
    const satUrl = latLngToSatTile(lat, lng, 16);

    const spot = {
      id: 'pg-' + Date.now().toString(36),
      title: payload.title.trim(),
      area: payload.area.trim(),
      city: payload.city.trim(),
      pincode: payload.pincode.trim(),
      exactAddress: payload.exactAddress.trim(),
      lat,
      lng,
      vehicleTypes: payload.vehicleTypes.length
        ? payload.vehicleTypes
        : ['4W'],
      hourlyRate: Math.max(
        10,
        Number(payload.hourlyRate) || 40
      ),
      openFrom: payload.openFrom || '08:00',
      openTill: payload.openTill || '22:00',
      isAvailable: true,
      rating: 5.0,
      hostName: user ? user.name : 'Verified Host',
      hostPhone: user ? user.phone : '',
      verified: false,
      isDemo: false,
      isMine: true,
      photoUrl: payload.photoUrl || satUrl,
      fallbackPhotoUrl: satUrl
    };

    spots.unshift(spot);
    writeJSON(KEYS.spots, spots);

    return spot;
  }

  function toggleSpotAvailability(spotId) {
    const spots = getSpots();
    const target = spots.find((s) => s.id === spotId);

    if (!target) return null;

    target.isAvailable = !target.isAvailable;
    writeJSON(KEYS.spots, spots);

    return target;
  }

  function createBooking({ spotId, vehicleNumber, hours }) {
    const spots = getSpots();
    const spot = spots.find((s) => s.id === spotId);

    if (!spot || !spot.isAvailable) {
      throw new Error(
        'This spot was just booked by another driver.'
      );
    }

    const hrs = Math.max(
      1,
      Math.min(12, Number(hours) || 1)
    );

    const user = getUser();
    const now = Date.now();
    const token =
      'PG-' + Math.floor(1000 + Math.random() * 9000);

    const totalAmount = spot.hourlyRate * hrs;

    const booking = {
      id: 'bk-' + now.toString(36),
      token,
      spotId: spot.id,
      spotTitle: spot.title,
      area: `${spot.area}, ${spot.city}`,
      exactAddress: spot.exactAddress,
      lat: spot.lat,
      lng: spot.lng,
      hostName: spot.hostName,
      hostPhone: spot.hostPhone,
      parkerName: user ? user.name : 'Guest Driver',
      vehicleNumber: vehicleNumber.toUpperCase().trim(),
      hours: hrs,
      totalAmount,
      status: 'confirmed',
      createdAt: now,
      expiresAt: now + hrs * 60 * 60 * 1000
    };

    spot.isAvailable = false;

    const bookings = getBookings();
    bookings.unshift(booking);

    writeJSON(KEYS.spots, spots);
    writeJSON(KEYS.bookings, bookings);

    return booking;
  }

  function verifyCheckIn(tokenRaw) {
    const clean = String(tokenRaw || '')
      .trim()
      .toUpperCase();

    const bookings = getBookings();

    const booking = bookings.find(
      (b) => b.token.toUpperCase() === clean
    );

    if (!booking) {
      throw new Error(
        'Token not found. Please check the QR code.'
      );
    }

    if (booking.status === 'completed') {
      throw new Error(
        'This pass has already ended.'
      );
    }

    booking.status = 'checked_in';
    booking.checkedInAt = Date.now();

    writeJSON(KEYS.bookings, bookings);

    return booking;
  }

  function completeBooking(bookingId) {
    const bookings = getBookings();
    const booking = bookings.find(
      (b) => b.id === bookingId
    );

    if (!booking) return null;

    booking.status = 'completed';
    booking.completedAt = Date.now();

    const spots = getSpots();
    const spot = spots.find(
      (s) => s.id === booking.spotId
    );

    if (spot) {
      spot.isAvailable = true;
    }

    writeJSON(KEYS.spots, spots);
    writeJSON(KEYS.bookings, bookings);

    return booking;
  }

  window.ParkGridStore = {
    isCloud: Boolean(FIREBASE_CONFIG),
    escapeHtml,
    latLngToSatTile,
    makeSvgPreview,
    getSpots,
    getBookings,
    getUser,
    saveUser,
    addSpot,
    toggleSpotAvailability,
    createBooking,
    verifyCheckIn,
    completeBooking,

    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    }
  };
})();