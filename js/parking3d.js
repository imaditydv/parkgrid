
document.addEventListener("DOMContentLoaded", () => {
  const container = document.querySelector(".parking-scene");

  if (!container || !window.THREE) return;

  container.innerHTML = "";

  const THREE = window.THREE;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x071410);
  scene.fog = new THREE.Fog(0x071410, 18, 38);

  const camera = new THREE.PerspectiveCamera(
    42,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );

 camera.position.set(8, 8, 11);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;

  renderer.domElement.className = "parkgrid-three-canvas";
  container.appendChild(renderer.domElement);

  // Lighting
 scene.add(new THREE.AmbientLight(0xffffff, 1.1));

 const mainLight = new THREE.DirectionalLight(0xffffff, 3.5);
  mainLight.position.set(7, 12, 8);
  mainLight.castShadow = true;
  mainLight.shadow.mapSize.set(2048, 2048);
  scene.add(mainLight);

  const greenLight = new THREE.PointLight(0x10b981, 35, 18);
  greenLight.position.set(-6, 5, -4);
  scene.add(greenLight);

  const blueLight = new THREE.PointLight(0x2563eb, 22, 15);
  blueLight.position.set(6, 4, 5);
  scene.add(blueLight);

  // Materials
  const floorMaterial = new THREE.MeshStandardMaterial({
    color: 0x172a30,
    roughness: 0.82
  });

  const roadMaterial = new THREE.MeshStandardMaterial({
    color: 0x253440,
    roughness: 0.9
  });

  const greenLine = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x064e3b,
    emissiveIntensity: 0.8
  });

  // Main parking floor
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(17, 0.35, 12),
    floorMaterial
  );

  floor.position.y = -0.2;
  floor.receiveShadow = true;
  scene.add(floor);

  const road = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.06, 3.5),
    roadMaterial
  );

  road.position.set(0, 0.01, 3.7);
  road.receiveShadow = true;
  scene.add(road);

  // Parking bay lines
  function addLine(x1, z1, x2, z2, color = 0x10b981) {
    const points = [
      new THREE.Vector3(x1, 0.02, z1),
      new THREE.Vector3(x2, 0.02, z2)
    ];

    const geometry = new THREE.BufferGeometry().setFromPoints(points);

    const material = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity: 0.95
    });

    scene.add(new THREE.Line(geometry, material));
  }

  // Car factory
  function createCar(color, x, z, occupied = false) {
    const car = new THREE.Group();

    const bodyMaterial = new THREE.MeshPhysicalMaterial({
      color,
      metalness: 0.55,
      roughness: 0.28,
      clearcoat: 1,
      clearcoatRoughness: 0.15
    });

    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x183b55,
      metalness: 0.25,
      roughness: 0.12,
      transparent: true,
      opacity: 0.9
    });

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.65, 0.55, 3.35),
      bodyMaterial
    );

    body.position.y = 0.65;
    body.castShadow = true;
    car.add(body);

    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.35, 0.55, 1.75),
      glassMaterial
    );

    cabin.position.set(0, 1.16, -0.1);
    cabin.castShadow = true;
    car.add(cabin);

    // Roof
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(1.28, 0.08, 1.65),
      bodyMaterial
    );

    roof.position.set(0, 1.45, -0.1);
    car.add(roof);

    // Wheels
    const wheelMaterial = new THREE.MeshStandardMaterial({
      color: 0x10151d,
      roughness: 0.8
    });

    const rimMaterial = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.8,
      roughness: 0.3
    });

    [-1.05, 1.05].forEach(zPos => {
      [-0.84, 0.84].forEach(xPos => {
        const wheel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.32, 0.32, 0.2, 24),
          wheelMaterial
        );

        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(xPos, 0.38, zPos);
        wheel.castShadow = true;
        car.add(wheel);

        const rim = new THREE.Mesh(
          new THREE.CylinderGeometry(0.16, 0.16, 0.21, 16),
          rimMaterial
        );

        rim.rotation.z = Math.PI / 2;
        rim.position.copy(wheel.position);
        car.add(rim);
      });
    });

    // Headlights
    const headlightMaterial = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe
    });

    [-0.52, 0.52].forEach(offset => {
      const light = new THREE.Mesh(
        new THREE.BoxGeometry(0.35, 0.12, 0.06)
        headlightMaterial
      );

      light.position.set(offset, 0.72, 1.7);
      car.add(light);
    });

    car.scale.set(1.25, 1.2, 1.25);
    car.position.set(x, 0, z);
    car.rotation.y = Math.PI;

    scene.add(car);
    return car;
  }

  // Four demonstration parking bays
  const positions = [-6, -2, 2, 6];

  positions.forEach((x, index) => {
    const color = index === 0
      ? 0x10b981
      : index === 1
      ? 0xcbd5e1
      : index === 2
      ? 0x8b5cf6
      : 0x475569;

    const lineColor = index === 3 ? 0xef4444 : 0x10b981;

    addLine(x - 1.05, -3.5, x - 1.05, 2, lineColor);
    addLine(x + 1.05, -3.5, x + 1.05, 2, lineColor);
    addLine(x - 1.05, -3.5, x + 1.05, -3.5, lineColor);

    createCar(color, x, -0.7);
  });

  // Road centre markings
  for (let x = -7; x < 7; x += 2.2) {
    const dash = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.025, 0.08),
      new THREE.MeshBasicMaterial({ color: 0xe2e8f0 })
    );

    dash.position.set(x, 0.07, 3.7);
    scene.add(dash);
  }

  // Floor grid
  const grid = new THREE.GridHelper(17, 24, 0x16866b, 0x174438);
  grid.position.y = 0.01;
  scene.add(grid);

  // Drag to rotate the 3D camera
  let dragging = false;
  let previousX = 0;
  let previousY = 0;
  let rotationY = 0;
  let rotationX = 0;

  renderer.domElement.addEventListener("pointerdown", event => {
    dragging = true;
    previousX = event.clientX;
    previousY = event.clientY;
    renderer.domElement.setPointerCapture(event.pointerId);
  });

  renderer.domElement.addEventListener("pointermove", event => {
    if (!dragging) return;

    rotationY += (event.clientX - previousX) * 0.006;
    rotationX += (event.clientY - previousY) * 0.003;

    rotationX = Math.max(-0.25, Math.min(0.35, rotationX));

    previousX = event.clientX;
    previousY = event.clientY;
  });

  renderer.domElement.addEventListener("pointerup", () => {
    dragging = false;
  });

  renderer.domElement.addEventListener("pointercancel", () => {
    dragging = false;
  });

  // Responsive resize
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

  // Animation
  function animate() {
    requestAnimationFrame(animate);

    camera.position.x = 10 + Math.sin(rotationY) * 3;
    camera.position.y = 11 + rotationX * 8;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }

  animate();

  console.log("ParkGrid 3D parking environment initialized.");
});
