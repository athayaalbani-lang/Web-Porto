import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { addPackFinish, setPackFinishTime } from './hall-pack-finish.js';

function disposeMeshes(root) {
  const resources = new Set();
  root.traverse(({ geometry, material }) => {
    if (geometry) resources.add(geometry);
    if (!material) return;
    for (const value of [material, material.map, material.normalMap, material.roughnessMap, material.metalnessMap]) {
      if (value) resources.add(value);
    }
  });
  resources.forEach((resource) => resource.dispose());
}

function createPackTunnel(packs, cameraDistance) {
  const scene = new THREE.Scene();
  const panelMaterials = new Set();
  const tunnelDepth = 1700;
  const walls = [
    { x: -1, y: 0, tilt: 0, yaw: -.76, roll: -.29 },
    { x: 1, y: 0, tilt: 0, yaw: .76, roll: .29 },
    { x: 0, y: 1, tilt: -.91, yaw: 0, roll: -.16 },
    { x: 0, y: -1, tilt: .91, yaw: 0, roll: .16 },
  ];
  const decorations = walls.flatMap((wall, wallIndex) => [0, 1, 2].map((lane) => {
    const effect = (wallIndex + lane * 2) % packs.length;
    const model = packs[effect].model.clone(true);
    const materials = new Map();
    model.traverse((object) => {
      if (!object.isMesh) return;
      const original = object.material;
      if (!materials.has(original)) {
        const material = new THREE.MeshBasicMaterial({
          map: original.map,
          color: original.map ? 0xb2c5bd : original.color,
          transparent: true,
          depthWrite: false,
        });
        if (material.map) addPackFinish(material, effect, .55);
        materials.set(original, material);
        panelMaterials.add(material);
      }
      object.material = materials.get(original);
    });
    scene.add(model);
    return { wall, wallIndex, lane, model, materials: [...materials.values()] };
  }));

  const lines = [];
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const back = cameraDistance - tunnelDepth;
  for (let i = 0; i < corners.length; i += 1) {
    const [x, y] = corners[i];
    lines.push(x, y, cameraDistance - 440, x, y, back);
    const [nextX, nextY] = corners[(i + 1) % corners.length];
    for (const distance of [700, 1030, 1410, tunnelDepth]) {
      const z = cameraDistance - distance;
      lines.push(x, y, z, nextX, nextY, z);
    }
  }
  const guideGeometry = new THREE.BufferGeometry();
  guideGeometry.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
  const guideMaterial = new THREE.LineBasicMaterial({ color: 0x71998f, transparent: true, opacity: .22, depthWrite: false });
  const guides = new THREE.LineSegments(guideGeometry, guideMaterial);
  guides.renderOrder = -10;
  scene.add(guides);

  function update(width, height, time, fade) {
    const wallX = width * .47;
    const wallY = height * .46;
    guides.scale.set(wallX, wallY, 1);
    guideMaterial.opacity = .24 * fade;
    const packScale = Math.min(width * .23, height * .45) / 2.04;
    for (const { model, materials, wall, wallIndex, lane } of decorations) {
      const flow = time / (wallIndex % 2 === 0 ? 10400 : -11700);
      const cycle = THREE.MathUtils.euclideanModulo(lane / 3 + wallIndex * .105 + flow, 1);
      const distance = 590 + cycle * 1200;
      const sway = Math.sin(time * .0016 + lane * 2 + wallIndex);
      const x = wall.x * wallX + (wall.x === 0 ? sway * wallX * .47 : 0);
      const y = wall.y * wallY + (wall.y === 0 ? sway * wallY * .39 : 0);
      model.position.set(x, y, cameraDistance - distance);
      model.scale.setScalar(packScale);
      model.rotation.set(wall.tilt + sway * .13, wall.yaw + sway * .24, wall.roll + sway * .15);
      const edge = THREE.MathUtils.smoothstep(cycle, 0, .16) * (1 - THREE.MathUtils.smoothstep(cycle, .72, 1));
      for (const material of materials) material.opacity = edge * fade * .54;
    }
  }

  function cleanup() {
    for (const material of panelMaterials) material.dispose();
    guideGeometry.dispose();
    guideMaterial.dispose();
  }

  return { scene, update, cleanup };
}

export async function createPackScene(stage, wheel, canvas, urls, signal) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.32;
  renderer.autoClear = false;

  const loader = new GLTFLoader();
  const results = await Promise.allSettled(urls.map((url) => loader.loadAsync(url)));
  if (signal.aborted || results.some((result) => result.status === 'rejected')) {
    for (const result of results) {
      if (result.status === 'fulfilled') disposeMeshes(result.value.scene);
    }
    renderer.dispose();
    return;
  }

  const scene = new THREE.Scene();
  const perspective = 840;
  const camera = new THREE.PerspectiveCamera(45, 1, 3, 2400);
  camera.position.z = perspective;

  const room = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(room, .045);
  scene.environment = environment.texture;
  pmrem.dispose();
  disposeMeshes(room);

  for (const [color, intensity, position] of [
    [0xfff4ea, 1.75, [260, 350, 350]],
    [0x93ffe5, 1.5, [-230, 95, 140]],
    [0xcab1ff, 2.1, [220, 150, -190]],
  ]) {
    const light = new THREE.DirectionalLight(color, intensity);
    light.position.set(...position);
    scene.add(light);
  }

  const slots = [...wheel.querySelectorAll('.hall-pack-slot')];
  const packs = results.map(({ value }, index) => {
    const model = value.scene;
    const materials = new Set();
    model.traverse(({ material }) => { if (material) materials.add(material); });
    const tilts = [...materials].filter((material) => material.map).map((material) => addPackFinish(material, index, 1));
    const anchor = new THREE.Group();
    anchor.matrixAutoUpdate = false;
    anchor.add(model);
    scene.add(anchor);
    return {
      slot: slots[index], anchor, model, materials, tilts,
      body: model.getObjectByName('PackBody'),
      seal: model.getObjectByName('TearSeal'),
    };
  });
  const tunnel = createPackTunnel(packs, perspective);
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const layout = new THREE.Matrix4();
  const scale = new THREE.Matrix4();
  let width = 0;
  let height = 0;
  let frame = 0;
  let updateUntil = 0;
  let tearingAt = null;
  let visible = false;
  let tunnelTime = 0;
  let lastFrame = null;
  let tunnelFade = 1;
  let disposed = false;

  function render(now) {
    frame = 0;
    const phase = stage.dataset.phase;
    if (phase === 'revealed' || !width || !height || disposed) return;
    if (phase === 'tearing') tearingAt ??= now;
    else tearingAt = null;
    const animateTunnel = visible && !motionPreference.matches;
    if (animateTunnel && lastFrame !== null) tunnelTime += Math.min(now - lastFrame, 48);
    lastFrame = now;
    setPackFinishTime(tunnelTime / 1000);
    const targetFade = phase === 'browse' ? 1 : .23;
    tunnelFade = motionPreference.matches ? targetFade : THREE.MathUtils.lerp(tunnelFade, targetFade, .15);

    for (const { slot, anchor, body, seal, model, materials, tilts } of packs) {
      const style = getComputedStyle(slot);
      const opacity = Number(style.opacity);
      anchor.visible = opacity > .012;
      if (!anchor.visible) continue;

      const m = new DOMMatrixReadOnly(style.transform === 'none' ? undefined : style.transform);
      for (const tilt of tilts) tilt.value = m.m13;
      const x = slot.offsetLeft + slot.offsetWidth / 2 - width / 2;
      const y = height / 2 - slot.offsetTop - slot.offsetHeight / 2;
      const size = slot.offsetHeight / 2.04;
      // Convert the DOM's downwards Y axis into the camera's upwards Y axis.
      layout.set(
        m.m11, -m.m21, m.m31, x + m.m41,
        -m.m12, m.m22, -m.m32, y - m.m42,
        m.m13, -m.m23, m.m33, m.m43,
        0, 0, 0, 1,
      );
      anchor.matrix.copy(layout).multiply(scale.makeScale(size, size, size));
      anchor.matrixWorldNeedsUpdate = true;
      const isSelected = slot.dataset.selected === 'true';
      const pull = isSelected ? Number(style.getPropertyValue('--tear')) || 0 : 0;
      const signedPull = isSelected ? Number(style.getPropertyValue('--tear-side')) || 1 : 1;
      const rip = isSelected && tearingAt !== null ? Math.min(1, (now - tearingAt) / 520) : 0;
      const lift = rip * (2 - rip);

      model.rotation.set(isSelected ? -.075 : .095, isSelected ? -.10 : 0, 0);
      seal.position.set(signedPull * (pull * .27 + lift * 1.46), pull * .06 + lift * .55, pull * .06 + lift * .34);
      seal.rotation.set(pull * -.16, signedPull * lift * .57, signedPull * (-pull * .11 - lift * .8));
      body.position.y = -(rip ** 2) * .94;
      body.rotation.x = rip * .46;
      for (const material of materials) {
        material.opacity = opacity * (1 - Math.max(0, rip - .5) * 2);
        material.transparent = material.opacity < .999;
        material.depthWrite = !material.transparent;
      }
    }

    renderer.clear();
    tunnel.update(width, height, tunnelTime, tunnelFade);
    renderer.render(tunnel.scene, camera);
    renderer.clearDepth();
    renderer.render(scene, camera);
    if (visible && (animateTunnel || now < updateUntil)) frame = requestAnimationFrame(render);
  }

  function invalidate() {
    if (disposed) return;
    updateUntil = performance.now() + 760;
    if (!frame) frame = requestAnimationFrame(render);
  }

  function resize() {
    width = wheel.clientWidth;
    height = wheel.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(height / (perspective * 2)));
    camera.updateProjectionMatrix();
    invalidate();
  }
  const sizeObserver = new ResizeObserver(resize);
  sizeObserver.observe(wheel);
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    lastFrame = null;
    if (visible) invalidate();
    else {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  });
  visibilityObserver.observe(wheel);
  motionPreference.addEventListener('change', invalidate);
  const stateObserver = new MutationObserver(invalidate);
  stateObserver.observe(stage, { attributes: true, attributeFilter: ['data-phase'] });
  stateObserver.observe(wheel, { attributes: true, subtree: true, attributeFilter: ['style', 'data-selected', 'data-dragging'] });
  for (const event of ['pointerover', 'pointerout', 'focusin', 'focusout']) wheel.addEventListener(event, invalidate);

  function cleanup() {
    if (disposed) return;
    disposed = true;
    delete stage.dataset.modelsReady;
    cancelAnimationFrame(frame);
    sizeObserver.disconnect();
    visibilityObserver.disconnect();
    stateObserver.disconnect();
    motionPreference.removeEventListener('change', invalidate);
    for (const event of ['pointerover', 'pointerout', 'focusin', 'focusout']) wheel.removeEventListener(event, invalidate);
    canvas.removeEventListener('webglcontextlost', cleanup);
    tunnel.cleanup();
    disposeMeshes(scene);
    environment.dispose();
    renderer.dispose();
  }

  canvas.addEventListener('webglcontextlost', cleanup);
  resize();
  // Only replace the fallback after a successful draw.
  cancelAnimationFrame(frame);
  render(performance.now());
  stage.dataset.modelsReady = 'true';
  return cleanup;
}
