import * as THREE from "three";
import { media } from "./media.js";
import "./id-card.css";

const asset = (file) => media(`id-card/${file}`);
const IA = asset("front-photo.png");
const IB = asset("back-photo.png");
const IL = asset("campus-mark.png");
const WA = 195;
const WB = 276;
const NAME = "ATHAYA RA'UF AL-ALBANI";
const theme = getComputedStyle(document.documentElement);
const palette = {
  ink: theme.getPropertyValue("--night").trim(),
  shade: theme.getPropertyValue("--surface").trim(),
  panel: theme.getPropertyValue("--surface-raised").trim(),
  paper: theme.getPropertyValue("--night-text").trim(),
  accent: theme.getPropertyValue("--accent").trim(),
  edge: "#888888",
};
const portraitTone = "grayscale(1) contrast(1.06)";
const load = (s) =>
  new Promise((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = reject;
    i.src = s;
  });
function rr(x, X, Y, W, H, R) {
  x.beginPath();
  x.moveTo(X + R, Y);
  x.arcTo(X + W, Y, X + W, Y + H, R);
  x.arcTo(X + W, Y + H, X, Y + H, R);
  x.arcTo(X, Y + H, X, Y, R);
  x.arcTo(X, Y, X + W, Y, R);
  x.closePath();
}
function face(o, P, L) {
  const c = document.createElement("canvas");
  c.width = 720;
  c.height = 1200;
  const x = c.getContext("2d");
  x.scale(2, 2);
  const CR = palette.paper,
    GO = palette.accent,
    ls = (v) => {
      if ("letterSpacing" in x) x.letterSpacing = v;
    };
  x.save();
  rr(x, 0, 0, 360, 600, 20);
  x.clip();
  let g = x.createLinearGradient(0, 0, 0, 600);
  g.addColorStop(0, palette.ink);
  g.addColorStop(0.48, palette.panel);
  g.addColorStop(1, palette.shade);
  x.fillStyle = g;
  x.fillRect(0, 0, 360, 600);
  x.fillStyle = "rgba(255,255,255,.07)";
  x.fillRect(179, 0, 2, 600);
  for (let y = 144; y < 600; y += 144) x.fillRect(0, y, 360, 2);
  x.strokeStyle = "rgba(255,255,255,.07)";
  x.lineWidth = 2;
  x.strokeRect(14, 300, 332, 130);
  x.fillStyle = CR;
  rr(x, 141, 12, 78, 20, 10);
  x.fill();
  x.save();
  x.filter = "grayscale(1)";
  x.drawImage(L, 16, 46, 34, 34);
  x.restore();
  x.fillStyle = CR;
  x.textBaseline = "alphabetic";
  x.font = "700 16px 'Barlow Condensed',sans-serif";
  ls("1px");
  x.fillText("UNIVERSITAS BRAWIJAYA", 59, 60);
  x.globalAlpha = 0.75;
  x.font = "500 12px 'Barlow Condensed',sans-serif";
  x.fillText("Malang, Jawa Timur", 59, 76);
  x.globalAlpha = 1;
  x.font = "700 13px 'Barlow Condensed',sans-serif";
  ls("0px");
  const sw = x.measureText(o.side).width + 16;
  x.strokeStyle = CR;
  x.lineWidth = 1;
  x.strokeRect(344 - sw, 53, sw, 20);
  x.fillText(o.side, 352 - sw, 68);
  [
    [30, 130, 92, 198, 0],
    [124, 104, 112, 226, 0],
    [238, 140, 92, 198, 1],
  ].forEach(([X, Y, W, H, m]) => {
    x.save();
    x.fillStyle = palette.panel;
    x.fillRect(X, Y, W, H);
    x.beginPath();
    x.rect(X, Y, W, H);
    x.clip();
    const iw = W * 1.9,
      ih = (iw * P.height) / P.width;
    x.globalAlpha = 0.42;
    x.filter = portraitTone;
    if (m) {
      x.translate(X + W, 0);
      x.scale(-1, 1);
      x.drawImage(P, (W - iw) / 2, Y, iw, ih);
    } else x.drawImage(P, X + (W - iw) / 2, Y, iw, ih);
    x.restore();
    x.save();
    x.beginPath();
    x.rect(X, Y, W, H);
    x.clip();
    g = x.createLinearGradient(0, Y, 0, Y + H);
    g.addColorStop(0, "#32323288");
    g.addColorStop(1, "#101010cc");
    x.fillStyle = g;
    x.fillRect(X, Y, W, H);
    x.restore();
    x.strokeStyle = "#a3a3a3cc";
    x.lineWidth = 2;
    x.strokeRect(X + 1, Y + 1, W - 2, H - 2);
  });
  const t = document.createElement("canvas");
  t.width = o.w * 2;
  t.height = 680;
  const tx = t.getContext("2d");
  tx.filter = portraitTone;
  tx.drawImage(P, 0, 0, t.width, t.height);
  tx.filter = "none";
  tx.globalCompositeOperation = "destination-in";
  g = tx.createLinearGradient(0, 0, 0, 680);
  g.addColorStop(0.8, "#000");
  g.addColorStop(1, "rgba(0,0,0,0)");
  tx.fillStyle = g;
  tx.fillRect(0, 0, t.width, 680);
  x.save();
  x.shadowColor = "rgba(0,0,0,.5)";
  x.shadowBlur = 28;
  x.shadowOffsetY = 20;
  x.drawImage(t, 180 - o.w / 2, 150, o.w, 340);
  x.restore();
  o.chips.forEach(([s, l, r, top, d]) => {
    x.font = "700 15px 'Courier New',monospace";
    ls("0px");
    const w = x.measureText(s).width + 20,
      h = 27,
      X = l != null ? l : 360 - r - w;
    x.save();
    x.translate(X + w / 2, top + h / 2);
    x.rotate((d * Math.PI) / 180);
    x.shadowColor = "rgba(0,0,0,.4)";
    x.shadowBlur = 12;
    x.shadowOffsetY = 6;
    rr(x, -w / 2, -h / 2, w, h, 5);
    x.fillStyle = "#101010eb";
    x.fill();
    x.shadowColor = "transparent";
    x.strokeStyle = CR;
    x.lineWidth = 1;
    x.stroke();
    x.fillStyle = GO;
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText(s, 0, 1);
    x.restore();
  });
  if (o.icons) {
    x.save();
    x.translate(45, 344);
    x.rotate((-10 * Math.PI) / 180);
    x.translate(-23, -26);
    x.strokeStyle = CR;
    x.lineWidth = 4;
    x.stroke(new Path2D("M12 24v-8a11 11 0 0 1 22 0v8"));
    x.fillStyle = GO;
    rr(x, 5, 23, 36, 26, 5);
    x.fill();
    x.fillStyle = palette.ink;
    x.beginPath();
    x.arc(23, 34, 4, 0, 7);
    x.fill();
    x.fillRect(21, 35, 4, 9);
    x.restore();
    x.save();
    x.translate(314, 357);
    x.rotate((9 * Math.PI) / 180);
    x.translate(-24, -27);
    const sp = new Path2D("M24 3 5 10v15c0 13 8 21 19 26 11-5 19-13 19-26V10z");
    x.fillStyle = palette.shade;
    x.fill(sp);
    x.strokeStyle = GO;
    x.lineWidth = 3;
    x.stroke(sp);
    x.strokeStyle = CR;
    x.lineWidth = 4;
    x.stroke(new Path2D("m15 27 7 7 12-14"));
    x.restore();
  }
  x.font = "700 20px 'Barlow Condensed',sans-serif";
  ls("1.2px");
  x.textAlign = "left";
  x.textBaseline = "alphabetic";
  const nw = x.measureText(NAME).width + 28;
  x.fillStyle = palette.ink;
  x.fillRect(16, 452, nw, 34);
  x.fillStyle = GO;
  x.fillRect(16, 452, 4, 34);
  x.fillStyle = palette.paper;
  x.fillText(NAME, 32, 476);
  x.font = "400 " + o.fs + "px Anton,Impact,sans-serif";
  ls("0.5px");
  x.lineJoin = "round";
  x.lineWidth = 3.2;
  x.strokeStyle = CR;
  x.fillStyle = palette.ink;
  o.title.forEach((s, i) => {
    const y = 592 - o.bottom - (o.title.length - 1 - i) * 0.92 * o.fs;
    x.strokeText(s, 14, y);
    x.fillText(s, 14, y);
  });
  x.restore();
  return c;
}
(async () => {
  await Promise.all([
    document.fonts.load("400 50px Anton"),
    document.fonts.load("700 16px 'Barlow Condensed'"),
    document.fonts.load("500 12px 'Barlow Condensed'"),
  ]).catch(() => {});
  const [ia, ib, il] = await Promise.all([load(IA), load(IB), load(IL)]);
  const cf = face(
    {
      side: "Depan",
      w: WA,
      fs: 50,
      bottom: 18,
      title: ["SOFTWARE", "DEVELOPER"],
      chips: [
        ["</>", 20, 0, 340, -12],
        ["{ }", 62, 0, 396, 8],
        ["git", null, 60, 398, -7],
        ["01", null, 22, 336, 10],
      ],
    },
    ia,
    il,
  );
  const cb = face(
    {
      side: "Belakang",
      w: WB,
      fs: 50,
      bottom: 34,
      title: ["CYBERSECURITY"],
      icons: 1,
      chips: [
        ["sudo", 64, 0, 398, 7],
        ["0xFF", null, 62, 402, -9],
      ],
    },
    ib,
    il,
  );
  let R;
  try {
    R = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch {}
  if (R) {
    R.setClearColor(0x000000, 0);
    R.setPixelRatio(Math.min(devicePixelRatio, 2));
    R.outputEncoding = THREE.sRGBEncoding;
  }
  const fallback = R ? null : makeCardFallback(cf, cb);
  const surface = R?.domElement ?? fallback.scene;
  surface.classList.add("card-surface");
  surface.tabIndex = 0;
  surface.setAttribute(
    "aria-label",
    "ID card Athaya. Geser untuk menarik dan memutar. Tekan Enter atau Spasi untuk membalik kartu.",
  );
  document.body.appendChild(surface);
  const S = new THREE.Scene(),
    C = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const embedded = window.parent !== window;
  const minimumCameraDistance = embedded ? 10.8 : 13;
  const minimumViewWidth = embedded ? 5.2 : 6.2;
  function rs() {
    const w = innerWidth,
      h = innerHeight;
    R?.setSize(w, h);
    C.aspect = w / h;
    C.position.set(
      0,
      0.3,
      Math.max(minimumCameraDistance, minimumViewWidth / (2 * Math.tan(Math.PI / 12) * C.aspect)),
    );
    C.lookAt(0, 0.3, 0);
    C.updateProjectionMatrix();
    C.updateMatrixWorld();
  }
  rs();
  addEventListener("resize", rs);
  const tex = (c) => {
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 8;
    return new THREE.MeshBasicMaterial({
      map: t,
      transparent: true,
      alphaTest: 0.02,
    });
  };
  const CW = 2.52,
    CH = 4.2,
    outer = new THREE.Group(),
    inner = new THREE.Group();
  outer.add(inner);
  S.add(outer);
  S.add(new THREE.AmbientLight(0xffffff, 0.6));
  const dl = new THREE.DirectionalLight(0xffffff, 1.2);
  dl.position.set(3, 4, 6);
  S.add(dl);
  const dl2 = new THREE.DirectionalLight(0xffffff, 0.8);
  dl2.position.set(-4, -2, -5);
  S.add(dl2);
  const sh = new THREE.Shape(),
    rw = CW / 2 + 0.03,
    rh = CH / 2 + 0.03,
    rd = 0.2;
  sh.moveTo(-rw + rd, -rh);
  sh.lineTo(rw - rd, -rh);
  sh.quadraticCurveTo(rw, -rh, rw, -rh + rd);
  sh.lineTo(rw, rh - rd);
  sh.quadraticCurveTo(rw, rh, rw - rd, rh);
  sh.lineTo(-rw + rd, rh);
  sh.quadraticCurveTo(-rw, rh, -rw, rh - rd);
  sh.lineTo(-rw, -rh + rd);
  sh.quadraticCurveTo(-rw, -rh, -rw + rd, -rh);
  const bg = new THREE.ExtrudeGeometry(sh, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 4,
    curveSegments: 14,
  });
  bg.translate(0, 0, -0.05);
  const edgeMaterial = new THREE.MeshStandardMaterial({
    color: palette.edge,
    metalness: 0.5,
    roughness: 0.3,
    emissive: palette.accent,
    emissiveIntensity: 0,
  });
  inner.add(new THREE.Mesh(bg, edgeMaterial));
  const gf = new THREE.PlaneGeometry(CW, CH),
    pf = new THREE.Mesh(gf, tex(cf)),
    pb = new THREE.Mesh(gf, tex(cb));
  pf.position.z = 0.085;
  pb.position.z = -0.085;
  pb.rotation.y = Math.PI;
  inner.add(pf, pb);
  const mm = new THREE.MeshStandardMaterial({
    color: palette.edge,
    metalness: 0.6,
    roughness: 0.28,
  });
  const clip = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3, 0.14), mm);
  clip.position.y = CH / 2 + 0.08;
  inner.add(clip);
  const tr = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 10, 24), mm);
  tr.position.y = CH / 2 + 0.3;
  inner.add(tr);
  const sc = document.createElement("canvas");
  sc.width = 64;
  sc.height = 512;
  const sx = sc.getContext("2d");
  sx.fillStyle = palette.shade;
  sx.fillRect(0, 0, 64, 512);
  sx.fillStyle = palette.paper;
  sx.font = "700 26px 'Barlow Condensed',sans-serif";
  sx.textBaseline = "middle";
  sx.save();
  sx.translate(32, 0);
  sx.rotate(Math.PI / 2);
  sx.fillText(NAME, 10, 0);
  sx.restore();
  const st = new THREE.CanvasTexture(sc);
  st.wrapT = THREE.RepeatWrapping;
  st.repeat.set(1, 2.4);
  st.encoding = THREE.sRGBEncoding;
  const N = 28,
    geo = new THREE.BufferGeometry(),
    pos = new Float32Array((N + 1) * 6),
    uv = new Float32Array((N + 1) * 4),
    idx = [];
  for (let i = 0; i <= N; i++) {
    uv.set([0, i / N, 1, i / N], i * 4);
    if (i < N) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geo.setIndex(idx);
  const strap = new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({ map: st, side: THREE.DoubleSide }),
  );
  strap.frustumCulled = false;
  S.add(strap);
  const V = (x, y) => ({ p: { x, y }, o: { x, y }, inv: 1 }),
    pts = [V(0, 4.4), V(0, 3.85), V(0, 3.3), V(0, 2.75), V(0, 2.2), V(0, 0.1)];
  pts[0].inv = 0;
  pts[5].inv = 0.5;
  const Ln = [0, 0.55, 0.55, 0.55, 0.55, CH / 2];
  const dragReach = Ln.reduce((total, length) => total + length, 0) + .24;
  pts[5].p.x = 1.6;
  pts[5].o.x = 1.6;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  if (reduced.matches) {
    pts[5].p.x = 0;
    pts[5].o.x = 0;
  }
  let yaw = 0,
    w = reduced.matches ? 0 : 0.1,
    drag = null,
    tx = 0,
    ty = 0,
    pullStart = 0,
    pullTarget = 0,
    pull = 0,
    reportedPull = 0,
    off = { x: 0, y: 0 },
    lastX = 0,
    moved = 0,
    t0 = 0;
  const rc = new THREE.Raycaster(),
    m = new THREE.Vector2();
  const world = (e) => {
    m.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    rc.setFromCamera(m, C);
    const r = rc.ray,
      t = -r.origin.z / r.direction.z;
    return {
      x: r.origin.x + r.direction.x * t,
      y: r.origin.y + r.direction.y * t,
    };
  };
  let attachment;
  addEventListener("message", (event) => {
    if (event.origin !== location.origin || event.source !== parent || event.data?.type !== "athaya-card-anchor") return;
    const { x: clientX, y: clientY, travel } = event.data;
    if (![clientX, clientY, travel].every(Number.isFinite)) return;
    attachment = { clientX, clientY, travel };
    const { x } = world(attachment);
    const delta = x - pts[0].p.x;
    for (const point of pts) {
      point.p.x += delta;
      point.o.x += delta;
    }
  });
  function reportPull(amount) {
    if (amount === reportedPull) return;
    reportedPull = amount;
    parent.postMessage({ type: "athaya-card-pull", amount }, location.origin);
  }
  surface.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || drag !== null) return;
    surface.dataset.pointerInput = "";
    m.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    rc.setFromCamera(m, C);
    const hit = fallback
      ? fallback.card.contains(e.target)
      : rc.intersectObjects([pf, pb]).length;
    if (hit) {
      drag = e.pointerId;
      surface.setPointerCapture(e.pointerId);
      surface.focus({ preventScroll: true });
      surface.classList.add("grabbing");
      const q = world(e);
      off = { x: pts[5].p.x - q.x, y: pts[5].p.y - q.y };
      tx = pts[5].p.x;
      ty = pts[5].p.y;
      pullStart = ty;
      lastX = tx;
      moved = 0;
      t0 = performance.now();
    }
  });
  surface.addEventListener("pointermove", (e) => {
    if (drag !== e.pointerId) return;
    const q = world(e);
    const root = pts[0].p;
    const requestedY = q.y + off.y;
    const dx = q.x + off.x - root.x;
    const dy = Math.min(-CH / 2, requestedY - root.y);
    const reach = Math.min(1, dragReach / Math.hypot(dx, dy));
    tx = root.x + dx * reach;
    ty = root.y + dy * reach;
    pullTarget = !reduced.matches && attachment
      ? Math.min(1, Math.max(0, (pullStart - requestedY) / 1.25)) * attachment.travel
      : 0;
    w += (tx - lastX) * 0.15;
    moved += Math.abs(tx - lastX);
    lastX = tx;
  });
  function flip() {
    const target = Math.round(yaw / Math.PI + 1) * Math.PI;
    if (reduced.matches) {
      yaw = target;
      w = 0;
    } else {
      yaw = target - 0.3;
      w = 0.11;
    }
  }
  function up(e) {
    if (drag !== e.pointerId) return;
    if (e.type === "pointerup" && moved < 0.06 && performance.now() - t0 < 350)
      w += 0.11;
    const center = pts[5];
    center.o.x += (center.p.x - center.o.x) * .65;
    center.o.y = center.p.y;
    drag = null;
    pullTarget = 0;
    surface.classList.remove("grabbing");
  }
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
    surface.addEventListener(event, up);
  surface.addEventListener("dblclick", flip);
  surface.addEventListener("blur", () => {
    delete surface.dataset.pointerInput;
  });
  surface.addEventListener("keydown", (event) => {
    delete surface.dataset.pointerInput;
    if (!["Enter", " ", "ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    if (event.key === "Enter" || event.key === " ") flip();
    else w = event.key === "ArrowLeft" ? -0.14 : 0.14;
  });
  ty = pts[5].p.y;
  function step() {
    pull += (pullTarget - pull) * .22;
    if (Math.abs(pull - pullTarget) < .03) pull = pullTarget;
    for (let i = 1; i < 6; i++) {
      const a = pts[i];
      const vx = (a.p.x - a.o.x) * 0.993,
        vy = (a.p.y - a.o.y) * 0.993;
      a.o.x = a.p.x;
      a.o.y = a.p.y;
      a.p.x += vx;
      a.p.y += vy - 0.0075;
    }
    pts[5].inv = drag !== null ? 0 : 0.5;
    if (drag !== null) {
      pts[5].p.x += (tx - pts[5].p.x) * 0.45;
      pts[5].p.y += (ty - pts[5].p.y) * 0.45;
    }
    for (let k = 0; k < 16; k++)
      for (let i = 1; i < 6; i++) {
        const a = pts[i - 1],
          b = pts[i],
          dx = b.p.x - a.p.x,
          dy = b.p.y - a.p.y,
          d = Math.hypot(dx, dy) || 1e-4,
          f = (d - Ln[i]) / d,
          s = a.inv + b.inv;
        a.p.x += (dx * f * a.inv) / s;
        a.p.y += (dy * f * a.inv) / s;
        b.p.x -= (dx * f * b.inv) / s;
        b.p.y -= (dy * f * b.inv) / s;
      }
    w = Math.max(-0.15, Math.min(0.15, w));
    yaw += w;
    w *= 0.955;
    w += -0.01 * Math.sin(2 * yaw) + (pts[5].p.x - pts[5].o.x) * 0.03;
  }
  function draw() {
    const c = pts[5].p,
      top = pts[4].p;
    const inclination = Math.atan2(c.x - top.x, top.y - c.y);
    const cos = Math.abs(Math.cos(inclination));
    const sin = Math.abs(Math.sin(inclination));
    const yawCos = fallback ? 1 : Math.abs(Math.cos(yaw));
    const yawSin = fallback ? 0 : Math.abs(Math.sin(yaw));
    const halfWidth = CW / 2 + .09;
    const halfHeight = CH / 2 + .46;
    const faceWidth = halfWidth * yawCos + .12 * yawSin;
    const nearestDepth = halfWidth * yawSin + .12 * yawCos;
    const halfViewHeight = (C.position.z - nearestDepth) * Math.tan(Math.PI / 12);
    const limitX = Math.max(0, halfViewHeight * C.aspect - faceWidth * cos - halfHeight * sin - .08);
    const limitY = Math.max(0, halfViewHeight - faceWidth * sin - halfHeight * cos - .08);
    const x = THREE.MathUtils.clamp(c.x, -limitX, limitX);
    const y = THREE.MathUtils.clamp(c.y, C.position.y - limitY, C.position.y + limitY);
    outer.position.set(x, y, 0);
    outer.rotation.z = inclination;
    inner.rotation.y = yaw;
    const keyboardFocus = drag === null && surface.matches(":focus-visible") && !surface.hasAttribute("data-pointer-input");
    surface.toggleAttribute("data-keyboard-focus", keyboardFocus);
    edgeMaterial.emissiveIntensity = keyboardFocus ? .85 : 0;
    const renderedPull = Math.round(pull * 10) / 10;
    const pin = attachment
      ? world({ clientX: attachment.clientX, clientY: attachment.clientY + renderedPull })
      : { x: pts[0].p.x, y: 9 };
    reportPull(renderedPull);
    const pinned = pts[0].p;
    const strapPoints = pts.slice(0, 5).map(({ p }, i) => {
      const pinWeight = (1 - i / 4) ** 2;
      const cardWeight = (i / 4) ** 2;
      return new THREE.Vector3(
        p.x + (pin.x - pinned.x) * pinWeight + (x - c.x) * cardWeight,
        p.y + (pin.y - pinned.y) * pinWeight + (y - c.y) * cardWeight,
        -0.02,
      );
    });
    const cur = new THREE.CatmullRomCurve3(strapPoints, false, "centripetal");
    S.updateMatrixWorld(true);
    surface.dataset.side = Math.cos(yaw) < 0 ? "belakang" : "depan";
    if (fallback) {
      fallback.draw(C, outer, yaw, cur, CW, CH);
      return;
    }
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const p = cur.getPoint(t);
      const tangent = cur.getTangent(t);
      const dx = -tangent.y * .17;
      const dy = tangent.x * .17;
      pos.set([p.x - dx, p.y - dy, p.z, p.x + dx, p.y + dy, p.z], i * 6);
    }
    geo.attributes.position.needsUpdate = true;
    R.render(S, C);
  }
  const interval = 1000 / 60;
  let previous = 0,
    accumulated = interval;
  function loop(now) {
    accumulated += previous ? Math.min(now - previous, 50) : 0;
    previous = now;
    while (accumulated >= interval) {
      step();
      accumulated -= interval;
    }
    draw();
    requestAnimationFrame(loop);
  }
  draw();
  parent.postMessage("athaya-id-card-ready", location.origin);
  requestAnimationFrame(loop);
})().catch((error) => {
  console.error("ID card could not load", error);
  parent.postMessage("athaya-id-card-ready", location.origin);
});

function makeCardFallback(front, back) {
  const scene = document.createElement("div");
  const card = document.createElement("div");
  const ribbon = document.createElement("div");
  scene.className = "card-fallback";
  card.className = "fallback-card";
  ribbon.className = "fallback-strap";
  front.className = "fallback-front";
  back.className = "fallback-back";
  card.append(front, back);
  scene.append(ribbon, card);
  function screen(point, camera) {
    const p = point.clone().project(camera);
    return {
      x: ((p.x + 1) * innerWidth) / 2,
      y: ((1 - p.y) * innerHeight) / 2,
    };
  }
  function draw(camera, outer, yaw, curve, width, height) {
    const center = screen(outer.position, camera);
    const edge = screen(
      outer.position.clone().add(new THREE.Vector3(width / 2, height / 2, 0)),
      camera,
    );
    const clip = screen(curve.getPoint(1), camera);
    const anchor = screen(curve.getPoint(0), camera);
    card.style.width = `${Math.abs(edge.x - center.x) * 2}px`;
    card.style.height = `${Math.abs(edge.y - center.y) * 2}px`;
    card.style.transform = `translate(${center.x}px,${center.y}px) translate(-50%,-50%) rotate(${-outer.rotation.z}rad) rotateY(${yaw}rad)`;
    ribbon.style.height = `${Math.hypot(clip.x - anchor.x, clip.y - anchor.y)}px`;
    ribbon.style.transform = `translate(${anchor.x}px,${anchor.y}px) rotate(${-Math.atan2(clip.x - anchor.x, clip.y - anchor.y)}rad)`;
  }
  return { scene, card, draw };
}
