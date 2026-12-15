import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { sfx } from './audio.js';

// ============================================================================
// DOM ELEMENTS
// ============================================================================
const canvas = document.getElementById('game-canvas');
const phoneShell = document.getElementById('phone-shell');
const rankPillBtn = document.getElementById('rank-pill-btn');
const rankLabelEl = document.getElementById('rank-label');
const xpBarFillEl = document.getElementById('xp-bar-fill');
const fleetValEl = document.getElementById('fleet-val');
const bountyValEl = document.getElementById('bounty-val');
const windNeedleEl = document.getElementById('wind-needle');
const windStatusEl = document.getElementById('wind-status');
const goldBadgeEl = document.getElementById('gold-badge');
const harborPromptEl = document.getElementById('harbor-prompt');
const dockBarEl = document.getElementById('dock-bar');
const drydockBtn = document.getElementById('drydock-btn');
const castoffBtn = document.getElementById('castoff-btn');
const muteBtn = document.getElementById('mute-btn');
const shopOverlayEl = document.getElementById('shop-overlay');
const shopGoldEl = document.getElementById('shop-gold');
const upgHullBtn = document.getElementById('upg-hull');
const upgHullSub = document.getElementById('upg-hull-sub');
const upgHullCost = document.getElementById('upg-hull-cost');
const upgCannonsBtn = document.getElementById('upg-cannons');
const upgCannonsSub = document.getElementById('upg-cannons-sub');
const upgCannonsCost = document.getElementById('upg-cannons-cost');
const upgSpeedBtn = document.getElementById('upg-speed');
const upgSpeedSub = document.getElementById('upg-speed-sub');
const upgSpeedCost = document.getElementById('upg-speed-cost');
const btnStartEscort = document.getElementById('btn-start-escort');
const shopCloseBtn = document.getElementById('shop-close-btn');
const playerHpFillEl = document.getElementById('player-hp-fill');
const toastEl = document.getElementById('toast-banner');
const radarCanvas = document.getElementById('radar-canvas');
const radarCtx = radarCanvas.getContext('2d');
const regionLabelEl = document.getElementById('region-label');

const wheelZone = document.getElementById('wheel-zone');
const wheelSvg = document.getElementById('wheel-svg');
const wheelKnob = document.getElementById('wheel-knob');

const btnStanceLine = document.getElementById('stance-line');
const btnStanceProtect = document.getElementById('stance-protect');

const btnFullSail = document.getElementById('skill-fullsail');
const btnRepair = document.getElementById('skill-repair');
const btnGrapeShot = document.getElementById('skill-grapeshot');
const cdFullSail = document.getElementById('cd-fullsail');
const cdRepair = document.getElementById('cd-repair');
const cdGrapeShot = document.getElementById('cd-grapeshot');

const overlayEl = document.getElementById('overlay');
const overlayBadgeEl = document.getElementById('overlay-badge');
const overlayTitleEl = document.getElementById('overlay-title');
const overlayDescEl = document.getElementById('overlay-desc');
const overlayBtnEl = document.getElementById('overlay-btn');

// ============================================================================
// SCENE, RENDERER & TABLETOP SUNLIT LIGHTING
// ============================================================================
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x3ba2bd);
scene.fog = new THREE.Fog(0x4eb3cc, 150, 340);

const camera = new THREE.PerspectiveCamera(42, 9 / 19.2, 1, 520);

// Warm sunlit miniature lighting
const hemiLight = new THREE.HemisphereLight(0xdff7ff, 0x1b5e74, 0.95);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff4d6, 1.85);
sunLight.position.set(45, 78, 35);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 220;
const shadowBounds = 85;
sunLight.shadow.camera.left = -shadowBounds;
sunLight.shadow.camera.right = shadowBounds;
sunLight.shadow.camera.top = shadowBounds;
sunLight.shadow.camera.bottom = -shadowBounds;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);
scene.add(sunLight.target);

function resize() {
  const rect = phoneShell.getBoundingClientRect();
  renderer.setSize(rect.width, rect.height, false);
  camera.aspect = rect.width / rect.height;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

// ============================================================================
// FACETED LOW-POLY TURQUOISE OCEAN (OPEN CARIBBEAN SEA)
// ============================================================================
const OCEAN_SIZE = 960;
const OCEAN_SEGS = 76;
const rawOceanGeo = new THREE.PlaneGeometry(OCEAN_SIZE, OCEAN_SIZE, OCEAN_SEGS, OCEAN_SEGS);
rawOceanGeo.rotateX(-Math.PI / 2);

// Add subtle random X/Z jitter so triangles look organic & hand-crafted like the mockup
const rawPos = rawOceanGeo.attributes.position;
const oceanJitter = new Map();
for (let i = 0; i < rawPos.count; i++) {
  const x = rawPos.getX(i);
  const z = rawPos.getZ(i);
  const key = `${Math.round(x * 10)},${Math.round(z * 10)}`;
  if (!oceanJitter.has(key)) {
    oceanJitter.set(key, [(Math.random() - 0.5) * 2.2, (Math.random() - 0.5) * 2.2]);
  }
  const [jx, jz] = oceanJitter.get(key);
  rawPos.setX(i, x + jx);
  rawPos.setZ(i, z + jz);
}

// Convert to non-indexed for razor-sharp flat-shaded triangles
const oceanGeo = rawOceanGeo.toNonIndexed();
const oceanPos = oceanGeo.attributes.position;
const oceanBaseY = new Float32Array(oceanPos.count);
const oceanColors = new Float32Array(oceanPos.count * 3);

// Per-triangle subtle turquoise hue variation
const cDeep = new THREE.Color(0x1f7f9e);
const cMid = new THREE.Color(0x2a95b3);
const cBright = new THREE.Color(0x3baec7);
const tmpCol = new THREE.Color();

for (let i = 0; i < oceanPos.count; i += 3) {
  const t = Math.random();
  tmpCol.copy(t < 0.5 ? cDeep : cMid).lerp(cBright, Math.random() * 0.65);
  for (let k = 0; k < 3; k++) {
    oceanColors[(i + k) * 3] = tmpCol.r;
    oceanColors[(i + k) * 3 + 1] = tmpCol.g;
    oceanColors[(i + k) * 3 + 2] = tmpCol.b;
  }
}
oceanGeo.setAttribute('color', new THREE.BufferAttribute(oceanColors, 3));
oceanGeo.computeVertexNormals();

const oceanMat = new THREE.MeshStandardMaterial({
  vertexColors: true,
  flatShading: true,
  roughness: 0.58,
  metalness: 0.05,
});
const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
oceanMesh.receiveShadow = true;
scene.add(oceanMesh);

function getWaveHeight(x, z, time) {
  return (
    Math.sin(x * 0.085 + time * 1.45) * 0.34 +
    Math.cos(z * 0.095 + time * 1.15) * 0.28 +
    Math.sin((x + z) * 0.055 - time * 0.9) * 0.2
  );
}

function updateOcean(time) {
  for (let i = 0; i < oceanPos.count; i++) {
    const x = oceanPos.getX(i);
    const z = oceanPos.getZ(i);
    oceanPos.setY(i, getWaveHeight(x, z, time));
  }
  oceanPos.needsUpdate = true;
  oceanGeo.computeVertexNormals();
}

// ============================================================================
// GAME STATE & CONSTANTS
// ============================================================================
const ARENA_RADIUS = 360;
const PIRATE_AGGRO_RANGE = 78;
const PIRATE_DISENGAGE_RANGE = 140;
const BROADSIDE_HALF_ANGLE = THREE.MathUtils.degToRad(36);

const SHIP_CLASSES = [
  {
    key: 'navalSloop',
    name: 'SLOOP',
    rank: 'LIEUTENANT',
    maxHp: 140,
    maxSpeed: 13.0,
    turnRate: 1.42,
    cannons: 3,
    broadsideRange: 34,
    camHeight: 58,
    camDist: 46,
    radius: 4.2,
    wakeOffset: 4.4,
    beamOffset: 2.15,
    cannonSpan: 3.4,
    cannonY: 1.45,
  },
  {
    key: 'navalBrig',
    name: 'BRIG',
    rank: 'COMMANDER',
    maxHp: 215,
    maxSpeed: 12.2,
    turnRate: 1.26,
    cannons: 5,
    broadsideRange: 40,
    camHeight: 67,
    camDist: 53,
    radius: 5.5,
    wakeOffset: 6.3,
    beamOffset: 2.65,
    cannonSpan: 5.2,
    cannonY: 1.65,
  },
  {
    key: 'navalFrigate',
    name: 'FRIGATE',
    rank: 'CAPITÁN',
    maxHp: 310,
    maxSpeed: 11.6,
    turnRate: 1.12,
    cannons: 7,
    broadsideRange: 46,
    camHeight: 78,
    camDist: 61,
    radius: 7.0,
    wakeOffset: 8.2,
    beamOffset: 3.15,
    cannonSpan: 7.8,
    cannonY: 1.95,
  },
  {
    key: 'shipOfTheLine',
    name: 'SHIP OF THE LINE',
    rank: 'COMMODORE',
    maxHp: 450,
    maxSpeed: 10.6,
    turnRate: 0.96,
    cannons: 9,
    broadsideRange: 52,
    camHeight: 90,
    camDist: 70,
    radius: 8.5,
    wakeOffset: 10.1,
    beamOffset: 3.75,
    cannonSpan: 9.8,
    cannonY: 2.45,
  },
];

const state = {
  time: 0,
  running: false,
  gameOver: false,
  wave: 1,
  bountyTarget: 3,
  bountySunk: 0,
  unclaimedBounties: 0,
  contractComplete: false,
  gold: 0,
  xp: 20,
  rankIdx: 0,
  upgrades: { hull: 0, cannons: 0, speed: 0 },
  shopOpen: false,
  docked: false,
  stance: 'LINE', // 'LINE' | 'PROTECT'
  windAngle: THREE.MathUtils.degToRad(35), // Direction wind blows TOWARD (radians, 0 = North/-Z)
  windChangeTimer: 28,
  player: null,
  escort: null,
  merchant: null,
  pirates: [],
  islands: [],
  harbor: null,
  crates: [],
  projectiles: [],
  particles: [],
  wakes: [],
  skills: {
    fullsail: { cd: 0, maxCd: 12, active: 0 },
    repair: { cd: 0, maxCd: 16 },
    grapeshot: { cd: 0, maxCd: 10 },
  },
};

// ============================================================================
// TOAST HELPER
// ============================================================================
let toastTimer = null;
function showToast(text, duration = 2200) {
  toastEl.textContent = text;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), duration);
}

// ============================================================================
// MODEL LOADING & FLAT-SHADED CLONING
// ============================================================================
const gltfLoader = new GLTFLoader();
const assets = {
  navalSloop: null,
  navalBrig: null,
  navalFrigate: null,
  shipOfTheLine: null,
  pirateSloop: null,
  pirateBrig: null,
  merchantShip: null,
  island: null,
  portRoyal: null,
};

function prepModel(rootObj) {
  rootObj.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      mats.forEach((m) => {
        if (m) {
          m.flatShading = true;
          m.needsUpdate = true;
        }
      });
    }
  });
}

function loadGLB(url) {
  return new Promise((resolve, reject) => {
    gltfLoader.load(
      url,
      (gltf) => {
        prepModel(gltf.scene);
        resolve(gltf.scene);
      },
      undefined,
      reject
    );
  });
}

// ============================================================================
// BROADSIDE FIRING ARC VISUALS (Port & Starboard Glowing Wedges)
// ============================================================================
function createBroadsideWedge(side, outerR = 34) {
  // side: +1 = starboard (+X), -1 = port (-X)
  const innerR = 3.2;
  const segs = 10;
  const baseAngle = side > 0 ? 0 : Math.PI;
  const startA = baseAngle - BROADSIDE_HALF_ANGLE;
  const endA = baseAngle + BROADSIDE_HALF_ANGLE;

  const shape = new THREE.Shape();
  shape.moveTo(Math.cos(startA) * innerR, Math.sin(startA) * innerR);
  for (let i = 0; i <= segs; i++) {
    const a = startA + (endA - startA) * (i / segs);
    shape.lineTo(Math.cos(a) * outerR, Math.sin(a) * outerR);
  }
  for (let i = segs; i >= 0; i--) {
    const a = startA + (endA - startA) * (i / segs);
    shape.lineTo(Math.cos(a) * innerR, Math.sin(a) * innerR);
  }
  shape.closePath();

  const geo = new THREE.ShapeGeometry(shape);
  geo.rotateX(-Math.PI / 2);

  const fillMat = new THREE.MeshBasicMaterial({
    color: 0xe6e88a,
    transparent: true,
    opacity: 0.18,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, fillMat);

  // Crisp glowing rim outline
  const edgeGeo = new THREE.EdgesGeometry(geo);
  const edgeMat = new THREE.LineBasicMaterial({
    color: 0xfff5a8,
    transparent: true,
    opacity: 0.55,
  });
  const outline = new THREE.LineSegments(edgeGeo, edgeMat);
  mesh.add(outline);

  mesh.position.y = 0.28;
  return { mesh, fillMat, edgeMat };
}

// ============================================================================
// FLOATING 3D HEALTH BAR (FOR PIRATE & ESCORT SHIPS)
// ============================================================================
function createHealthBar(colorHex = 0xe8483c) {
  const group = new THREE.Group();
  const bg = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 0.72),
    new THREE.MeshBasicMaterial({ color: 0x10202c, side: THREE.DoubleSide })
  );
  const fillGeo = new THREE.PlaneGeometry(5.2, 0.44);
  fillGeo.translate(2.6, 0, 0); // anchor left edge
  const fill = new THREE.Mesh(
    fillGeo,
    new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide })
  );
  fill.position.set(-2.6, 0, 0.02);
  group.add(bg, fill);
  group.position.y = 11.2;
  return { group, fill };
}

// ============================================================================
// SHIP ENTITY FACTORY
// ============================================================================
function createShip({
  team,
  modelTemplate,
  x,
  z,
  yaw,
  maxHp,
  maxSpeed,
  turnRate,
  scale = 1.0,
  cannons = 3,
  broadsideRange = 34,
  radius = 4.2,
  wakeOffset = 4.4,
  beamOffset = 2.15,
  cannonSpan = 3.4,
  cannonY = 1.45,
}) {
  const root = new THREE.Group();
  root.position.set(x, 0, z);
  root.rotation.y = yaw;

  const visual = modelTemplate.clone(true);
  visual.scale.setScalar(scale);
  root.add(visual);

  // Locate animatable sub-parts from our Blender hierarchy!
  const rudder = visual.getObjectByName('Rudder') || null;
  const sails = visual.getObjectByName('Sails') || null;
  const flag = visual.getObjectByName('Flag') || null;

  // Broadside arcs for the player ship
  let arcs = null;
  if (team === 'player') {
    arcs = {
      port: createBroadsideWedge(-1, broadsideRange),
      starboard: createBroadsideWedge(1, broadsideRange),
    };
    root.add(arcs.port.mesh);
    root.add(arcs.starboard.mesh);
  }

  // Health bar for non-player ships
  let hpBar = null;
  if (team !== 'player') {
    const barColor = team === 'pirate' ? 0xe84a3c : (team === 'merchant' ? 0x4db8ff : 0x45d678);
    hpBar = createHealthBar(barColor);
    root.add(hpBar.group);
  }

  scene.add(root);

  return {
    team,
    root,
    visual,
    rudder,
    sails,
    flag,
    arcs,
    hpBar,
    x,
    z,
    yaw,
    speed: maxSpeed * 0.45,
    maxSpeed,
    turnRate,
    steerInput: 0, // -1 left, +1 right
    hp: maxHp,
    maxHp,
    cannons,
    broadsideRange,
    wakeOffset,
    beamOffset,
    cannonSpan,
    cannonY,
    baseScale: scale,
    alive: true,
    sinking: false,
    sinkTimer: 0,
    portCooldown: 0,
    starboardCooldown: 0,
    wakeTimer: 0,
    hitFlash: 0,
    aiPhase: Math.random() * Math.PI * 2,
    aiOrbitDir: Math.random() < 0.5 ? 1 : -1,
    aiState: 'PATROL', // 'PATROL' | 'ENGAGE'
    patrolCenterX: x,
    patrolCenterZ: z,
    patrolRadius: 28 + Math.random() * 18,
    radius: radius * scale,
  };
}

// ============================================================================
// VFX: WAKE TRIANGLES, CANNONBALLS, SMOKE & WATER SPLASHES
// ============================================================================
const wakeGeo = new THREE.ConeGeometry(1.1, 2.2, 3);
wakeGeo.rotateX(Math.PI / 2);
wakeGeo.scale(1, 0.08, 1);

function spawnWake(ship) {
  const fwdX = -Math.sin(ship.yaw);
  const fwdZ = -Math.cos(ship.yaw);
  const sideX = Math.cos(ship.yaw);
  const sideZ = -Math.sin(ship.yaw);

  for (const s of [-1, 1]) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xe6f8ff,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    const m = new THREE.Mesh(wakeGeo, mat);
    m.position.set(
      ship.x - fwdX * ship.wakeOffset + sideX * s * (ship.beamOffset * 0.52),
      0.14,
      ship.z - fwdZ * ship.wakeOffset + sideZ * s * (ship.beamOffset * 0.52)
    );
    m.rotation.y = ship.yaw + s * 0.35 + (Math.random() - 0.5) * 0.25;
    const baseScale = 0.85 + Math.random() * 0.45;
    m.scale.setScalar(baseScale);
    scene.add(m);
    state.wakes.push({
      mesh: m,
      mat,
      life: 1.15,
      maxLife: 1.15,
      vx: sideX * s * 1.4,
      vz: sideZ * s * 1.4,
      baseScale,
    });
  }
}

const puffGeo = new THREE.IcosahedronGeometry(0.75, 0);
const ballGeo = new THREE.IcosahedronGeometry(0.36, 0);
const ballMat = new THREE.MeshStandardMaterial({ color: 0x1a1e24, flatShading: true, roughness: 0.7 });

function spawnParticles(pos, count, colorHex, speedRange, lifeRange, gravity = -9, sizeRange = [0.5, 1.1]) {
  for (let i = 0; i < count; i++) {
    const mat = new THREE.MeshStandardMaterial({
      color: colorHex,
      flatShading: true,
      roughness: 0.9,
      transparent: true,
      opacity: 0.92,
    });
    const m = new THREE.Mesh(puffGeo, mat);
    m.position.copy(pos);
    const sz = sizeRange[0] + Math.random() * (sizeRange[1] - sizeRange[0]);
    m.scale.setScalar(sz);
    scene.add(m);

    const ang = Math.random() * Math.PI * 2;
    const spd = speedRange[0] + Math.random() * (speedRange[1] - speedRange[0]);
    const life = lifeRange[0] + Math.random() * (lifeRange[1] - lifeRange[0]);
    state.particles.push({
      mesh: m,
      mat,
      vx: Math.cos(ang) * spd,
      vy: (0.4 + Math.random() * 0.9) * spd,
      vz: Math.sin(ang) * spd,
      gravity,
      life,
      maxLife: life,
      grow: gravity >= 0 ? 1.4 : 0.4,
    });
  }
}

function fireBroadside(ship, side, isGrapeShot = false) {
  // side: +1 = starboard, -1 = port
  const fwdX = -Math.sin(ship.yaw);
  const fwdZ = -Math.cos(ship.yaw);
  const dirX = Math.cos(ship.yaw) * side;
  const dirZ = -Math.sin(ship.yaw) * side;

  const count = isGrapeShot ? ship.cannons + 2 : ship.cannons;
  const offsets = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0 : (i / (count - 1)) - 0.5;
    offsets.push(t * ship.cannonSpan);
  }
  const dmgMul = ship.team === 'player' ? (1 + state.upgrades.cannons * 0.2) : 1;
  const dmg = Math.round((isGrapeShot ? 16 : (ship.team === 'player' ? 18 : 10)) * dmgMul);

  if (ship.team === 'player' || Math.hypot(ship.x - (state.player?.x || 0), ship.z - (state.player?.z || 0)) < 90) {
    sfx.playCannon(isGrapeShot || ship.cannons >= 5);
  }

  offsets.forEach((yOff, idx) => {
    setTimeout(() => {
      if (!ship.alive || state.gameOver) return;
      const sx = ship.x + fwdX * yOff + dirX * ship.beamOffset;
      const sz = ship.z + fwdZ * yOff + dirZ * ship.beamOffset;
      const sy = ship.cannonY;

      // Muzzle flash & smoke puff
      spawnParticles(new THREE.Vector3(sx, sy, sz), 2, 0xffd26a, [1.5, 3.5], [0.14, 0.24], 2, [0.4, 0.7]);
      spawnParticles(new THREE.Vector3(sx + dirX * 0.6, sy, sz + dirZ * 0.6), 3, 0xe8edf0, [1.8, 4.2], [0.45, 0.85], 1.5, [0.6, 1.25]);

      const spread = isGrapeShot ? (Math.random() - 0.5) * 0.28 : (Math.random() - 0.5) * 0.08;
      const ca = Math.cos(spread);
      const sa = Math.sin(spread);
      const vxDir = dirX * ca - dirZ * sa;
      const vzDir = dirX * sa + dirZ * ca;
      const shotSpeed = isGrapeShot ? 42 : 38;

      const ball = new THREE.Mesh(ballGeo, ballMat);
      ball.position.set(sx, sy, sz);
      ball.castShadow = true;
      scene.add(ball);

      state.projectiles.push({
        mesh: ball,
        team: ship.team,
        vx: vxDir * shotSpeed + fwdX * ship.speed * 0.25,
        vy: 6.2 + Math.random() * 1.4,
        vz: vzDir * shotSpeed + fwdZ * ship.speed * 0.25,
        dmg,
        life: 1.6,
      });
    }, idx * 55);
  });
}

// ============================================================================
// OPEN-WORLD CARIBBEAN ARCHIPELAGO + PORT ROYAL HARBOR & FORT
// ============================================================================
function buildIslands() {
  state.islands.forEach((isl) => {
    if (isl.mesh) scene.remove(isl.mesh);
  });
  if (state.harbor) {
    scene.remove(state.harbor.mesh);
    scene.remove(state.harbor.dockZoneMesh);
  }
  state.islands = [];

  // 1. Place the large Port Royal Harbor Island (Fort, Lighthouse, Docks) at (0, 74)
  const harborX = 0;
  const harborZ = 74;
  const harborScale = 1.28;
  const harborMesh = assets.portRoyal.clone(true);
  harborMesh.position.set(harborX, -0.05, harborZ);
  harborMesh.scale.setScalar(harborScale);
  scene.add(harborMesh);

  // Glowing golden dock claim ring right off the end of the wooden pier!
  // Pier tip is at Z = 74 - 15.6 * 1.28 ≈ 54.0, so dock zone sits cleanly at Z = 43.5
  const dockX = harborX;
  const dockZ = harborZ - 30.5;
  const dockRadius = 11.5;

  const dockGrp = new THREE.Group();
  dockGrp.position.set(dockX, 0.32, dockZ);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xffd86b,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const outerRing = new THREE.Mesh(new THREE.RingGeometry(dockRadius - 1.1, dockRadius, 24), ringMat);
  outerRing.rotation.x = -Math.PI / 2;
  const innerDiscMat = new THREE.MeshBasicMaterial({
    color: 0xffe999,
    transparent: true,
    opacity: 0.14,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const innerDisc = new THREE.Mesh(new THREE.CircleGeometry(dockRadius - 1.1, 24), innerDiscMat);
  innerDisc.rotation.x = -Math.PI / 2;
  dockGrp.add(outerRing, innerDisc);
  scene.add(dockGrp);

  state.harbor = {
    mesh: harborMesh,
    x: harborX,
    z: harborZ,
    dockX,
    dockZ,
    berthX: harborX,
    berthZ: harborZ - 26.5, // Right alongside the wooden T-pier!
    berthYaw: -Math.PI / 2, // Moored neatly broadside parallel to the pier
    dockRadius,
    dockZoneMesh: dockGrp,
    ringMat,
    innerDiscMat,
    canDock: false, // Becomes true once player leaves harbor area so we don't re-dock while casting off
    repairCooldown: 0,
  };

  // Sub-colliders for Port Royal so ships can sail right into the bay up to the wooden pier!
  state.islands.push(
    { name: 'PORT ROYAL', mesh: null, x: harborX, z: harborZ + 7.5, radius: 16.5, isHarborPart: true },
    { name: 'PORT ROYAL', mesh: null, x: harborX - 15.0, z: harborZ - 3.0, radius: 8.5, isHarborPart: true },
    { name: 'PORT ROYAL', mesh: null, x: harborX + 15.2, z: harborZ - 3.5, radius: 7.5, isHarborPart: true },
    { name: 'PORT ROYAL', mesh: null, x: harborX, z: harborZ - 14.5, radius: 5.2, isHarborPart: true }
  );

  // 2. Scenic named Caribbean islands scattered across the open sea
  const layout = [
    { name: 'EMERALD CAY',      x: -76, z: -22, scale: 1.65, rot: 1.1 },
    { name: 'RUM RUNNER REEF',  x:  80, z: -14, scale: 1.50, rot: 3.6 },
    { name: 'TORTUGA COVE',     x: -18, z: -98, scale: 1.80, rot: 2.7 },
    { name: 'SMUGGLER SHOALS',  x:  98, z: -112, scale: 1.65, rot: 0.9 },
    { name: 'REEF OF SKULLS',   x: -135, z: -118, scale: 1.90, rot: 4.3 },
    { name: 'DEAD MAN ATOLL',   x:  18, z: -195, scale: 1.75, rot: 1.8 },
    { name: 'PALM BAY',         x: -145, z:  64, scale: 1.60, rot: 5.1 },
    { name: 'GOLDEN SHOALS',    x:  144, z:  78, scale: 1.70, rot: 2.9 },
    { name: 'WINDWARD KEY',     x: -95, z: -215, scale: 1.55, rot: 0.2 },
    { name: 'CORSAIR ROCK',     x:  132, z: -210, scale: 1.65, rot: 3.9 },
  ];

  for (const cfg of layout) {
    const mesh = assets.island.clone(true);
    mesh.position.set(cfg.x, -0.1, cfg.z);
    mesh.scale.setScalar(cfg.scale);
    mesh.rotation.y = cfg.rot;
    scene.add(mesh);
    state.islands.push({
      name: cfg.name,
      mesh,
      x: cfg.x,
      z: cfg.z,
      radius: 7.4 * cfg.scale,
      isHarborPart: false,
    });
  }
}

function dockAtPortRoyal() {
  if (state.docked) return;
  const h = state.harbor;
  const p = state.player;
  if (!h || !p || !p.alive) return;

  state.docked = true;
  h.canDock = false;
  p.speed = 0;
  dockBarEl.classList.remove('hidden');

  // 1. Claim any unclaimed pirate bounties!
  if (state.unclaimedBounties > 0) {
    const claimed = state.unclaimedBounties;
    state.unclaimedBounties = 0;
    const goldEarned = claimed * 150 + (state.contractComplete ? 200 : 0);
    const xpEarned = claimed * 35 + (state.contractComplete ? 25 : 0);
    state.gold += goldEarned;
    state.xp += xpEarned;

    spawnParticles(new THREE.Vector3(p.x, 3.2, p.z), 16, 0xffe066, [3, 8], [0.55, 1.1], 2.2, [0.45, 0.9]);

    if (state.xp >= 100 && state.rankIdx < SHIP_CLASSES.length - 1) {
      state.xp -= 100;
      state.rankIdx += 1;
      const cls = SHIP_CLASSES[state.rankIdx];
      swapPlayerToClass(state.rankIdx, true);
      sfx.playFanfare();
      showToast(`PROMOTED TO ${cls.rank}! +${goldEarned} GOLD • UNLOCKED ${cls.name}!`, 3600);
    } else {
      sfx.playCoins();
      showToast(`BOUNTY CLAIMED AT PORT ROYAL! +${goldEarned} GOLD`, 2800);
    }

    if (state.contractComplete) {
      state.contractComplete = false;
      state.wave += 1;
      state.bountyTarget = 2 + state.wave;
      state.bountySunk = 0;
      spawnPiratePatrols(state.wave, state.bountyTarget);
      setTimeout(() => {
        if (!state.gameOver) {
          showToast(`NEW CONTRACT: HUNT ${state.bountyTarget} PIRATES ON RADAR`, 2800);
        }
      }, 2900);
    }
  } else {
    showToast('MOORED AT PORT ROYAL HARBOR', 1800);
  }

  // 2. Full fleet repair & escort refit at the docks!
  const needsRepair = p.hp < p.maxHp || (state.escort && (!state.escort.alive || state.escort.hp < state.escort.maxHp));
  if (needsRepair) {
    p.hp = p.maxHp;
    if (state.escort) {
      if (!state.escort.alive) {
        scene.remove(state.escort.root);
        state.escort = createShip({
          team: 'ally',
          modelTemplate: assets.navalSloop,
          x: h.dockX - 12,
          z: h.dockZ - 8,
          yaw: 0,
          maxHp: 95,
          maxSpeed: 12.6,
          turnRate: 1.5,
          scale: 0.82,
        });
      } else {
        state.escort.hp = state.escort.maxHp;
      }
    }
    spawnParticles(new THREE.Vector3(p.x, 2.2, p.z), 10, 0x58eb85, [2, 5], [0.45, 0.9], 2, [0.4, 0.8]);
  }
}

function castOffFromPort() {
  if (!state.docked) return;
  state.docked = false;
  state.shopOpen = false;
  dockBarEl.classList.add('hidden');
  shopOverlayEl.classList.add('hidden');
  if (state.player) {
    // Point gently out toward open sea (North) and give an initial push off the pier
    state.player.yaw = 0;
    state.player.speed = state.player.maxSpeed * 0.45;
  }
  showToast('WEIGH ANCHOR — SETTING SAIL!', 1500);
}

function updateHarborDock(dt) {
  const h = state.harbor;
  const p = state.player;
  if (!h || !p || !p.alive) return;

  h.repairCooldown = Math.max(0, h.repairCooldown - dt);

  // Pulse the glowing dock ring brighter when player has bounties to claim!
  const hasRewards = state.unclaimedBounties > 0;
  const pulse = 0.5 + 0.5 * Math.sin(state.time * (hasRewards ? 4.5 : 2.0));
  h.ringMat.opacity = state.docked ? 0.16 : (hasRewards ? 0.45 + pulse * 0.45 : 0.22 + pulse * 0.16);
  h.ringMat.color.setHex(hasRewards ? 0xffd54f : 0x8be2ff);
  h.innerDiscMat.opacity = state.docked ? 0.04 : (hasRewards ? 0.14 + pulse * 0.16 : 0.06);
  h.innerDiscMat.color.setHex(hasRewards ? 0xffe999 : 0x8be2ff);
  const sc = hasRewards && !state.docked ? 1.0 + pulse * 0.06 : 1.0;
  h.dockZoneMesh.scale.set(sc, 1, sc);

  const dist = Math.hypot(p.x - h.dockX, p.z - h.dockZ);

  if (state.docked) {
    // Smoothly glide and settle the ship alongside the wooden pier!
    const berthOffsetZ = Math.max(0, (p.radius - 4.2) * 0.9); // Keep larger Frigates/SOL clear of the pier edge
    const targetZ = h.berthZ - berthOffsetZ;
    p.x = THREE.MathUtils.lerp(p.x, h.berthX, Math.min(1, dt * 3.5));
    p.z = THREE.MathUtils.lerp(p.z, targetZ, Math.min(1, dt * 3.5));
    const yawDiff = normalizeAngle(h.berthYaw - p.yaw);
    p.yaw = normalizeAngle(p.yaw + yawDiff * Math.min(1, dt * 3.2));
    p.speed = THREE.MathUtils.lerp(p.speed, 0, Math.min(1, dt * 5));

    // Peaceful gentle bobbing at anchor with furled sails!
    const waveY = getWaveHeight(p.x, p.z, state.time);
    p.root.position.set(p.x, waveY * 0.55, p.z);
    p.root.rotation.y = p.yaw;
    p.visual.rotation.z = THREE.MathUtils.lerp(p.visual.rotation.z, Math.sin(state.time * 1.6) * 0.03, Math.min(1, dt * 4));
    p.visual.rotation.x = THREE.MathUtils.lerp(p.visual.rotation.x, Math.cos(state.time * 1.3) * 0.02, Math.min(1, dt * 4));
    if (p.rudder) p.rudder.rotation.y = THREE.MathUtils.lerp(p.rudder.rotation.y, 0, Math.min(1, dt * 5));
    if (p.sails) {
      p.sails.scale.x = THREE.MathUtils.lerp(p.sails.scale.x, 0.95, Math.min(1, dt * 4));
      p.sails.scale.y = THREE.MathUtils.lerp(p.sails.scale.y, 0.42, Math.min(1, dt * 4));
      p.sails.scale.z = THREE.MathUtils.lerp(p.sails.scale.z, 0.28, Math.min(1, dt * 4));
    }
    if (p.flag) p.flag.rotation.y = Math.sin(state.time * 5.0) * 0.16;
    if (p.arcs) {
      p.arcs.port.mesh.visible = false;
      p.arcs.starboard.mesh.visible = false;
    }
    return;
  }

  // Re-arm docking once player has sailed cleanly out of the harbor ring
  if (dist > h.dockRadius + p.radius + 9) {
    h.canDock = true;
  }

  // Smoothly dock when returning into the harbor ring!
  if (h.canDock && dist < h.dockRadius + p.radius * 0.45) {
    dockAtPortRoyal();
  }
}

// ============================================================================
// PORT ROYAL DRYDOCK SHOP & ESCORT CONVOY MISSIONS
// ============================================================================
function getUpgradeCost(type) {
  const base = type === 'cannons' ? 175 : 150;
  return base + state.upgrades[type] * 100;
}

function refreshShopUI() {
  shopGoldEl.textContent = `🪙 ${state.gold} GOLD`;

  const hCost = getUpgradeCost('hull');
  upgHullSub.textContent = `Lv ${state.upgrades.hull} • +40 Max HP & Full Repair`;
  upgHullCost.textContent = `🪙 ${hCost}`;
  upgHullBtn.disabled = state.gold < hCost;

  const cCost = getUpgradeCost('cannons');
  upgCannonsSub.textContent = `Lv ${state.upgrades.cannons} • +20% Broadside DMG`;
  upgCannonsCost.textContent = `🪙 ${cCost}`;
  upgCannonsBtn.disabled = state.gold < cCost;

  const sCost = getUpgradeCost('speed');
  upgSpeedSub.textContent = `Lv ${state.upgrades.speed} • +12% Sailing Speed`;
  upgSpeedCost.textContent = `🪙 ${sCost}`;
  upgSpeedBtn.disabled = state.gold < sCost;

  btnStartEscort.disabled = Boolean(state.merchant && state.merchant.alive);
}

function buyUpgrade(type) {
  const cost = getUpgradeCost(type);
  if (state.gold < cost) return;
  state.gold -= cost;
  state.upgrades[type] += 1;
  sfx.playCoins();
  swapPlayerToClass(state.rankIdx, true);
  if (type === 'hull' && state.player) state.player.hp = state.player.maxHp;
  refreshShopUI();
  updateHUD();
  showToast(`DRYDOCK UPGRADE INSTALLED!`, 1800);
}

function startEscortMission() {
  if (state.merchant && state.merchant.alive) return;
  if (state.merchant) scene.remove(state.merchant.root);

  // Spawn Merchant Convoy in northern waters sailing home to Port Royal!
  const mx = (Math.random() - 0.5) * 90;
  const mz = -160;
  state.merchant = createShip({
    team: 'merchant',
    modelTemplate: assets.merchantShip,
    x: mx,
    z: mz,
    yaw: Math.PI, // facing South toward Port Royal
    maxHp: 130,
    maxSpeed: 7.2,
    turnRate: 0.9,
    scale: 1.0,
    radius: 5.0,
    wakeOffset: 5.5,
    beamOffset: 2.3,
  });

  // Spawn 2 pirate raiders nearby trying to intercept the merchant!
  for (let i = 0; i < 2; i++) {
    const px = mx + (i === 0 ? -36 : 36);
    const pz = mz + 24;
    const raider = createShip({
      team: 'pirate',
      modelTemplate: assets.pirateSloop,
      x: px,
      z: pz,
      yaw: 0,
      maxHp: 80,
      maxSpeed: 9.8,
      turnRate: 1.05,
      scale: 0.98,
    });
    raider.aiState = 'ENGAGE';
    raider.isConvoyRaider = true;
    state.pirates.push(raider);
  }

  state.shopOpen = false;
  shopOverlayEl.classList.add('hidden');
  castOffFromPort();
  sfx.playFanfare();
  showToast('ESCORT DUTY: MEET MERCHANT CONVOY (BLUE ON RADAR)!', 3200);
}

function updateMerchant(dt) {
  const m = state.merchant;
  const h = state.harbor;
  if (!m || !h) return;
  if (!m.alive) {
    stepShip(m, dt, 0, 0);
    return;
  }

  // Steer steadily toward Port Royal's dock ring, avoiding islands
  let tx = h.dockX;
  let tz = h.dockZ;
  for (const isl of state.islands) {
    if (isl.isHarborPart) continue;
    const ix = m.x - isl.x;
    const iz = m.z - isl.z;
    const id = Math.hypot(ix, iz);
    if (id < isl.radius + 16 && id > 0.1) {
      tx += (ix / id) * 34;
      tz += (iz / id) * 34;
    }
  }
  const turn = steerTowardPoint(m, tx, tz);
  stepShip(m, dt, turn, 1.0);

  // Check safe arrival at Port Royal Docks!
  if (Math.hypot(m.x - h.dockX, m.z - h.dockZ) < h.dockRadius + 6) {
    scene.remove(m.root);
    state.merchant = null;
    state.gold += 400;
    state.xp += 60;
    sfx.playFanfare();
    spawnParticles(new THREE.Vector3(h.dockX, 3.0, h.dockZ), 18, 0xffe066, [3, 8], [0.6, 1.2], 2, [0.5, 1.0]);
    if (state.xp >= 100 && state.rankIdx < SHIP_CLASSES.length - 1) {
      state.xp -= 100;
      state.rankIdx += 1;
      const cls = SHIP_CLASSES[state.rankIdx];
      swapPlayerToClass(state.rankIdx, true);
      showToast(`CONVOY SAFE! +400 GOLD • PROMOTED TO ${cls.rank}!`, 3600);
    } else {
      showToast('MERCHANT CONVOY SAFE AT PORT ROYAL! +400 GOLD!', 3200);
    }
  }
}

// ============================================================================
// FLOATING GOLDEN SALVAGE CRATES (DROPPED BY SUNK PIRATES)
// ============================================================================
const crateBodyGeo = new THREE.BoxGeometry(1.7, 1.2, 1.3);
const crateBandGeo = new THREE.BoxGeometry(1.82, 0.32, 1.42);
const crateBodyMat = new THREE.MeshStandardMaterial({ color: 0x6b3e1b, flatShading: true, roughness: 0.8 });
const crateGoldMat = new THREE.MeshStandardMaterial({ color: 0xf5c84c, flatShading: true, roughness: 0.45, emissive: 0x3b2600 });

function spawnSalvageCrate(x, z) {
  const grp = new THREE.Group();
  const body = new THREE.Mesh(crateBodyGeo, crateBodyMat);
  const band = new THREE.Mesh(crateBandGeo, crateGoldMat);
  band.position.y = 0.22;
  grp.add(body, band);
  grp.position.set(x, 0.4, z);
  scene.add(grp);
  state.crates.push({ mesh: grp, x, z, phase: Math.random() * Math.PI * 2 });
}

function updateSalvageCrates(dt) {
  const p = state.player;
  for (let i = state.crates.length - 1; i >= 0; i--) {
    const c = state.crates[i];
    c.mesh.position.y = getWaveHeight(c.x, c.z, state.time) * 0.7 + 0.45;
    c.mesh.rotation.y += dt * 1.4;
    c.mesh.rotation.z = Math.sin(state.time * 2.6 + c.phase) * 0.14;

    if (p && p.alive && Math.hypot(p.x - c.x, p.z - c.z) < p.radius + 5.5) {
      scene.remove(c.mesh);
      state.crates.splice(i, 1);
      const heal = Math.round(p.maxHp * 0.2);
      p.hp = Math.min(p.maxHp, p.hp + heal);
      state.xp += 15;
      spawnParticles(new THREE.Vector3(c.x, 1.8, c.z), 8, 0xffe066, [2, 5], [0.4, 0.8], 2, [0.35, 0.65]);
      sfx.playCoins();
      showToast(`SALVAGE RECOVERED! +${heal} HULL`, 1600);
    }
  }
}

// ============================================================================
// CONTROLS: SHIP'S WHEEL DRAG JOYSTICK + KEYBOARD
// ============================================================================
const input = {
  joyActive: false,
  joyX: 0, // -1..1
  joyY: 0, // -1..1
  keys: {},
};

let wheelPointerId = null;

function updateJoystickFromClient(clientX, clientY) {
  const rect = wheelZone.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const maxR = 36;
  let dx = clientX - cx;
  let dy = clientY - cy;
  const dist = Math.hypot(dx, dy);
  if (dist > maxR) {
    dx = (dx / dist) * maxR;
    dy = (dy / dist) * maxR;
  }
  input.joyX = dx / maxR;
  input.joyY = dy / maxR;
  wheelKnob.style.transform = `translate(${dx}px, ${dy}px)`;
  wheelSvg.style.transform = `rotate(${input.joyX * 75}deg)`;
}

wheelZone.addEventListener('pointerdown', (e) => {
  sfx.unlock();
  if (state.docked && !state.shopOpen) {
    castOffFromPort();
  }
  wheelPointerId = e.pointerId;
  wheelZone.setPointerCapture(e.pointerId);
  input.joyActive = true;
  updateJoystickFromClient(e.clientX, e.clientY);
});

wheelZone.addEventListener('pointermove', (e) => {
  if (!input.joyActive || e.pointerId !== wheelPointerId) return;
  updateJoystickFromClient(e.clientX, e.clientY);
});

function releaseJoystick(e) {
  if (e.pointerId !== wheelPointerId) return;
  wheelPointerId = null;
  input.joyActive = false;
  input.joyX = 0;
  input.joyY = 0;
  wheelKnob.style.transform = 'translate(0px, 0px)';
  wheelSvg.style.transform = 'rotate(0deg)';
}
wheelZone.addEventListener('pointerup', releaseJoystick);
wheelZone.addEventListener('pointercancel', releaseJoystick);

window.addEventListener('keydown', (e) => {
  sfx.unlock();
  input.keys[e.code] = true;
  if (state.docked && !state.shopOpen && ['KeyW', 'KeyA', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
    castOffFromPort();
  }
  if (e.code === 'Digit1') triggerSkill('fullsail');
  if (e.code === 'Digit2') triggerSkill('repair');
  if (e.code === 'Digit3') triggerSkill('grapeshot');
  if (e.code === 'Tab') {
    e.preventDefault();
    cyclePlayerShipClass();
  }
});
window.addEventListener('keyup', (e) => {
  input.keys[e.code] = false;
});

rankPillBtn.addEventListener('click', () => {
  sfx.unlock();
  cyclePlayerShipClass();
});

muteBtn.addEventListener('click', () => {
  sfx.unlock();
  const muted = sfx.toggleMute();
  muteBtn.textContent = muted ? '🔇' : '🔊';
});

drydockBtn.addEventListener('click', () => {
  sfx.unlock();
  state.shopOpen = true;
  refreshShopUI();
  shopOverlayEl.classList.remove('hidden');
});

castoffBtn.addEventListener('click', () => {
  sfx.unlock();
  castOffFromPort();
});

shopCloseBtn.addEventListener('click', () => {
  state.shopOpen = false;
  shopOverlayEl.classList.add('hidden');
});

upgHullBtn.addEventListener('click', () => buyUpgrade('hull'));
upgCannonsBtn.addEventListener('click', () => buyUpgrade('cannons'));
upgSpeedBtn.addEventListener('click', () => buyUpgrade('speed'));
btnStartEscort.addEventListener('click', () => startEscortMission());

// Fleet Stance Toggle
btnStanceLine.addEventListener('click', () => {
  state.stance = 'LINE';
  btnStanceLine.classList.add('active');
  btnStanceProtect.classList.remove('active');
  showToast('FLEET STANCE: LINE AHEAD', 1400);
});

btnStanceProtect.addEventListener('click', () => {
  state.stance = 'PROTECT';
  btnStanceProtect.classList.add('active');
  btnStanceLine.classList.remove('active');
  showToast('FLEET STANCE: PROTECT', 1400);
});

// Active Skills
function triggerSkill(name) {
  if (!state.running || state.gameOver || !state.player?.alive) return;
  const sk = state.skills[name];
  if (!sk || sk.cd > 0) return;

  sk.cd = sk.maxCd;
  if (name === 'fullsail') {
    sk.active = 5.0;
    showToast('FULL SAIL! SPEED BOOST', 1600);
  } else if (name === 'repair') {
    const heal = Math.round(state.player.maxHp * 0.35);
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + heal);
    spawnParticles(
      new THREE.Vector3(state.player.x, 2.2, state.player.z),
      10,
      0x58eb85,
      [2, 5],
      [0.5, 0.9],
      2.5,
      [0.45, 0.85]
    );
    showToast(`HULL REPAIRED +${heal}`, 1600);
  } else if (name === 'grapeshot') {
    fireBroadside(state.player, -1, true);
    fireBroadside(state.player, 1, true);
    showToast('GRAPE SHOT VOLLEY!', 1500);
  }
}

btnFullSail.addEventListener('click', () => triggerSkill('fullsail'));
btnRepair.addEventListener('click', () => triggerSkill('repair'));
btnGrapeShot.addEventListener('click', () => triggerSkill('grapeshot'));

overlayBtnEl.addEventListener('click', () => {
  overlayEl.classList.add('hidden');
  startWave(state.player && state.player.alive ? state.wave + 1 : 1);
});

// ============================================================================
// WIND & ANGLE HELPERS
// ============================================================================
function normalizeAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function getWindFactor(shipYaw) {
  // Dot product between ship forward (-sin(yaw), -cos(yaw)) and wind vector (-sin(windAngle), -cos(windAngle))
  const diff = normalizeAngle(shipYaw - state.windAngle);
  const align = Math.cos(diff); // +1 with wind, -1 into wind
  return 1.0 + align * 0.28; // 0.72x headwind up to 1.28x tailwind
}

function isTargetInBroadside(shooter, target, side) {
  const dx = target.x - shooter.x;
  const dz = target.z - shooter.z;
  const dist = Math.hypot(dx, dz);
  if (dist > shooter.broadsideRange || dist < 3.0) return false;

  const dirX = Math.cos(shooter.yaw) * side;
  const dirZ = -Math.sin(shooter.yaw) * side;
  const dot = (dx * dirX + dz * dirZ) / dist;
  return dot >= Math.cos(BROADSIDE_HALF_ANGLE);
}

function swapPlayerToClass(classIdx, keepPose = true) {
  const cls = SHIP_CLASSES[classIdx];
  const prev = state.player;
  const x = keepPose && prev ? prev.x : 0;
  const z = keepPose && prev ? prev.z : 18;
  const yaw = keepPose && prev ? prev.yaw : 0;
  const hpRatio = keepPose && prev && prev.alive ? Math.max(0.5, prev.hp / prev.maxHp) : 1.0;

  if (prev) scene.remove(prev.root);

  const bonusHp = state.upgrades.hull * 40;
  const speedMul = 1 + state.upgrades.speed * 0.12;
  const totalHp = cls.maxHp + bonusHp;

  state.player = createShip({
    team: 'player',
    modelTemplate: assets[cls.key],
    x,
    z,
    yaw,
    maxHp: totalHp,
    maxSpeed: cls.maxSpeed * speedMul,
    turnRate: cls.turnRate,
    scale: 1.0,
    cannons: cls.cannons,
    broadsideRange: cls.broadsideRange,
    radius: cls.radius,
    wakeOffset: cls.wakeOffset,
    beamOffset: cls.beamOffset,
    cannonSpan: cls.cannonSpan,
    cannonY: cls.cannonY,
  });
  state.player.hp = Math.round(totalHp * hpRatio);
  spawnParticles(new THREE.Vector3(x, 3.0, z), 12, 0xffe082, [3, 7], [0.45, 0.9], 2, [0.5, 1.0]);
  updateHUD();
}

function cyclePlayerShipClass() {
  if (!state.running || state.gameOver) return;
  state.rankIdx = (state.rankIdx + 1) % SHIP_CLASSES.length;
  const cls = SHIP_CLASSES[state.rankIdx];
  swapPlayerToClass(state.rankIdx, true);
  showToast(`FLAGSHIP: ${cls.name} (${cls.cannons * 2} GUNS)`, 2000);
}

// ============================================================================
// WAVE / MISSION SETUP
// ============================================================================
function clearDynamicEntities() {
  if (state.player) scene.remove(state.player.root);
  if (state.escort) scene.remove(state.escort.root);
  if (state.merchant) {
    scene.remove(state.merchant.root);
    state.merchant = null;
  }
  state.pirates.forEach((p) => scene.remove(p.root));
  state.crates.forEach((c) => scene.remove(c.mesh));
  state.projectiles.forEach((p) => scene.remove(p.mesh));
  state.particles.forEach((p) => scene.remove(p.mesh));
  state.wakes.forEach((w) => scene.remove(w.mesh));

  state.pirates = [];
  state.crates = [];
  state.projectiles = [];
  state.particles = [];
  state.wakes = [];
}

function spawnPiratePatrols(waveNum, count) {
  // Clean up any fully sunk pirates from previous contract
  for (let i = state.pirates.length - 1; i >= 0; i--) {
    if (!state.pirates[i].alive) {
      scene.remove(state.pirates[i].root);
      state.pirates.splice(i, 1);
    }
  }

  const px0 = state.player ? state.player.x : 0;
  const pz0 = state.player ? state.player.z : 35;

  // Pick distinct distant patrol sectors around the archipelago (115-245 units away!)
  for (let i = 0; i < count; i++) {
    let sx = 0, sz = 0;
    for (let attempt = 0; attempt < 25; attempt++) {
      const ang = ((i / count) * Math.PI * 2) + (Math.random() - 0.5) * 0.7;
      const dist = 125 + Math.random() * 115;
      sx = THREE.MathUtils.clamp(px0 + Math.sin(ang) * dist, -ARENA_RADIUS + 40, ARENA_RADIUS - 40);
      sz = THREE.MathUtils.clamp(pz0 - Math.cos(ang) * dist, -ARENA_RADIUS + 40, ARENA_RADIUS - 40);
      // Ensure not inside an island and well outside aggro range
      const farFromPlayer = Math.hypot(sx - px0, sz - pz0) > 105;
      const clearOfIslands = state.islands.every((isl) => Math.hypot(sx - isl.x, sz - isl.z) > isl.radius + 16);
      if (farFromPlayer && clearOfIslands) break;
    }

    // Spawn a Dread Pirate Brig Boss on wave 2+ as the first raider!
    const isBoss = i === 0 && waveNum >= 2;
    const pir = createShip({
      team: 'pirate',
      modelTemplate: isBoss ? assets.pirateBrig : assets.pirateSloop,
      x: sx,
      z: sz,
      yaw: Math.random() * Math.PI * 2,
      maxHp: isBoss ? 185 + waveNum * 25 : 75 + (waveNum - 1) * 18,
      maxSpeed: isBoss ? 9.2 : 9.6 + Math.min(2.5, waveNum * 0.35),
      turnRate: isBoss ? 0.92 : 1.05,
      scale: isBoss ? 1.04 : 0.98,
      cannons: isBoss ? 5 : 3,
      broadsideRange: isBoss ? 40 : 34,
      radius: isBoss ? 5.6 : 4.2,
      wakeOffset: isBoss ? 6.4 : 4.4,
      beamOffset: isBoss ? 2.7 : 2.15,
      cannonSpan: isBoss ? 5.2 : 3.4,
      cannonY: isBoss ? 1.65 : 1.45,
    });
    pir.isBoss = isBoss;
    state.pirates.push(pir);
  }
}

function startWave(waveNum) {
  clearDynamicEntities();
  state.wave = waveNum;
  state.bountyTarget = 2 + waveNum;
  state.bountySunk = 0;
  state.unclaimedBounties = 0;
  state.contractComplete = false;
  state.docked = false;
  dockBarEl.classList.add('hidden');
  state.gameOver = false;
  state.running = true;
  if (state.harbor) state.harbor.canDock = false;

  state.skills.fullsail.cd = 0;
  state.skills.fullsail.active = 0;
  state.skills.repair.cd = 0;
  state.skills.grapeshot.cd = 0;

  // Spawn just outside Port Royal Harbor docks facing North into the open sea
  state.player = null;
  swapPlayerToClass(state.rankIdx, false);
  state.player.x = 0;
  state.player.z = 26;
  state.player.root.position.set(0, 0, 26);

  // Friendly Escort Sloop moored beside you at the harbor entrance
  state.escort = createShip({
    team: 'ally',
    modelTemplate: assets.navalSloop,
    x: -12,
    z: 36,
    yaw: 0,
    maxHp: 95,
    maxSpeed: 12.6,
    turnRate: 1.5,
    scale: 0.82,
  });

  // Spawn distant pirate patrols across the open sea!
  spawnPiratePatrols(waveNum, state.bountyTarget);

  // Snap camera smoothly behind harbor spawn so Port Royal Fort & Docks are visible!
  const cls = SHIP_CLASSES[state.rankIdx];
  camera.position.set(10, cls.camHeight, 26 + cls.camDist);
  camTarget.set(0, 1.5, 22);

  updateHUD();
  showToast(`PORT ROYAL • HUNT ${state.bountyTarget} PIRATES & RETURN TO DOCKS FOR REWARD`, 3400);
}

// ============================================================================
// DAMAGE, SINKING & PROGRESSION
// ============================================================================
function damageShip(ship, amount, hitPos) {
  if (!ship.alive) return;
  ship.hp = Math.max(0, ship.hp - amount);
  ship.hitFlash = 0.16;

  // Provoking a patrolling pirate immediately draws its aggro
  if (ship.team === 'pirate' && ship.aiState !== 'ENGAGE') {
    ship.aiState = 'ENGAGE';
  }

  spawnParticles(hitPos, 5, 0xd8a86a, [3, 7], [0.35, 0.65], -14, [0.3, 0.65]);
  spawnParticles(hitPos, 3, 0xffaa3b, [2, 5], [0.18, 0.32], 1, [0.35, 0.6]);
  sfx.playHit();

  if (ship.hp <= 0) {
    ship.alive = false;
    ship.sinking = true;
    ship.sinkTimer = 0;
    sfx.playSink();
    spawnParticles(new THREE.Vector3(ship.x, 2.5, ship.z), 14, 0x3b3d42, [3, 8], [0.8, 1.5], 2.5, [0.9, 1.8]);
    spawnParticles(new THREE.Vector3(ship.x, 2.0, ship.z), 10, 0xff7b29, [2, 6], [0.4, 0.8], 1, [0.6, 1.2]);

    if (ship.team === 'pirate') {
      spawnSalvageCrate(ship.x, ship.z);
      const bountyWorth = ship.isBoss ? 2 : 1;
      state.unclaimedBounties += bountyWorth;
      if (!ship.isConvoyRaider) {
        state.bountySunk += 1;
      }
      if (state.bountySunk >= state.bountyTarget) {
        state.contractComplete = true;
        showToast(`ALL ${state.bountyTarget} PIRATES SUNK! RETURN TO PORT ROYAL TO CLAIM!`, 3200);
      } else if (ship.isBoss) {
        showToast(`DREAD PIRATE BRIG SUNK! (2x BOUNTY AT PORT ROYAL)`, 2600);
      } else {
        showToast(`PIRATE SUNK! (${state.bountySunk}/${state.bountyTarget}) • CLAIM AT PORT ROYAL`, 2200);
      }
    } else if (ship.team === 'merchant') {
      showToast('MERCHANT CONVOY SUNK! ESCORT FAILED', 2800);
    } else if (ship.team === 'player' && !state.gameOver) {
      state.gameOver = true;
      setTimeout(() => {
        overlayBadgeEl.textContent = 'DEFEAT';
        overlayTitleEl.textContent = 'SHIP SUNK';
        overlayDescEl.textContent = 'Your flagship was lost to the pirate raiders. Refit at Port Royal and sail again!';
        overlayBtnEl.textContent = 'REFIT AT PORT ROYAL';
        overlayEl.classList.remove('hidden');
      }, 1100);
    }
  }
}

// ============================================================================
// SHIP KINEMATICS, ANIMATIONS & AI
// ============================================================================
function stepShip(ship, dt, desiredTurn, speedMul = 1.0) {
  if (ship.sinking) {
    ship.sinkTimer += dt;
    ship.root.position.y -= dt * 2.2;
    ship.visual.rotation.z += dt * 0.55;
    ship.visual.rotation.x += dt * 0.25;
    if (ship.hpBar) ship.hpBar.group.visible = false;
    return;
  }

  ship.steerInput = THREE.MathUtils.lerp(ship.steerInput, desiredTurn, Math.min(1, dt * 8));
  ship.yaw = normalizeAngle(ship.yaw - ship.steerInput * ship.turnRate * dt);

  const windFactor = getWindFactor(ship.yaw);
  const targetSpeed = ship.maxSpeed * windFactor * speedMul;
  ship.speed = THREE.MathUtils.lerp(ship.speed, targetSpeed, Math.min(1, dt * 3.5));

  const fwdX = -Math.sin(ship.yaw);
  const fwdZ = -Math.cos(ship.yaw);
  ship.x += fwdX * ship.speed * dt;
  ship.z += fwdZ * ship.speed * dt;

  // Soft arena boundary steering pushback
  const distOrigin = Math.hypot(ship.x, ship.z);
  if (distOrigin > ARENA_RADIUS) {
    const pull = (distOrigin - ARENA_RADIUS) / distOrigin;
    ship.x -= ship.x * pull;
    ship.z -= ship.z * pull;
  }

  // Island collision push-out
  for (const isl of state.islands) {
    const dx = ship.x - isl.x;
    const dz = ship.z - isl.z;
    const d = Math.hypot(dx, dz);
    const minD = isl.radius + ship.radius;
    if (d < minD && d > 0.001) {
      const push = minD - d;
      ship.x += (dx / d) * push;
      ship.z += (dz / d) * push;
    }
  }

  // Waterline wave bobbing + banking into turns!
  const waveY = getWaveHeight(ship.x, ship.z, state.time);
  ship.root.position.set(ship.x, waveY * 0.72, ship.z);
  ship.root.rotation.y = ship.yaw;

  const bankRoll = -ship.steerInput * 0.14;
  const waveRoll = Math.sin(state.time * 2.1 + ship.aiPhase) * 0.045;
  const wavePitch = Math.cos(state.time * 1.7 + ship.aiPhase) * 0.035;
  ship.visual.rotation.z = THREE.MathUtils.lerp(ship.visual.rotation.z, bankRoll + waveRoll, Math.min(1, dt * 6));
  ship.visual.rotation.x = THREE.MathUtils.lerp(ship.visual.rotation.x, wavePitch, Math.min(1, dt * 6));

  // Animate Blender child parts: Rudder, Sails, Flag!
  if (ship.rudder) {
    ship.rudder.rotation.y = THREE.MathUtils.lerp(ship.rudder.rotation.y, ship.steerInput * 0.6, Math.min(1, dt * 10));
  }
  if (ship.sails) {
    const billow = 0.92 + windFactor * 0.14 + Math.sin(state.time * 3.4 + ship.aiPhase) * 0.04 + (speedMul > 1.2 ? 0.14 : 0);
    ship.sails.scale.x = THREE.MathUtils.lerp(ship.sails.scale.x, 1.0, Math.min(1, dt * 6));
    ship.sails.scale.y = THREE.MathUtils.lerp(ship.sails.scale.y, 1.0, Math.min(1, dt * 6));
    ship.sails.scale.z = THREE.MathUtils.lerp(ship.sails.scale.z, billow, Math.min(1, dt * 6));
  }
  if (ship.flag) {
    ship.flag.rotation.y = Math.sin(state.time * 7.5 + ship.aiPhase) * 0.22;
  }

  // Wake emission
  ship.wakeTimer -= dt;
  if (ship.wakeTimer <= 0 && ship.speed > 4) {
    spawnWake(ship);
    ship.wakeTimer = 0.18;
  }

  // Reload timers
  ship.portCooldown = Math.max(0, ship.portCooldown - dt);
  ship.starboardCooldown = Math.max(0, ship.starboardCooldown - dt);

  // Hit flash visual feedback
  if (ship.hitFlash > 0) {
    ship.hitFlash = Math.max(0, ship.hitFlash - dt);
    ship.visual.scale.setScalar(ship.baseScale * (1.0 + ship.hitFlash * 0.25));
  }

  // Billboard health bar toward camera
  if (ship.hpBar) {
    ship.hpBar.group.quaternion.copy(camera.quaternion);
    ship.hpBar.fill.scale.x = Math.max(0.001, ship.hp / ship.maxHp);
  }
}

function steerTowardPoint(ship, tx, tz) {
  const dx = tx - ship.x;
  const dz = tz - ship.z;
  // Forward is (-sin(yaw), -cos(yaw)), so desired yaw = atan2(-dx, -dz)
  const targetYaw = Math.atan2(-dx, -dz);
  const err = normalizeAngle(targetYaw - ship.yaw);
  // Note: yaw decreases with positive steerInput, so negate err
  return THREE.MathUtils.clamp(-err * 1.8, -1, 1);
}

function updatePlayer(dt) {
  const p = state.player;
  if (!p) return;
  if (state.docked) return;

  if (p.arcs) {
    p.arcs.port.mesh.visible = true;
    p.arcs.starboard.mesh.visible = true;
  }

  let desiredTurn = 0;
  if (input.joyActive && Math.hypot(input.joyX, input.joyY) > 0.12) {
    // Drag-to-steer toward desired screen heading!
    // Screen right (+joyX) -> +X, screen up (-joyY) -> -Z
    const targetYaw = Math.atan2(-input.joyX, -input.joyY);
    const err = normalizeAngle(targetYaw - p.yaw);
    desiredTurn = THREE.MathUtils.clamp(-err * 2.2, -1, 1);
  } else {
    if (input.keys['KeyA'] || input.keys['ArrowLeft']) desiredTurn -= 1;
    if (input.keys['KeyD'] || input.keys['ArrowRight']) desiredTurn += 1;
  }

  const speedMul = state.skills.fullsail.active > 0 ? 1.55 : 1.0;
  stepShip(p, dt, desiredTurn, speedMul);

  if (!p.alive) return;

  // Check broadside arcs & auto-fire when pirates enter!
  let portHasTarget = false;
  let starboardHasTarget = false;

  for (const enemy of state.pirates) {
    if (!enemy.alive) continue;
    if (isTargetInBroadside(p, enemy, -1)) portHasTarget = true;
    if (isTargetInBroadside(p, enemy, 1)) starboardHasTarget = true;
  }

  if (p.arcs) {
    p.arcs.port.fillMat.opacity = portHasTarget ? 0.36 : 0.16;
    p.arcs.port.fillMat.color.setHex(portHasTarget ? 0xffd25a : 0xe4e88a);
    p.arcs.starboard.fillMat.opacity = starboardHasTarget ? 0.36 : 0.16;
    p.arcs.starboard.fillMat.color.setHex(starboardHasTarget ? 0xffd25a : 0xe4e88a);
  }

  if (portHasTarget && p.portCooldown <= 0) {
    fireBroadside(p, -1, false);
    p.portCooldown = 2.05;
  }
  if (starboardHasTarget && p.starboardCooldown <= 0) {
    fireBroadside(p, 1, false);
    p.starboardCooldown = 2.05;
  }
}

function updateEscort(dt) {
  const e = state.escort;
  const p = state.player;
  if (!e) return;
  if (!e.alive) {
    stepShip(e, dt, 0, 0);
    return;
  }

  // Formation target based on fleet stance
  const fwdX = -Math.sin(p.yaw);
  const fwdZ = -Math.cos(p.yaw);
  const sideX = Math.cos(p.yaw);
  const sideZ = -Math.sin(p.yaw);

  let tx, tz;
  if (state.stance === 'LINE') {
    tx = p.x - fwdX * 14 - sideX * 6;
    tz = p.z - fwdZ * 14 - sideZ * 6;
  } else {
    // PROTECT: orbit tightly around player
    const orbitA = state.time * 0.9;
    tx = p.x + Math.cos(orbitA) * 14;
    tz = p.z + Math.sin(orbitA) * 14;
  }

  const turn = steerTowardPoint(e, tx, tz);
  stepShip(e, dt, turn, 1.0);

  // Escort auto-fires at pirates in its broadsides
  for (const enemy of state.pirates) {
    if (!enemy.alive) continue;
    if (isTargetInBroadside(e, enemy, -1) && e.portCooldown <= 0) {
      fireBroadside(e, -1, false);
      e.portCooldown = 2.4;
    }
    if (isTargetInBroadside(e, enemy, 1) && e.starboardCooldown <= 0) {
      fireBroadside(e, 1, false);
      e.starboardCooldown = 2.4;
    }
  }
}

function updatePirates(dt) {
  const target = state.player;
  for (const pir of state.pirates) {
    if (!pir.alive) {
      stepShip(pir, dt, 0, 0);
      continue;
    }

    // Convoy raiders prioritize attacking the Merchant Ship if it's alive!
    const focusTarget = (pir.isConvoyRaider && state.merchant && state.merchant.alive) ? state.merchant : target;
    const dx = focusTarget.x - pir.x;
    const dz = focusTarget.z - pir.z;
    const dist = Math.hypot(dx, dz);

    // Open-world patrol vs engage state transitions
    if (pir.aiState === 'PATROL' && dist < PIRATE_AGGRO_RANGE && focusTarget.alive) {
      pir.aiState = 'ENGAGE';
      showToast(pir.isBoss ? 'DREAD PIRATE BRIG SPOTTED!' : 'PIRATE SAILS SPOTTED — MAN THE CANNONS!', 2000);
    } else if (pir.aiState === 'ENGAGE' && !pir.isConvoyRaider && dist > PIRATE_DISENGAGE_RANGE) {
      pir.aiState = 'PATROL';
    }

    let tx, tz, speedMul;
    if (pir.aiState === 'PATROL') {
      const pAng = state.time * 0.22 * pir.aiOrbitDir + pir.aiPhase;
      tx = pir.patrolCenterX + Math.cos(pAng) * pir.patrolRadius;
      tz = pir.patrolCenterZ + Math.sin(pAng) * pir.patrolRadius;
      speedMul = 0.65;
    } else {
      tx = focusTarget.x;
      tz = focusTarget.z;
      speedMul = 1.0;
      if (dist < 34 && dist > 1) {
        const nx = dx / dist;
        const nz = dz / dist;
        const tanX = -nz * pir.aiOrbitDir;
        const tanZ = nx * pir.aiOrbitDir;
        tx = pir.x + tanX * 24 + (dist < 20 ? -nx * 14 : nx * 6);
        tz = pir.z + tanZ * 24 + (dist < 20 ? -nz * 14 : nz * 6);
      }
    }

    // Island avoidance steering
    for (const isl of state.islands) {
      const ix = pir.x - isl.x;
      const iz = pir.z - isl.z;
      const id = Math.hypot(ix, iz);
      if (id < isl.radius + 16 && id > 0.1) {
        tx += (ix / id) * 32;
        tz += (iz / id) * 32;
      }
    }

    const turn = steerTowardPoint(pir, tx, tz);
    stepShip(pir, dt, turn, speedMul);

    // Only fire when engaged!
    if (pir.aiState === 'ENGAGE') {
      const targets = [state.player, state.escort, state.merchant].filter((s) => s && s.alive);
      for (const t of targets) {
        if (isTargetInBroadside(pir, t, -1) && pir.portCooldown <= 0) {
          fireBroadside(pir, -1, false);
          pir.portCooldown = 3.2;
        }
        if (isTargetInBroadside(pir, t, 1) && pir.starboardCooldown <= 0) {
          fireBroadside(pir, 1, false);
          pir.starboardCooldown = 3.2;
        }
      }
    }
  }
}

// ============================================================================
// PROJECTILES, PARTICLES & WAKES UPDATE
// ============================================================================
function updateProjectiles(dt) {
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const b = state.projectiles[i];
    b.life -= dt;
    b.vy -= 14.5 * dt;
    b.mesh.position.x += b.vx * dt;
    b.mesh.position.y += b.vy * dt;
    b.mesh.position.z += b.vz * dt;

    let remove = false;

    // Check ship hits
    const targets = b.team === 'pirate'
      ? [state.player, state.escort, state.merchant].filter((s) => s && s.alive)
      : state.pirates.filter((s) => s.alive);

    for (const ship of targets) {
      const dx = b.mesh.position.x - ship.x;
      const dz = b.mesh.position.z - ship.z;
      if (Math.hypot(dx, dz) < ship.radius + 0.6 && b.mesh.position.y < 5.2 && b.mesh.position.y > -0.5) {
        damageShip(ship, b.dmg, b.mesh.position.clone());
        remove = true;
        break;
      }
    }

    // Water splash if it hits the ocean
    if (!remove && b.mesh.position.y <= 0.15) {
      sfx.playSplash();
      spawnParticles(
        new THREE.Vector3(b.mesh.position.x, 0.25, b.mesh.position.z),
        6,
        0xeaf9ff,
        [2.0, 5.5],
        [0.35, 0.65],
        -13,
        [0.35, 0.75]
      );
      remove = true;
    }

    if (remove || b.life <= 0) {
      scene.remove(b.mesh);
      state.projectiles.splice(i, 1);
    }
  }
}

function updateParticlesAndWakes(dt) {
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.life -= dt;
    p.vy += p.gravity * dt;
    p.mesh.position.x += p.vx * dt;
    p.mesh.position.y += p.vy * dt;
    p.mesh.position.z += p.vz * dt;
    p.mesh.rotation.x += dt * 3;
    p.mesh.rotation.y += dt * 2;
    const t = Math.max(0, p.life / p.maxLife);
    p.mat.opacity = t * 0.9;
    p.mesh.scale.multiplyScalar(1 + p.grow * dt * 0.5);
    if (p.life <= 0) {
      scene.remove(p.mesh);
      p.mat.dispose();
      state.particles.splice(i, 1);
    }
  }

  for (let i = state.wakes.length - 1; i >= 0; i--) {
    const w = state.wakes[i];
    w.life -= dt;
    w.mesh.position.x += w.vx * dt;
    w.mesh.position.z += w.vz * dt;
    const t = Math.max(0, w.life / w.maxLife);
    w.mat.opacity = t * 0.58;
    const sc = w.baseScale * (1 + (1 - t) * 1.15);
    w.mesh.scale.set(sc, 1, sc);
    if (w.life <= 0) {
      scene.remove(w.mesh);
      w.mat.dispose();
      state.wakes.splice(i, 1);
    }
  }
}

// ============================================================================
// HUD & CAMERA UPDATE
// ============================================================================
function updateHUD() {
  const cls = SHIP_CLASSES[state.rankIdx];
  rankLabelEl.textContent = `${cls.rank} • ${cls.name}`;
  xpBarFillEl.style.width = `${Math.min(100, Math.max(10, state.xp))}%`;

  const aliveAllies = (state.player?.alive ? 1 : 0) + (state.escort?.alive ? 1 : 0);
  fleetValEl.textContent = `${aliveAllies}/2`;
  bountyValEl.textContent = state.contractComplete
    ? 'CLAIM AT PORT'
    : `${state.bountySunk}/${state.bountyTarget} SUNK`;
  goldBadgeEl.textContent = `🪙 ${state.gold}`;

  if (state.unclaimedBounties > 0) {
    harborPromptEl.classList.remove('hidden');
    harborPromptEl.textContent = state.contractComplete
      ? '⚓ RETURN TO PORT ROYAL TO CLAIM BOUNTY!'
      : `⚓ PORT ROYAL: ${state.unclaimedBounties} REWARD${state.unclaimedBounties > 1 ? 'S' : ''} READY`;
  } else {
    harborPromptEl.classList.add('hidden');
  }

  if (state.player) {
    const hpPct = (state.player.hp / state.player.maxHp) * 100;
    playerHpFillEl.style.width = `${hpPct}%`;
    if (hpPct < 30) {
      playerHpFillEl.style.background = 'linear-gradient(90deg, #d93b30, #ff6b57)';
    } else if (hpPct < 60) {
      playerHpFillEl.style.background = 'linear-gradient(90deg, #e0a32b, #ffd35c)';
    } else {
      playerHpFillEl.style.background = 'linear-gradient(90deg, #3ac96c, #6ef08f)';
    }

    const wf = getWindFactor(state.player.yaw);
    if (wf > 1.12) {
      windStatusEl.textContent = 'WIND: TAILWIND +';
      windStatusEl.style.color = '#8ff5b0';
    } else if (wf < 0.88) {
      windStatusEl.textContent = 'WIND: HEADWIND -';
      windStatusEl.style.color = '#ffad99';
    } else {
      windStatusEl.textContent = 'WIND: CROSSWIND';
      windStatusEl.style.color = '#d6effc';
    }
  }

  // Wind compass needle rotation (CSS 0deg = North)
  const windDeg = THREE.MathUtils.radToDeg(-state.windAngle);
  windNeedleEl.style.transform = `translate(-50%, -50%) rotate(${windDeg}deg)`;

  // Skill cooldown masks
  const skillMap = [
    ['fullsail', btnFullSail, cdFullSail],
    ['repair', btnRepair, cdRepair],
    ['grapeshot', btnGrapeShot, cdGrapeShot],
  ];
  for (const [key, btn, mask] of skillMap) {
    const sk = state.skills[key];
    if (sk.cd > 0) {
      btn.disabled = true;
      btn.classList.remove('ready');
      mask.style.height = `${(sk.cd / sk.maxCd) * 100}%`;
      mask.textContent = `${Math.ceil(sk.cd)}`;
    } else {
      btn.disabled = false;
      btn.classList.add('ready');
      mask.style.height = '0%';
      mask.textContent = '';
    }
  }
}

const camTarget = new THREE.Vector3();
function updateCamera(dt) {
  if (!state.player) return;
  const cls = SHIP_CLASSES[state.rankIdx];
  // Zoom in gently when moored at Port Royal to show off the docks, fort & lighthouse!
  const zoomMul = state.docked ? 0.78 : 1.0;
  const desiredPos = new THREE.Vector3(
    state.player.x + 10,
    cls.camHeight * zoomMul,
    state.player.z + cls.camDist * zoomMul
  );
  camera.position.lerp(desiredPos, Math.min(1, dt * 4.0));
  const lookZ = state.docked ? state.player.z + 4 : state.player.z - 6;
  camTarget.lerp(new THREE.Vector3(state.player.x, 1.5, lookZ), Math.min(1, dt * 5.0));
  camera.lookAt(camTarget);

  // Keep directional sun shadow frustum centered on player
  sunLight.position.set(state.player.x + 42, 76, state.player.z + 32);
  sunLight.target.position.set(state.player.x, 0, state.player.z);
}

// ============================================================================
// MAIN LOOP
// ============================================================================
let lastTs = performance.now();

function drawRadar() {
  const p = state.player;
  if (!p) return;

  const w = radarCanvas.width;
  const h = radarCanvas.height;
  const cx = w / 2;
  const cy = h / 2;
  const maxR = w / 2 - 4;
  const radarRange = 230; // world units visible to radar edge
  const scale = maxR / radarRange;

  radarCtx.clearRect(0, 0, w, h);

  // Subtle range rings & crosshairs
  radarCtx.strokeStyle = 'rgba(170, 220, 240, 0.18)';
  radarCtx.lineWidth = 1;
  radarCtx.beginPath();
  radarCtx.arc(cx, cy, maxR * 0.5, 0, Math.PI * 2);
  radarCtx.moveTo(cx - maxR, cy);
  radarCtx.lineTo(cx + maxR, cy);
  radarCtx.moveTo(cx, cy - maxR);
  radarCtx.lineTo(cx, cy + maxR);
  radarCtx.stroke();

  // Islands (green/sand blobs)
  let nearestRegion = 'OPEN SEA';
  let nearestDist = 75;
  for (const isl of state.islands) {
    const dx = isl.x - p.x;
    const dz = isl.z - p.z;
    const d = Math.hypot(dx, dz);
    if (d < nearestDist) {
      nearestDist = d;
      nearestRegion = isl.name;
    }
    if (d > radarRange) continue;
    const rx = cx + dx * scale;
    const ry = cy + dz * scale;
    const ir = Math.max(2.5, isl.radius * scale);
    radarCtx.fillStyle = '#d9c27e';
    radarCtx.beginPath();
    radarCtx.arc(rx, ry, ir + 1, 0, Math.PI * 2);
    radarCtx.fill();
    radarCtx.fillStyle = '#4ea340';
    radarCtx.beginPath();
    radarCtx.arc(rx, ry, ir * 0.72, 0, Math.PI * 2);
    radarCtx.fill();
  }
  regionLabelEl.textContent = nearestRegion;

  // Salvage crates (gold diamonds)
  for (const c of state.crates) {
    const dx = c.x - p.x;
    const dz = c.z - p.z;
    const d = Math.hypot(dx, dz);
    if (d > radarRange) continue;
    const rx = cx + dx * scale;
    const ry = cy + dz * scale;
    radarCtx.fillStyle = '#ffe066';
    radarCtx.fillRect(rx - 2, ry - 2, 4, 4);
  }

  // Escort ship (cyan dot)
  if (state.escort && state.escort.alive) {
    const rx = cx + (state.escort.x - p.x) * scale;
    const ry = cy + (state.escort.z - p.z) * scale;
    radarCtx.fillStyle = '#6cf0ff';
    radarCtx.beginPath();
    radarCtx.arc(rx, ry, 2.5, 0, Math.PI * 2);
    radarCtx.fill();
  }

  // Merchant Convoy blip on radar (bright sky-blue square, clamped to rim!)
  if (state.merchant && state.merchant.alive) {
    let dx = state.merchant.x - p.x;
    let dz = state.merchant.z - p.z;
    const d = Math.hypot(dx, dz);
    if (d > radarRange - 7) {
      dx = (dx / d) * (radarRange - 7);
      dz = (dz / d) * (radarRange - 7);
    }
    const rx = cx + dx * scale;
    const ry = cy + dz * scale;
    radarCtx.fillStyle = '#4dc8ff';
    radarCtx.strokeStyle = '#fff5c2';
    radarCtx.lineWidth = 1.3;
    radarCtx.fillRect(rx - 3.5, ry - 3.5, 7, 7);
    radarCtx.strokeRect(rx - 3.5, ry - 3.5, 7, 7);
  }

  // Pirate patrols (red blips — larger gold-rimmed blip for Pirate Brig Boss!)
  for (const pir of state.pirates) {
    if (!pir.alive) continue;
    let dx = pir.x - p.x;
    let dz = pir.z - p.z;
    const d = Math.hypot(dx, dz);
    const clamped = d > radarRange - 8;
    if (clamped) {
      dx = (dx / d) * (radarRange - 8);
      dz = (dz / d) * (radarRange - 8);
    }
    const rx = cx + dx * scale;
    const ry = cy + dz * scale;
    radarCtx.fillStyle = pir.aiState === 'ENGAGE' ? '#ff4438' : '#ff8a5c';
    radarCtx.beginPath();
    radarCtx.arc(rx, ry, pir.isBoss ? 4.4 : (clamped ? 2.6 : 3.4), 0, Math.PI * 2);
    radarCtx.fill();
    if (pir.isBoss) {
      radarCtx.strokeStyle = '#ffd85c';
      radarCtx.lineWidth = 1.4;
      radarCtx.stroke();
    }
    if (pir.aiState === 'ENGAGE') {
      radarCtx.strokeStyle = 'rgba(255, 80, 60, 0.75)';
      radarCtx.lineWidth = 1.2;
      radarCtx.beginPath();
      radarCtx.arc(rx, ry, 5.5, 0, Math.PI * 2);
      radarCtx.stroke();
    }
  }

  // Port Royal Harbor Golden Beacon on Radar (clamped to rim so you can always sail home!)
  if (state.harbor) {
    let dx = state.harbor.dockX - p.x;
    let dz = state.harbor.dockZ - p.z;
    const d = Math.hypot(dx, dz);
    const clamped = d > radarRange - 7;
    if (clamped) {
      dx = (dx / d) * (radarRange - 7);
      dz = (dz / d) * (radarRange - 7);
    }
    const rx = cx + dx * scale;
    const ry = cy + dz * scale;
    radarCtx.fillStyle = state.unclaimedBounties > 0 ? '#ffe066' : '#8be2ff';
    radarCtx.strokeStyle = '#142636';
    radarCtx.lineWidth = 1.2;
    radarCtx.beginPath();
    radarCtx.arc(rx, ry, state.unclaimedBounties > 0 ? 4.4 : 3.6, 0, Math.PI * 2);
    radarCtx.fill();
    radarCtx.stroke();
  }

  // Player flagship directional arrow at center
  radarCtx.save();
  radarCtx.translate(cx, cy);
  radarCtx.rotate(-p.yaw);
  radarCtx.fillStyle = '#fff5c2';
  radarCtx.beginPath();
  radarCtx.moveTo(0, -5.5);
  radarCtx.lineTo(3.8, 4.2);
  radarCtx.lineTo(0, 2.2);
  radarCtx.lineTo(-3.8, 4.2);
  radarCtx.closePath();
  radarCtx.fill();
  radarCtx.restore();
}

function animate(ts) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  state.time += dt;

  // Gently shift wind direction every ~28s
  state.windChangeTimer -= dt;
  if (state.windChangeTimer <= 0) {
    state.windAngle = normalizeAngle(state.windAngle + (Math.random() - 0.5) * 1.4);
    state.windChangeTimer = 28;
  }

  // Skill timers
  for (const key of Object.keys(state.skills)) {
    const sk = state.skills[key];
    if (sk.cd > 0) sk.cd = Math.max(0, sk.cd - dt);
    if (sk.active > 0) sk.active = Math.max(0, sk.active - dt);
  }

  updateOcean(state.time);

  if (state.running && !state.shopOpen) {
    updatePlayer(dt);
    updateEscort(dt);
    updateMerchant(dt);
    updatePirates(dt);
    updateHarborDock(dt);
    updateSalvageCrates(dt);
    updateProjectiles(dt);
    updateParticlesAndWakes(dt);
    updateCamera(dt);
    updateHUD();
    drawRadar();
  }

  renderer.render(scene, camera);
}

// ============================================================================
// BOOTSTRAP
// ============================================================================
async function init() {
  showToast('LOADING 3D FLEET...', 5000);
  try {
    const [navalSloop, navalBrig, navalFrigate, shipOfTheLine, pirateSloop, pirateBrig, merchantShip, island, portRoyal] = await Promise.all([
      loadGLB('/models/naval_sloop.glb'),
      loadGLB('/models/naval_brig.glb'),
      loadGLB('/models/naval_frigate.glb'),
      loadGLB('/models/ship_of_the_line.glb'),
      loadGLB('/models/pirate_sloop.glb'),
      loadGLB('/models/pirate_brig.glb'),
      loadGLB('/models/merchant_ship.glb'),
      loadGLB('/models/tropical_island.glb'),
      loadGLB('/models/port_royal_harbor.glb'),
    ]);
    assets.navalSloop = navalSloop;
    assets.navalBrig = navalBrig;
    assets.navalFrigate = navalFrigate;
    assets.shipOfTheLine = shipOfTheLine;
    assets.pirateSloop = pirateSloop;
    assets.pirateBrig = pirateBrig;
    assets.merchantShip = merchantShip;
    assets.island = island;
    assets.portRoyal = portRoyal;

    buildIslands();
    startWave(1);
    requestAnimationFrame(animate);
  } catch (err) {
    console.error('Failed to load GLB models:', err);
    showToast('ERROR LOADING MODELS (CHECK CONSOLE)', 10000);
  }
}

init();
