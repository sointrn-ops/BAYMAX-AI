(() => {
  'use strict';

  const canvas = document.getElementById('webgl-canvas');
  const container = document.getElementById('canvas-container');
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 2.45, 10.8);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  scene.add(new THREE.HemisphereLight(0xffeaf0, 0x142016, 1.35));

  const key = new THREE.DirectionalLight(0xffe5ed, 2.25);
  key.position.set(-3.5, 6, 5);
  scene.add(key);

  const fill = new THREE.DirectionalLight(0xffffff, 1.0);
  fill.position.set(4, 2.5, 3);
  scene.add(fill);

  const rim = new THREE.DirectionalLight(0xff6ca8, 1.4);
  rim.position.set(0.5, 4, -4);
  scene.add(rim);

  const bouquet = new THREE.Group();
  scene.add(bouquet);

  const plants = [];
  let ready = false;
  let frame = 0;
  let baseCameraZ = 10.8;
  let bouquetHeight = 5.4;

  function resize() {
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const narrow = width < 600;
    camera.fov = narrow ? 39 : 34;
    camera.position.z = baseCameraZ * (narrow ? 1.08 : 1);
    camera.updateProjectionMatrix();
  }

  function makePlant(source, x, scale, tilt, turn, phase) {
    const pivot = new THREE.Group();
    const model = source.clone(true);
    model.traverse(object => {
      if (!object.isMesh) return;
      object.castShadow = true;
      object.receiveShadow = true;
      if (object.material) {
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach(material => {
          material.side = THREE.DoubleSide;
          material.needsUpdate = true;
        });
      }
    });

    model.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(model);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    const height = Math.max(size.y, size.x, size.z, 0.001);
    const normalizedScale = (bouquetHeight / height) * scale;
    model.scale.setScalar(normalizedScale);
    model.position.set(-center.x * normalizedScale, -bounds.min.y * normalizedScale, -center.z * normalizedScale);

    pivot.add(model);
    pivot.position.set(x, -0.10, 0);
    pivot.rotation.z = tilt;
    pivot.rotation.y = turn;
    pivot.userData.phase = phase;
    pivot.userData.tilt = tilt;
    bouquet.add(pivot);
    plants.push(pivot);
  }

  function frameBouquet() {
    bouquet.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(bouquet);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    bouquet.position.x -= center.x;
    bouquet.position.y -= center.y * 0.94;

    const vertical = Math.max(size.y, 4.5);
    const horizontal = Math.max(size.x, 2.6);
    const aspect = camera.aspect;
    const verticalDistance = (vertical * 0.5) / Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
    const horizontalDistance = (horizontal * 0.5) / (Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * aspect);
    baseCameraZ = Math.max(verticalDistance, horizontalDistance) * 1.22;
    camera.position.set(0, 0.10, baseCameraZ);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    resize();
  }

  function showFallback(message) {
    const notice = document.createElement('div');
    notice.style.cssText = 'position:fixed;inset:auto 18px 22px;z-index:4;text-align:center;color:#d9c6cc;font:12px Vazirmatn,sans-serif;direction:rtl;background:rgba(0,0,0,.78);padding:12px 16px;border:1px solid #55313e';
    notice.textContent = message;
    document.body.appendChild(notice);
  }

  const loader = new THREE.GLTFLoader();
  loader.load(
    'models/lily.glb',
    gltf => {
      const source = gltf.scene;
      source.updateMatrixWorld(true);

      // Three individual botanical stems, gathered close at their cut ends.
      makePlant(source, -0.10, 0.94, 0.105, -0.42, 0.2);
      makePlant(source, 0.02, 1.06, -0.015, 0.22, 1.8);
      makePlant(source, 0.12, 0.88, -0.12, 0.78, 3.4);

      frameBouquet();
      ready = true;
      canvas.style.opacity = '1';
    },
    undefined,
    error => {
      console.error('Lily model could not be loaded:', error);
      showFallback('بارگذاری مدل گل ناموفق بود. اتصال اینترنت یا فایل مدل را بررسی کن.');
    }
  );

  function animate() {
    frame = requestAnimationFrame(animate);
    if (ready) {
      const t = performance.now() * 0.00042;
      plants.forEach((plant, index) => {
        const phase = plant.userData.phase;
        plant.rotation.z = plant.userData.tilt + Math.sin(t + phase) * 0.012;
        plant.rotation.x = Math.sin(t * 0.8 + phase) * 0.009;
      });
      bouquet.rotation.y = Math.sin(t * 0.42) * 0.035;
    }
    renderer.render(scene, camera);
  }

  window.addEventListener('resize', resize, { passive: true });
  resize();
  animate();
})();