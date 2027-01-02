
document.addEventListener("DOMContentLoaded", () => {
  const container = document.querySelector(".parking-scene");

  if (!container || !window.THREE) {
    console.warn("ParkGrid 3D scene: container or Three.js missing.");
    return;
  }

  const THREE = window.THREE;

  // Remove previous canvas
  container.innerHTML = "";

  // ==============================
  // SCENE
  // ==============================

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x071410);
  scene.fog = new THREE.Fog(0x071410, 25, 65);

  const camera = new THREE.PerspectiveCamera(
    42,
    container.clientWidth / container.clientHeight,
    0.1,
    150
  );

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  if ("outputColorSpace" in renderer) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  } else {
    renderer.outputEncoding = THREE.sRGBEncoding;
  }

  renderer.toneMapping = THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure = 0.9;
  renderer.domElement.className = "parkgrid-three-canvas";
  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";

  container.appendChild(renderer.domElement);

  // ==============================
  // CAMERA CONTROLS
  // ==============================

  let theta = 0.65;
  let phi = 1.05;
  let radius = 19;

  const target = new THREE.Vector3(0, 0.2, 0);

  function updateCamera() {
    phi = Math.max(0.35, Math.min(1.35, phi));

    camera.position.set(
      target.x + radius * Math.sin(phi) * Math.sin(theta),
      target.y + radius * Math.cos(phi),
      target.z + radius * Math.sin(phi) * Math.cos(theta)
    );

    camera.lookAt(target);
  }

  updateCamera();

  let dragging = false;
  let previousX = 0;
  let previousY = 0;
  let pointerMoved = false;

  renderer.domElement.addEventListener("pointerdown", event => {
    dragging = true;
    pointerMoved = false;

    previousX = event.clientX;
    previousY = event.clientY;

    renderer.domElement.setPointerCapture(event.pointerId);
    renderer.domElement.style.cursor = "grabbing";
  });

  renderer.domElement.addEventListener("pointermove", event => {
    if (!dragging) return;

    const dx = event.clientX - previousX;
    const dy = event.clientY - previousY;

    if (Math.abs(dx) + Math.abs(dy) > 3) {
      pointerMoved = true;
    }

    theta -= dx * 0.006;
    phi += dy * 0.004;

    previousX = event.clientX;
    previousY = event.clientY;

    updateCamera();
  });

  function stopDragging() {
    dragging = false;
    renderer.domElement.style.cursor = "grab";
  }

  renderer.domElement.addEventListener("pointerup", stopDragging);
  renderer.domElement.addEventListener("pointercancel", stopDragging);

  renderer.domElement.addEventListener("wheel", event => {
    event.preventDefault();

    radius += event.deltaY * 0.012;
    radius = Math.max(11, Math.min(30, radius));

    updateCamera();
  }, { passive: false });

  renderer.domElement.addEventListener("dblclick", () => {
    theta = 0.65;
    phi = 1.05;
    radius = 19;
    updateCamera();
  });

  renderer.domElement.style.cursor = "grab";
  renderer.domElement.style.touchAction = "none";


  // ==============================
  // PREMIUM COLOUR LIGHTING
  // ==============================

  scene.add(new THREE.HemisphereLight(0xd9f5e5, 0x24352b, 1.0));

  const ambient = new THREE.AmbientLight(0xffffff, 0.45);
  scene.add(ambient);

  const mainLight = new THREE.DirectionalLight(0xffffff, 2.0);
  mainLight.position.set(8, 15, 9);
  mainLight.castShadow = true;
  mainLight.shadow.mapSize.set(2048, 2048);
  mainLight.shadow.camera.left = -15;
  mainLight.shadow.camera.right = 15;
  mainLight.shadow.camera.top = 15;
  mainLight.shadow.camera.bottom = -15;
  scene.add(mainLight);

  const greenLight = new THREE.PointLight(0x10b981, 18, 20);
  greenLight.position.set(-7, 5, -3);
  scene.add(greenLight);

  const purpleLight = new THREE.PointLight(0x8b5cf6, 12, 20);
  purpleLight.position.set(7, 5, -2);
  scene.add(purpleLight);

  // ==============================
  // MATERIALS
  // ==============================

  const floorMaterial = new THREE.MeshStandardMaterial({
    color: 0x172b2b,
    roughness: 0.72,
    metalness: 0.18
  });

  const roadMaterial = new THREE.MeshStandardMaterial({
    color: 0x26343d,
    roughness: 0.85
  });

  const lineMaterial = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x047857,
    emissiveIntensity: 1.2
  });


  
  // ==============================
  // PARKGRID LUXURY GARDEN
  // ==============================

  const grassMaterial = new THREE.MeshStandardMaterial({
    color: 0x287a3c,
    roughness: 1
  });

  const darkGrass = new THREE.MeshStandardMaterial({
    color: 0x174c2c,
    roughness: 1
  });

  // ==============================
  // COMPLETE GARDEN GROUND + PARKING
  // ==============================

  // Large green landscape base
  const landscape = new THREE.Mesh(
    new THREE.PlaneGeometry(38, 28),
    darkGrass
  );

  landscape.rotation.x = -Math.PI / 2;
  landscape.position.y = -0.49;
  landscape.receiveShadow = true;
  scene.add(landscape);

  // Proper parking platform
  const parkingPlatform = new THREE.Mesh(
    new THREE.BoxGeometry(20, 0.4, 15),
    floorMaterial
  );

  parkingPlatform.position.set(0, -0.2, 0);
  parkingPlatform.receiveShadow = true;
  parkingPlatform.castShadow = true;
  scene.add(parkingPlatform);

  // Road
  const road = new THREE.Mesh(
    new THREE.BoxGeometry(19, 0.08, 3.3),
    roadMaterial
  );

  road.position.set(0, 0.045, 5.1);
  road.receiveShadow = true;
  scene.add(road);

  // Garden around parking platform
  addGardenPatch(0, -9.5, 22, 3, grassMaterial);
  addGardenPatch(0, 9.5, 22, 3, grassMaterial);
  addGardenPatch(-11, 0, 3, 17, darkGrass);
  addGardenPatch(11, 0, 3, 17, darkGrass);

  // Garden lawn
  function addGardenPatch(x, z, width, depth, material) {
    const grass = new THREE.Mesh(
      new THREE.BoxGeometry(width, 0.09, depth),
      material
    );

    grass.position.set(x, 0.025, z);
    grass.receiveShadow = true;
    scene.add(grass);
  }

  addGardenPatch(0, -6.25, 18, 2.1, grassMaterial);
  addGardenPatch(-9.1, 0, 1.3, 11, darkGrass);
  addGardenPatch(9.1, 0, 1.3, 11, darkGrass);

  // Garden bushes
  function addBush(x, z, size = 0.45) {
    const bush = new THREE.Mesh(
      new THREE.SphereGeometry(size, 12, 10),
      new THREE.MeshStandardMaterial({
        color: 0x15803d,
        roughness: 1
      })
    );

    bush.position.set(x, size * 0.7, z);
    bush.scale.y = 0.75;
    bush.castShadow = true;
    scene.add(bush);
  }

  for (let x = -8; x <= 8; x += 1.5) {
    addBush(x, -6.7, 0.42);
    addBush(x + 0.6, -5.8, 0.32);
  }

  // Decorative trees
  function addTree(x, z) {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.19, 1.5, 10),
      new THREE.MeshStandardMaterial({ color: 0x75452a })
    );

    trunk.position.set(x, 0.75, z);
    trunk.castShadow = true;
    scene.add(trunk);

    const leaves = new THREE.Mesh(
      new THREE.SphereGeometry(0.85, 16, 14),
      new THREE.MeshStandardMaterial({
        color: 0x16a34a,
        roughness: 0.9
      })
    );

    leaves.position.set(x, 1.85, z);
    leaves.scale.set(1, 1.2, 1);
    leaves.castShadow = true;
    scene.add(leaves);

    const upperLeaves = new THREE.Mesh(
      new THREE.SphereGeometry(0.58, 14, 12),
      new THREE.MeshStandardMaterial({
        color: 0x22c55e,
        roughness: 0.9
      })
    );

    upperLeaves.position.set(x + 0.25, 2.35, z);
    scene.add(upperLeaves);
  }

 addTree(-11.5, -9);
addTree(11.5, -9);
addTree(-11.5, 9);
addTree(11.5, 9);
  // ==============================
  // PARKING BAY LINES
  // ==============================

  function addBoxLine(x1, z1, x2, z2, color = 0x10b981) {
    const dx = x2 - x1;
    const dz = z2 - z1;

    const length = Math.sqrt(dx * dx + dz * dz);

    const material = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.95
    });

    const line = new THREE.Mesh(
      new THREE.BoxGeometry(length, 0.035, 0.045),
      material
    );

    line.position.set(
      (x1 + x2) / 2,
      0.035,
      (z1 + z2) / 2
    );

    line.rotation.y = -Math.atan2(dz, dx);

    scene.add(line);
  }

  const positions = [-6, -2, 2, 6];

  positions.forEach((x, index) => {
    const color = index === 3 ? 0xef4444 : 0x10b981;

    addBoxLine(x - 1.85, -4.2, x - 1.85, 2.8, color);
    addBoxLine(x + 1.85, -4.2, x + 1.85, 2.8, color);
    addBoxLine(x - 1.85, -4.2, x + 1.85, -4.2, color);
  });

  // ==============================
  // CAR FACTORY
  // ==============================

  const interactiveCars = [];

  function createCar(color, x, z, index) {
    const car = new THREE.Group();

   const paint = new THREE.MeshPhysicalMaterial({
  color: color,
  metalness: 0.38,
  roughness: 0.24,
  clearcoat: 1,
  clearcoatRoughness: 0.08
});

    const glass = new THREE.MeshPhysicalMaterial({
      color: 0x142f43,
      metalness: 0.25,
      roughness: 0.12,
      transparent: true,
      opacity: 0.88
    });

    const black = new THREE.MeshStandardMaterial({
      color: 0x101820,
      roughness: 0.65
    });

    const chrome = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.9,
      roughness: 0.22
    });

    const headlightMaterial = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe
    });

    // Main body
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.58, 3.55),
      paint
    );

    body.position.y = 0.7;
    body.castShadow = true;
    car.add(body);

    // Upper cabin
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.43, 0.57, 1.95),
      glass
    );

    cabin.position.set(0, 1.22, -0.12);
    cabin.castShadow = true;
    car.add(cabin);

    // Roof
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(1.38, 0.10, 1.85),
      paint
    );

    roof.position.set(0, 1.51, -0.12);
    car.add(roof);

    // Front and rear bumpers
    [-1.83, 1.83].forEach(z => {
      const bumper = new THREE.Mesh(
        new THREE.BoxGeometry(1.68, 0.18, 0.16),
        black
      );

      bumper.position.set(0, 0.47, z);
      car.add(bumper);
    });

    // Wheels and rims
    [-1.12, 1.12].forEach(z => {
      [-0.91, 0.91].forEach(xPos => {
        const wheel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.34, 0.34, 0.22, 32),
          black
        );

        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(xPos, 0.42, z);
        wheel.castShadow = true;
        car.add(wheel);

        const rim = new THREE.Mesh(
          new THREE.CylinderGeometry(0.19, 0.19, 0.235, 24),
          chrome
        );

        rim.rotation.z = Math.PI / 2;
        rim.position.copy(wheel.position);
        car.add(rim);
      });
    });

    // Headlights
    const headlights = [];

    [-0.57, 0.57].forEach(offset => {
      const light = new THREE.Mesh(
        new THREE.BoxGeometry(0.39, 0.14, 0.07),
        headlightMaterial
      );

      light.position.set(offset, 0.76, 1.80);
      car.add(light);
      headlights.push(light);
    });

    // Rear lights
    const rearMaterial = new THREE.MeshBasicMaterial({
      color: 0xef4444
    });

    [-0.57, 0.57].forEach(offset => {
      const light = new THREE.Mesh(
        new THREE.BoxGeometry(0.35, 0.13, 0.06),
        rearMaterial
      );

      light.position.set(offset, 0.76, -1.80);
      car.add(light);
    });

    // Side mirrors
    [-1, 1].forEach(side => {
      const mirror = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.17, 0.3),
        paint
      );

      mirror.position.set(side * 0.93, 1.10, 0.45);
      car.add(mirror);
    });

    // Car scale and placement
    car.scale.set(1.15, 1.15, 1.15);
    car.position.set(x, 0, z);
    car.rotation.y = Math.PI;

    scene.add(car);

    interactiveCars.push({
      object: car,
      headlights,
      active: false,
      index
    });

    return car;
  }

  // Four demonstration cars
 const carColors = [
  0x00c878, // Emerald Green
  0x2563eb, // Royal Blue
  0x8b35e8, // Luxury Purple
  0xe11d48  // Metallic Red
];
  positions.forEach((x, index) => {
    createCar(carColors[index], x, -0.65, index);
  });

  // ==============================
  // ROAD MARKINGS
  // ==============================

  for (let x = -8; x <= 8; x += 2.4) {
    const dash = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.035, 0.10),
      new THREE.MeshBasicMaterial({ color: 0xe2e8f0 })
    );

    dash.position.set(x, 0.08, 5.1);
    scene.add(dash);
  }

  // ==============================
  // DECORATIVE LIGHT POSTS
  // ==============================

  function createLightPost(x, z) {
    const poleMaterial = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      metalness: 0.8,
      roughness: 0.3
    });

    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.09, 3.4, 12),
      poleMaterial
    );

    pole.position.set(x, 1.7, z);
    pole.castShadow = true;
    scene.add(pole);

    const lamp = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.13, 0.35),
      new THREE.MeshBasicMaterial({ color: 0x6ee7b7 })
    );

    lamp.position.set(x, 3.42, z);
    scene.add(lamp);

    const glow = new THREE.PointLight(0x10b981, 12, 8);
    glow.position.set(x, 3.1, z);
    scene.add(glow);
  }

  createLightPost(-9, -5);
  createLightPost(9, -5);

  // ==============================
  // INTERACTIVE CAR CLICK
  // ==============================

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  renderer.domElement.addEventListener("click", event => {
    if (pointerMoved) return;

    const rect = renderer.domElement.getBoundingClientRect();

    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);

    const clickableObjects = [];

    interactiveCars.forEach(car => {
      car.object.traverse(child => {
        if (child.isMesh) clickableObjects.push(child);
      });
    });

    const hits = raycaster.intersectObjects(clickableObjects, false);

    if (!hits.length) return;

    const clicked = interactiveCars.find(car => {
      let parent = hits[0].object;

      while (parent) {
        if (parent === car.object) return true;
        parent = parent.parent;
      }

      return false;
    });

    if (!clicked) return;

    clicked.active = !clicked.active;

    clicked.headlights.forEach(light => {
      light.material.color.set(
        clicked.active ? 0x10b981 : 0xe0f2fe
      );
    });
  });

  // ==============================
  // RESIZE
  // ==============================

  function resizeScene() {
    const width = container.clientWidth;
    const height = container.clientHeight;

    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
  }

  const observer = new ResizeObserver(resizeScene);
  observer.observe(container);

  window.addEventListener("resize", resizeScene);

  // ==============================
  // ANIMATION LOOP
  // ==============================

  function animate() {
    requestAnimationFrame(animate);
    renderer.render(scene, camera);
  }

  animate();

  console.log("ParkGrid premium interactive 3D scene loaded.");
});
