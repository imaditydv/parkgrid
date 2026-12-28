/* Interactive Procedural 3D Smart Driveway Hero (Three.js r128) */
(function () {
  function initScene3D() {
    const canvas = document.getElementById('hero-3d-canvas');
    const wrap = document.getElementById('hero-3d-wrap');
    const fallback = document.getElementById('hero-3d-fallback');
    const hudStatus = document.getElementById('hud-bay-status');
    if (!canvas || !wrap) return;

    if (typeof THREE === 'undefined') {
      canvas.hidden = true;
      if (fallback) fallback.hidden = false;
      return;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (e) {
      canvas.hidden = true;
      if (fallback) fallback.hidden = false;
      return;
    }

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 4 / 3, 0.1, 100);
    const baseCamPos = { x: 8.4, y: 6.4, z: 9.6 };
    camera.position.set(baseCamPos.x, baseCamPos.y, baseCamPos.z);
    camera.lookAt(0, 0.6, 0.2);

    // Lights
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
    keyLight.position.set(8, 13, 7);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x10b981, 2.2, 22);
    rimLight.position.set(-4.5, 4.2, 3.5);
    scene.add(rimLight);

    const porchLight = new THREE.PointLight(0xfbbf24, 1.3, 12);
    porchLight.position.set(0, 2.8, -2.5);
    scene.add(porchLight);

    // World Group
    const world = new THREE.Group();
    scene.add(world);

    // Ground Slab
    const slabMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.78, metalness: 0.12 });
    const slab = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.35, 11.4), slabMat);
    slab.position.y = -0.18;
    slab.receiveShadow = true;
    world.add(slab);

    // Subtle Grid on Road
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 });
    const road = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.04, 3.0), roadMat);
    road.position.set(0, 0.01, 4.1);
    road.receiveShadow = true;
    world.add(road);

    // Dashed road divider
    for (let i = -3.8; i <= 3.8; i += 1.6) {
      const dash = new THREE.Mesh(
        new THREE.PlaneGeometry(0.75, 0.12),
        new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.55 })
      );
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(i, 0.04, 4.1);
      world.add(dash);
    }

    // Driveway Bay Pad
    const padMat = new THREE.MeshStandardMaterial({ color: 0x162032, roughness: 0.65, metalness: 0.15 });
    const pad = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.05, 4.6), padMat);
    pad.position.set(0, 0.02, 0.1);
    pad.receiveShadow = true;
    world.add(pad);

    // Glowing Emerald Bay Border
    const lineMat = new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.85 });
    const leftLine = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 4.3), lineMat);
    leftLine.rotation.x = -Math.PI / 2;
    leftLine.position.set(-1.5, 0.055, 0.1);
    world.add(leftLine);

    const rightLine = leftLine.clone();
    rightLine.position.x = 1.5;
    world.add(rightLine);

    const backLine = new THREE.Mesh(new THREE.PlaneGeometry(3.08, 0.09), lineMat);
    backLine.rotation.x = -Math.PI / 2;
    backLine.position.set(0, 0.055, -2.0);
    world.add(backLine);

    // Pulsing Hologram Floor Ring
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.45, side: THREE.DoubleSide });
    const bayRing = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.38, 40), ringMat);
    bayRing.rotation.x = -Math.PI / 2;
    bayRing.position.set(0, 0.06, -0.1);
    world.add(bayRing);

    // Modern Architectural Home Backdrop
    const houseMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.6 });
    const house = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.0, 2.8), houseMat);
    house.position.set(0, 1.5, -3.7);
    house.castShadow = true;
    house.receiveShadow = true;
    world.add(house);

    const roofMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.2 });
    const roof = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.22, 3.5), roofMat);
    roof.position.set(0, 3.05, -3.5);
    roof.castShadow = true;
    world.add(roof);

    // Warm Glowing Windows
    const winMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.85,
      roughness: 0.2
    });
    const winLeft = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.1, 0.08), winMat);
    winLeft.position.set(-2.1, 1.85, -2.28);
    world.add(winLeft);

    const winRight = winLeft.clone();
    winRight.position.x = 2.1;
    world.add(winRight);

    // Carport Canopy Posts
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.55, roughness: 0.35 });
    [-1.78, 1.78].forEach((xPos) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.3, 0.14), pillarMat);
      post.position.set(xPos, 1.15, 2.1);
      post.castShadow = true;
      world.add(post);
    });
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(4.0, 0.12, 4.9),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, transparent: true, opacity: 0.72, metalness: 0.6, roughness: 0.2 })
    );
    canopy.position.set(0, 2.32, 0.05);
    canopy.castShadow = true;
    world.add(canopy);

    // EV Charger Pillar
    const evBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 1.25, 0.26),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.25 })
    );
    evBody.position.set(-1.95, 0.62, -1.2);
    evBody.castShadow = true;
    world.add(evBody);

    const evLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.09, 0.06),
      new THREE.MeshBasicMaterial({ color: 0x10b981 })
    );
    evLed.position.set(-1.95, 1.05, -1.06);
    world.add(evLed);

    // Minimalist Trees
    function addTree(x, z, scale) {
      const g = new THREE.Group();
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1 * scale, 0.14 * scale, 0.8 * scale, 8),
        new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 })
      );
      trunk.position.y = 0.4 * scale;
      const crown = new THREE.Mesh(
        new THREE.SphereGeometry(0.62 * scale, 14, 14),
        new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.75 })
      );
      crown.position.y = 1.15 * scale;
      crown.castShadow = true;
      g.add(trunk, crown);
      g.position.set(x, 0, z);
      world.add(g);
    }
    addTree(-3.8, -0.5, 1.05);
    addTree(3.7, -0.9, 1.2);
    addTree(3.4, 1.2, 0.8);

    // Smart Barrier Gate Arm
    const gatePivot = new THREE.Group();
    gatePivot.position.set(1.9, 0.85, 2.55);
    world.add(gatePivot);

    const gateBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.92, 0.26),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.4, roughness: 0.4 })
    );
    gateBox.position.set(1.9, 0.46, 2.55);
    world.add(gateBox);

    const gateArm = new THREE.Mesh(
      new THREE.BoxGeometry(3.45, 0.08, 0.08),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0x10b981, emissiveIntensity: 0.28 })
    );
    gateArm.position.set(-1.72, 0, 0);
    gatePivot.add(gateArm);

    // Sleek Metallic 3D Car
    const car = new THREE.Group();
    const carBodyMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, metalness: 0.68, roughness: 0.22 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.9, roughness: 0.1 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.56, 3.35), carBodyMat);
    chassis.position.y = 0.52;
    chassis.castShadow = true;
    car.add(chassis);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.48, 1.75), carBodyMat);
    cabin.position.set(0, 0.98, 0.1);
    cabin.castShadow = true;
    car.add(cabin);

    const windShield = new THREE.Mesh(new THREE.BoxGeometry(1.41, 0.34, 1.48), glassMat);
    windShield.position.set(0, 0.98, 0.1);
    car.add(windShield);

    // Headlights (front is -Z)
    const headLightMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    [-0.55, 0.55].forEach((x) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.06), headLightMat);
      hl.position.set(x, 0.56, -1.68);
      car.add(hl);
    });

    // Taillights (+Z)
    const tailMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    [-0.55, 0.55].forEach((x) => {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.06), tailMat);
      tl.position.set(x, 0.56, 1.68);
      car.add(tl);
    });

    // Wheels
    const wheelGeo = new THREE.CylinderGeometry(0.31, 0.31, 0.22, 16);
    wheelGeo.rotateZ(Math.PI / 2);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });
    const wheels = [];
    [[-0.84, 0.31, -1.02], [0.84, 0.31, -1.02], [-0.84, 0.31, 1.02], [0.84, 0.31, 1.02]].forEach(([x, y, z]) => {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.position.set(x, y, z);
      w.castShadow = true;
      car.add(w);
      wheels.push(w);
    });

    car.position.set(0, 0, 5.2);
    world.add(car);

    // Floating Ambient Particles
    const pCount = 42;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 11;
      pPos[i * 3 + 1] = 0.8 + Math.random() * 4.5;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 9;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({ color: 0x34d399, size: 0.09, transparent: true, opacity: 0.65 });
    const particles = new THREE.Points(pGeo, pMat);
    world.add(particles);

    // Dynamic Dark / Light Mode Scene Swap
    function syncTheme(theme) {
      const isDark = theme === 'dark';
      slabMat.color.setHex(isDark ? 0x0f172a : 0xe2e8f0);
      roadMat.color.setHex(isDark ? 0x1e293b : 0x64748b);
      padMat.color.setHex(isDark ? 0x162032 : 0xcbd5e1);
      houseMat.color.setHex(isDark ? 0x1f2937 : 0xf1f5f9);
      roofMat.color.setHex(isDark ? 0x334155 : 0x94a3b8);
      hemiLight.color.setHex(isDark ? 0x93c5fd : 0xffffff);
      hemiLight.groundColor.setHex(isDark ? 0x020617 : 0xcbd5e1);
      hemiLight.intensity = isDark ? 0.78 : 1.05;
      keyLight.intensity = isDark ? 1.15 : 1.35;
      rimLight.intensity = isDark ? 2.4 : 0.7;
      winMat.emissiveIntensity = isDark ? 0.95 : 0.25;
      pMat.opacity = isDark ? 0.65 : 0.35;
    }

    syncTheme(window.ParkGridTheme ? window.ParkGridTheme.get() : 'dark');
    window.addEventListener('parkgrid:themechange', (e) => syncTheme(e.detail.theme));

    // Smooth Orbit Parallax on Pointer Move
    let targetX = 0, targetY = 0;
    wrap.addEventListener('pointermove', (e) => {
      const rect = wrap.getBoundingClientRect();
      targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2.2;
      targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 1.1;
    });
    wrap.addEventListener('pointerleave', () => { targetX = 0; targetY = 0; });

    // Responsive Resize
    function resize() {
      const w = wrap.clientWidth;
      const h = wrap.clientHeight || 320;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }
    resize();
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(resize).observe(wrap);
    } else {
      window.addEventListener('resize', resize);
    }

    // Animation Cycle: Drive In -> Gate Lift -> Park & Pulse -> Exit
    let lastStatus = '';
    const setStatus = (txt) => {
      if (hudStatus && txt !== lastStatus) {
        hudStatus.textContent = txt;
        lastStatus = txt;
      }
    };

    const clock = new THREE.Clock();
    function easeInOut(t) {
      return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    }

    function animate() {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Gentle camera parallax + sway
      const swayX = prefersReduced ? 0 : Math.sin(t * 0.35) * 0.45;
      camera.position.x += (baseCamPos.x + targetX * 1.4 + swayX - camera.position.x) * 0.05;
      camera.position.y += (baseCamPos.y - targetY * 0.9 - camera.position.y) * 0.05;
      camera.lookAt(0, 0.7, 0.1);

      // Ring pulse
      const pulse = 1 + Math.sin(t * 3.0) * 0.08;
      bayRing.scale.set(pulse, pulse, 1);
      ringMat.opacity = 0.28 + Math.abs(Math.sin(t * 3.0)) * 0.38;
      particles.rotation.y = t * 0.05;

      // Car parking choreography (11 second smooth loop)
      if (!prefersReduced) {
        const cycle = t % 11;
        let carZ = 0;
        let gateAngle = 0;

        if (cycle < 3.4) {
          const p = easeInOut(cycle / 3.4);
          carZ = 5.4 - p * 5.5;
          gateAngle = Math.sin(Math.min(cycle / 2.2, 1) * Math.PI * 0.5) * 1.25;
          setStatus('Bay A1 • Entering...');
        } else if (cycle < 7.2) {
          carZ = -0.1;
          gateAngle = Math.max(0, 1.25 - (cycle - 3.4) * 1.2);
          setStatus('Bay A1 • Secured & Charging');
        } else if (cycle < 9.8) {
          const p = easeInOut((cycle - 7.2) / 2.6);
          carZ = -0.1 + p * 5.5;
          gateAngle = Math.min(1.25, (cycle - 7.2) * 2.2);
          setStatus('Bay A1 • Releasing...');
        } else {
          carZ = 5.4;
          gateAngle = Math.max(0, 1.25 - (cycle - 9.8) * 1.8);
          setStatus('Bay A1 • Available Now');
        }

        const deltaZ = carZ - car.position.z;
        car.position.z = carZ;
        wheels.forEach((w) => { w.rotation.x += deltaZ * 2.8; });
        gatePivot.rotation.z = -gateAngle;
      } else {
        car.position.z = -0.1;
        setStatus('Bay A1 • Available');
      }

      renderer.render(scene, camera);
    }
    animate();
  }

  document.addEventListener('DOMContentLoaded', initScene3D);
})();