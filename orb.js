(() => {
  const canvas = document.getElementById('baymaxCanvas');
  if (!canvas || !window.THREE) return;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 100);
  camera.position.set(0, .05, 10.5);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  if ('outputColorSpace' in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;

  scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d4d2, 2.2));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(-4, 6, 8); scene.add(key);
  const fill = new THREE.DirectionalLight(0xe8f1ff, .75);
  fill.position.set(5, 1, 5); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffffff, 1.15);
  rim.position.set(0, 3, -5); scene.add(rim);

  const baymax = new THREE.Group();
  scene.add(baymax);
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xfafafa, roughness: .42, metalness: 0,
    clearcoat: .22, clearcoatRoughness: .5
  });
  const seamMat = new THREE.MeshStandardMaterial({ color: 0xe7e7e7, roughness: .8 });
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x080a0b, roughness: .55 });
  const badgeMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f4, roughness: .8 });
  function puff(parent, x, y, z, sx, sy, sz, mat = bodyMat) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 56, 40), mat);
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    parent.add(mesh);
    return mesh;
  }

  // Broad inflated torso with a softly rounded lower belly.
  puff(baymax, 0, -.12, 0, 1.12, 1.42, .73);
  puff(baymax, 0, -.63, .035, .99, .87, .68);
  // Neck transition and iconic oval head.
  puff(baymax, 0, 1.17, 0, .43, .32, .39);
  puff(baymax, 0, 1.63, .015, .84, .61, .65);

  // Long rounded arms, gently angled away from the body.
  const leftArm = puff(baymax, -1.12, .02, -.005, .37, .98, .39);
  leftArm.rotation.z = -.19;
  const rightArm = puff(baymax, 1.12, .02, -.005, .37, .98, .39);
  rightArm.rotation.z = .19;
  // Soft palms and simple curled fingers.
  puff(baymax, -1.22, -.91, .04, .29, .29, .31);
  puff(baymax, 1.22, -.91, .04, .29, .29, .31);
  [-1, 1].forEach(side => {
    puff(baymax, side * 1.34, -1.08, .20, .105, .22, .12);
    puff(baymax, side * 1.12, -1.11, .23, .11, .18, .12);
    puff(baymax, side * 1.43, -.99, .12, .09, .16, .11);
  });

  // Short, sturdy legs and rounded feet.
  puff(baymax, -.48, -1.45, -.005, .43, .66, .47);
  puff(baymax, .48, -1.45, -.005, .43, .66, .47);
  puff(baymax, -.49, -1.99, .12, .43, .22, .5);
  puff(baymax, .49, -1.99, .12, .43, .22, .5);

  // Two small black eyes joined by the thin horizontal sensor line.
  puff(baymax, -.29, 1.69, .626, .061, .061, .035, blackMat);
  puff(baymax, .29, 1.69, .626, .061, .061, .035, blackMat);
  const sensor = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .58, 16), blackMat);
  sensor.rotation.z = Math.PI / 2;
  sensor.position.set(0, 1.69, .64);
  baymax.add(sensor);

  // Very subtle circular chest emblem.
  const emblem = new THREE.Mesh(new THREE.CircleGeometry(.17, 48), badgeMat);
  emblem.position.set(.47, .72, .694);
  baymax.add(emblem);
  const emblemRing = new THREE.Mesh(new THREE.TorusGeometry(.17, .009, 8, 48), seamMat);
  emblemRing.position.set(.47, .72, .699);
  baymax.add(emblemRing);
  const emblemLine = new THREE.Mesh(new THREE.BoxGeometry(.20, .012, .008), seamMat);
  emblemLine.position.set(.47, .72, .708);
  baymax.add(emblemLine);

  const floorShadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.35, 64),
    new THREE.MeshBasicMaterial({ color: 0xb9b9b9, transparent: true, opacity: .16 })
  );
  floorShadow.rotation.x = -Math.PI / 2;
  floorShadow.scale.set(1.18, .38, 1);
  floorShadow.position.set(0, -2.22, 0);
  scene.add(floorShadow);

  function resize() {
    const w = canvas.clientWidth || 500, h = canvas.clientHeight || 700;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize', resize);
  resize();

  let pointerX = 0, pointerY = 0, state = 'idle';
  window.addEventListener('pointermove', e => {
    pointerX = (e.clientX / window.innerWidth - .5) * .10;
    pointerY = (e.clientY / window.innerHeight - .5) * .045;
  }, { passive: true });
  window.addEventListener('baymax-state', e => { state = e.detail || 'idle'; });
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    baymax.rotation.y += (pointerX + Math.sin(t * .28) * .012 - baymax.rotation.y) * .025;
    baymax.rotation.x += (pointerY - baymax.rotation.x) * .025;
    const breath = 1 + Math.sin(t * 1.05) * .006;
    baymax.scale.set(1, breath, 1);
    baymax.position.y = Math.sin(t * .65) * .018;
    if (state === 'listening') baymax.position.y += Math.sin(t * 4.5) * .018;
    if (state === 'thinking') baymax.rotation.y += Math.sin(t * 1.8) * .002;
    if (state === 'speaking') baymax.position.y += Math.sin(t * 7) * .009;
    renderer.render(scene, camera);
  }
  animate();
})();