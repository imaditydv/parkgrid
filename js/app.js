
:root {
  --bg: #080d16;
  --surface: #111a29;
  --surface-2: #172235;
  --border: rgba(255,255,255,.08);
  --text: #f4f7fc;
  --muted: #8995a8;
  --green: #a6f36b;
  --green-dark: #172b16;
  --purple: #a78bfa;
  --orange: #ffb36b;
  --blue: #75b9ff;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  min-height: 100vh;
  background:
    radial-gradient(ellipse at 80% 0%, rgba(89, 125, 77, .10), transparent 35%),
    var(--bg);
  color: var(--text);
  font-family: "DM Sans", sans-serif;
  -webkit-font-smoothing: antialiased;
}

button, a {
  font: inherit;
}

a {
  color: inherit;
  text-decoration: none;
}

button {
  color: inherit;
  cursor: pointer;
}

.app-shell {
  width: 100%;
  max-width: 1180px;
  min-height: 100vh;
  margin: auto;
  padding: 0 34px 110px;
}

.topbar {
  height: 82px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--border);
}

.brand {
  display: flex;
  align-items: center;
  gap: 11px;
  font-family: "Space Grotesk", sans-serif;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -.8px;
}

.brand > span:last-child > span {
  color: var(--green);
}

.brand-mark {
  display: grid;
  place-items: center;
  width: 37px;
  height: 37px;
  border-radius: 12px;
  background: var(--green);
  color: #10180d;
  font-size: 23px;
}

.icon-button {
  border: 1px solid var(--border);
  background: var(--surface);
  border-radius: 12px;
  padding: 10px 16px;
  font-size: 13px;
  font-weight: 700;
  transition: .2s ease;
}

.icon-button:hover {
  border-color: var(--green);
  transform: translateY(-2px);
}

.icon-button span:first-child {
  color: var(--green);
  font-size: 17px;
}

.main-content {
  padding-top: 48px;
}

.screen {
  display: none;
  animation: screenIn .35s ease both;
}

.screen.active {
  display: block;
}

@keyframes screenIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.eyebrow {
  color: var(--green);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 2px;
  margin-bottom: 13px;
}

h1, h2, h3 {
  font-family: "Space Grotesk", sans-serif;
}

h1 {
  font-size: clamp(35px, 5vw, 57px);
  line-height: 1.12;
  letter-spacing: -2.5px;
  font-weight: 700;
}

h1 span {
  color: var(--green);
}

.muted {
  color: var(--muted);
  font-size: 14px;
  line-height: 1.7;
  margin-top: 12px;
}

.welcome-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 32px;
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #a9b6c9;
  font-size: 11px;
  padding: 9px 13px;
  background: rgba(255,255,255,.035);
  border: 1px solid var(--border);
  border-radius: 30px;
  white-space: nowrap;
  margin-bottom: 5px;
}

.status-indicator span {
  width: 7px;
  height: 7px;
  background: var(--green);
  border-radius: 50%;
  box-shadow: 0 0 12px var(--green);
}

.hero-card {
  min-height: 310px;
  border: 1px solid rgba(166,243,107,.14);
  border-radius: 25px;
  overflow: hidden;
  position: relative;
  display: flex;
  align-items: center;
  padding: 42px;
  background:
    radial-gradient(circle at 80% 50%, rgba(166,243,107,.12), transparent 28%),
    linear-gradient(115deg, #17271d, #111b20 65%, #101a24);
}

.hero-content {
  position: relative;
  z-index: 2;
  max-width: 470px;
}

.hero-tag {
  color: var(--green);
  font-size: 9px;
  letter-spacing: 2px;
  font-weight: 800;
}

.hero-card h2 {
  font-size: clamp(31px, 4vw, 44px);
  line-height: 1.13;
  letter-spacing: -1.5px;
  margin: 16px 0 10px;
}

.hero-card p {
  color: #a5b3a7;
  font-size: 13px;
  line-height: 1.7;
  max-width: 290px;
}

.primary-button {
  min-height: 45px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  padding: 0 19px;
  margin-top: 22px;
  border: none;
  border-radius: 11px;
  background: var(--green);
  color: #10180d;
  font-size: 12px;
  font-weight: 800;
  transition: .2s ease;
}

.primary-button:hover {
  transform: translateY(-3px);
  box-shadow: 0 9px 25px rgba(166,243,107,.17);
}

.hero-art {
  position: absolute;
  width: 300px;
  height: 300px;
  right: 8%;
  top: 50%;
  transform: translateY(-50%);
  display: grid;
  place-items: center;
}

.orbit {
  position: absolute;
  border: 1px solid rgba(166,243,107,.2);
  border-radius: 50%;
  width: 230px;
  height: 230px;
}

.orbit-two {
  width: 165px;
  height: 165px;
  border-color: rgba(166,243,107,.3);
}

.pin {
  width: 72px;
  height: 72px;
  display: grid;
  place-items: center;
  border-radius: 23px;
  background: var(--green);
  color: #10180d;
  font-family: "Space Grotesk", sans-serif;
  font-size: 43px;
  font-weight: 700;
  box-shadow: 0 0 65px rgba(166,243,107,.3);
  transform: rotate(-8deg);
  z-index: 2;
}

.art-dot {
  position: absolute;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--green);
  box-shadow: 0 0 17px var(--green);
}

.dot-one {
  top: 45px;
  right: 60px;
}

.dot-two {
  bottom: 48px;
  left: 40px;
}

.section-heading {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin: 40px 0 19px;
}

.section-heading h2 {
  font-size: 21px;
  letter-spacing: -.5px;
}

.quick-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}

.quick-card {
  min-height: 175px;
  position: relative;
  text-align: left;
  border: 1px solid var(--border);
  border-radius: 17px;
  padding: 19px;
  background: linear-gradient(145deg, #141e2e, #101824);
  transition: .25s ease;
}

.quick-card:hover {
  transform: translateY(-5px);
  border-color: rgba(166,243,107,.35);
  background: #182536;
}

.quick-icon {
  width: 39px;
  height: 39px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  font-size: 23px;
  margin-bottom: 19px;
}

.quick-icon.green, .feature-icon {
  background: rgba(166,243,107,.12);
  color: var(--green);
}

.quick-icon.purple, .feature-icon.purple {
  background: rgba(167,139,250,.13);
  color: var(--purple);
}

.quick-icon.orange, .feature-icon.orange {
  background: rgba(255,179,107,.13);
  color: var(--orange);
}

.quick-icon.blue {
  background: rgba(117,185,255,.13);
  color: var(--blue);
}

.quick-card strong {
  display: block;
  font-size: 13px;
  margin-bottom: 6px;
}

.quick-card small {
  color: var(--muted);
  font-size: 10px;
  line-height: 1.5;
}

.card-arrow {
  position: absolute;
  top: 18px;
  right: 18px;
  color: #78879a;
  font-size: 15px;
}

.info-banner {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 23px;
  padding: 19px;
  border: 1px solid var(--border);
  border-radius: 15px;
  background: rgba(255,255,255,.025);
}

.info-icon {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: rgba(166,243,107,.1);
  color: var(--green);
  font-size: 20px;
}

.info-banner strong {
  font-size: 12px;
}

.info-banner p {
  color: var(--muted);
  font-size: 11px;
  margin-top: 5px;
}

.feature-panel {
  max-width: 650px;
  margin-top: 30px;
  padding: 30px;
  border: 1px solid var(--border);
  border-radius: 21px;
  background: linear-gradient(145deg, #152132, #101824);
}

.feature-icon {
  width: 52px;
  height: 52px;
  display: grid;
  place-items: center;
  border-radius: 15px;
  font-size: 26px;
  margin-bottom: 23px;
}

.feature-panel h2 {
  font-size: 23px;
  margin-bottom: 10px;
}

.feature-panel p {
  color: var(--muted);
  font-size: 13px;
  line-height: 1.8;
}

.full-button {
  width: 100%;
}

.profile-card, .developer-card {
  max-width: 650px;
  border: 1px solid var(--border);
  border-radius: 20px;
  padding: 26px;
  margin-top: 28px;
  background: linear-gradient(145deg, #152132, #101824);
}

.profile-logo, .developer-avatar {
  width: 57px;
  height: 57px;
  display: grid;
  place-items: center;
  border-radius: 17px;
  background: var(--green);
  color: #10180d;
  font-family: "Space Grotesk", sans-serif;
  font-size: 31px;
  font-weight: 700;
}

.profile-card h2 {
  font-size: 24px;
  margin-top: 17px;
}

.profile-card p, .developer-info p {
  color: var(--muted);
  font-size: 12px;
  margin-top: 7px;
}

.profile-badge {
  display: inline-block;
  color: var(--green);
  background: rgba(166,243,107,.09);
  padding: 8px 11px;
  border-radius: 8px;
  font-size: 9px;
  letter-spacing: 1px;
  margin-top: 18px;
}

.developer-card {
  margin-top: 15px;
}

.developer-avatar {
  background: #a78bfa;
  color: #17112a;
  font-size: 20px;
}

.developer-info {
  margin-top: 17px;
}

.developer-info h3 {
  font-size: 19px;
}

.social-links {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
  margin-top: 22px;
}

.social-links a {
  padding: 10px 13px;
  border: 1px solid var(--border);
  border-radius: 9px;
  background: rgba(255,255,255,.035);
  color: #dce4ef;
  font-size: 11px;
  transition: .2s;
}

.social-links a:hover {
  border-color: var(--green);
  color: var(--green);
}

.version-text {
  max-width: 650px;
  text-align: center;
  color: #69778a;
  font-size: 10px;
  margin-top: 30px;
}

.bottom-nav {
  position: fixed;
  z-index: 10;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: min(100%, 1180px);
  min-height: 75px;
  padding: 9px 18px calc(9px + env(safe-area-inset-bottom));
  display: flex;
  align-items: center;
  justify-content: space-around;
  background: rgba(10,16,26,.94);
  backdrop-filter: blur(20px);
  border: 1px solid var(--border);
  border-bottom: none;
  border-radius: 18px 18px 0 0;
}

.nav-item {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 5px;
  border: none;
  background: transparent;
  color: #77869a;
  transition: .2s ease;
}

.nav-item span {
  font-size: 22px;
  line-height: 1;
}

.nav-item small {
  font-size: 10px;
  font-weight: 600;
}

.nav-item.active {
  color: var(--green);
}

.nav-item.active span {
  transform: translateY(-2px);
}

@media (min-width: 900px) {
  .bottom-nav {
    width: 600px;
    bottom: 20px;
    border: 1px solid var(--border);
    border-radius: 18px;
  }

  .app-shell {
    padding-bottom: 130px;
  }
}

@media (max-width: 760px) {
  .app-shell {
    padding: 0 19px 105px;
  }

  .topbar {
    height: 68px;
  }

  .main-content {
    padding-top: 32px;
  }

  .welcome-row {
    align-items: flex-start;
    flex-direction: column;
    gap: 14px;
  }

  h1 {
    font-size: 39px;
    letter-spacing: -1.8px;
  }

  .hero-card {
    min-height: 300px;
    padding: 26px;
  }

  .hero-art {
    right: -115px;
    opacity: .35;
  }

  .hero-content {
    max-width: 290px;
  }

  .quick-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 11px;
  }

  .quick-card {
    min-height: 150px;
    padding: 15px;
  }

  .section-heading {
    margin-top: 33px;
  }

  .feature-panel {
    padding: 23px;
  }

  .bottom-nav {
    padding-left: 7px;
    padding-right: 7px;
  }

  .nav-item small {
    font-size: 9px;
  }
}

@media (max-width: 360px) {
  .app-shell {
    padding-left: 13px;
    padding-right: 13px;
  }

  .nav-item small {
    font-size: 8px;
  }

  .nav-item span {
    font-size: 20px;
  }

  .install-label {
    font-size: 11px;
  }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: .01ms !important;
    transition-duration: .01ms !important;
    scroll-behavior: auto !important;
  }
}
