import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { sfx } from './audio.js';
import {
  CONTRACT_TYPES,
  advanceContractProgress,
  cloneOfferAsActive,
  generateContractBoard,
  getContractIcon,
  sanitizeSavedContract,
} from './contracts.js';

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
const contractTrackerEl = document.getElementById('contract-tracker');
const ctTitleEl = document.getElementById('ct-title');
const ctCountEl = document.getElementById('ct-count');
const ctObjectiveEl = document.getElementById('ct-objective');
const ctBarFillEl = document.getElementById('ct-bar-fill');
const dockBarEl = document.getElementById('dock-bar');
const dockClaimBtn = document.getElementById('dock-claim-btn');
const drydockBtn = document.getElementById('drydock-btn');
const dawnBtn = document.getElementById('dawn-btn');
const castoffBtn = document.getElementById('castoff-btn');
const timeBadgeEl = document.getElementById('time-badge');
const settingsBtn = document.getElementById('settings-btn');
const muteBtn = document.getElementById('mute-btn');
const bossBannerEl = document.getElementById('boss-banner');
const bossNameEl = document.getElementById('boss-name');
const bossClassEl = document.getElementById('boss-class');
const bossHpFillEl = document.getElementById('boss-hp-fill');
const radarBtn = document.getElementById('radar-btn');
const mapOverlayEl = document.getElementById('map-overlay');
const worldMapCanvas = document.getElementById('world-map-canvas');
const worldMapCtx = worldMapCanvas.getContext('2d');
const mapCloseBtn = document.getElementById('map-close-btn');
const settingsOverlayEl = document.getElementById('settings-overlay');
const setMusicBtn = document.getElementById('set-music-btn');
const setMusicVal = document.getElementById('set-music-val');
const setSfxBtn = document.getElementById('set-sfx-btn');
const setSfxVal = document.getElementById('set-sfx-val');
const setGfxBtn = document.getElementById('set-gfx-btn');
const setGfxVal = document.getElementById('set-gfx-val');
const settingsCloseBtn = document.getElementById('settings-close-btn');
const upgEscortBtn = document.getElementById('upg-escort');
const upgEscortSub = document.getElementById('upg-escort-sub');
const upgEscortCost = document.getElementById('upg-escort-cost');
const streakPillEl = document.getElementById('streak-pill');
const statsGridEl = document.getElementById('stats-grid');
const medalsRowEl = document.getElementById('medals-row');
const btnStanceHunt = document.getElementById('stance-hunt');
const shopOverlayEl = document.getElementById('shop-overlay');
const shopShipHeadingEl = document.getElementById('shop-ship-heading');
const shopGoldEl = document.getElementById('shop-gold');
const promoCardEl = document.getElementById('promo-card');
const promoRankNameEl = document.getElementById('promo-rank-name');
const promoStatsEl = document.getElementById('promo-stats');
const promoXpReqEl = document.getElementById('promo-xp-req');
const promoGoldReqEl = document.getElementById('promo-gold-req');
const btnPromote = document.getElementById('btn-promote');
const contractsCompletedBadgeEl = document.getElementById('contracts-completed-badge');
const activeContractCardEl = document.getElementById('active-contract-card');
const acStatusPillEl = document.getElementById('ac-status-pill');
const acRewardEl = document.getElementById('ac-reward');
const acTitleEl = document.getElementById('ac-title');
const acObjectiveEl = document.getElementById('ac-objective');
const acProgressFillEl = document.getElementById('ac-progress-fill');
const btnClaimContract = document.getElementById('btn-claim-contract');
const btnAbandonContract = document.getElementById('btn-abandon-contract');
const contractBoardListEl = document.getElementById('contract-board-list');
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
const careerOverlayEl = document.getElementById('career-overlay');
const careerListEl = document.getElementById('career-list');
const careerCloseBtn = document.getElementById('career-close-btn');
const careerResetBtn = document.getElementById('career-reset-btn');
const playerHpFillEl = document.getElementById('player-hp-fill');
const toastEl = document.getElementById('toast-banner');
const radarCanvas = document.getElementById('radar-canvas');
const radarCtx = radarCanvas.getContext('2d');
const regionLabelEl = document.getElementById('region-label');

const indPirateEl = document.getElementById('ind-pirate');
const indPirateArrowEl = indPirateEl.querySelector('.edge-ind-arrow-wrap');
const indPirateLabelEl = document.getElementById('ind-pirate-label');
const indMerchantEl = document.getElementById('ind-merchant');
const indMerchantArrowEl = indMerchantEl.querySelector('.edge-ind-arrow-wrap');
const indMerchantLabelEl = document.getElementById('ind-merchant-label');
const indPortEl = document.getElementById('ind-port');
const indPortArrowEl = indPortEl.querySelector('.edge-ind-arrow-wrap');
const indPortLabelEl = document.getElementById('ind-port-label');

const broadsideHudEl = document.getElementById('broadside-hud');
const bsPortEl = document.getElementById('bs-port');
const bsPortFillEl = document.getElementById('bs-port-fill');
const bsStbdEl = document.getElementById('bs-stbd');
const bsStbdFillEl = document.getElementById('bs-stbd-fill');

const wheelLayer = document.getElementById('wheel-layer');
const wheelZone = document.getElementById('wheel-zone');
const wheelSvg = document.getElementById('wheel-svg');
const wheelKnob = document.getElementById('wheel-knob');

const btnStanceLine = document.getElementById('stance-line');
const btnStanceProtect = document.getElementById('stance-protect');

const btnFullSail = document.getElementById('skill-fullsail');
const btnRepair = document.getElementById('skill-repair');
const btnGrapeShot = document.getElementById('skill-grapeshot');
const btnChainShot = document.getElementById('skill-chainshot');
const cdFullSail = document.getElementById('cd-fullsail');
const cdRepair = document.getElementById('cd-repair');
const cdGrapeShot = document.getElementById('cd-grapeshot');
const cdChainShot = document.getElementById('cd-chainshot');

const damagePopupsEl = document.getElementById('damage-popups');
const rainOverlayEl = document.getElementById('rain-overlay');
const titleOverlayEl = document.getElementById('title-overlay');
const factionBritishBtn = document.getElementById('faction-british');
const factionSpanishBtn = document.getElementById('faction-spanish');
const titleStartBtn = document.getElementById('title-start-btn');

const pauseOverlayEl = document.getElementById('pause-overlay');
const pauseDescEl = document.getElementById('pause-desc');
const pauseResumeBtn = document.getElementById('pause-resume-btn');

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
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x46b3cc);
scene.fog = new THREE.Fog(0x69cce0, 145, 335);

const camera = new THREE.PerspectiveCamera(42, 9 / 19.2, 1, 520);

// Warm sunlit miniature Caribbean lighting
const hemiLight = new THREE.HemisphereLight(0xecfbff, 0x16556e, 0.98);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xffefc7, 1.95);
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

let shellWidth = 390;
let shellHeight = 844;
const cachedSafeInsets = { top: 0, right: 0, bottom: 0, left: 0 };

function refreshSafeInsets() {
  if (!wheelLayer) return;
  const cs = window.getComputedStyle(wheelLayer);
  cachedSafeInsets.top = parseFloat(cs.paddingTop) || 0;
  cachedSafeInsets.right = parseFloat(cs.paddingRight) || 0;
  cachedSafeInsets.bottom = parseFloat(cs.paddingBottom) || 0;
  cachedSafeInsets.left = parseFloat(cs.paddingLeft) || 0;
}

function resize() {
  const rect = phoneShell.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  shellWidth = rect.width;
  shellHeight = rect.height;
  refreshSafeInsets();
  renderer.setSize(rect.width, rect.height, false);
  camera.aspect = rect.width / rect.height;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', resize);
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', resize);
}
if (typeof ResizeObserver !== 'undefined') {
  new ResizeObserver(resize).observe(phoneShell);
}
resize();

// ============================================================================
// FACETED LOW-POLY TURQUOISE OCEAN (OPEN CARIBBEAN SEA)
// ============================================================================
const OCEAN_SIZE = 1160;
const OCEAN_SEGS = 164;
const OCEAN_CELL_SIZE = OCEAN_SIZE / OCEAN_SEGS;
const OCEAN_HALF = OCEAN_SIZE * 0.5;
const rawOceanGeo = new THREE.PlaneGeometry(OCEAN_SIZE, OCEAN_SIZE, OCEAN_SEGS, OCEAN_SEGS);
rawOceanGeo.rotateX(-Math.PI / 2);

// Apply organic X/Z jitter (~30% of cell width) to interior vertices so grid seams disappear
const rawPos = rawOceanGeo.attributes.position;
const jitterSpan = OCEAN_CELL_SIZE * 0.62; // +/- 31% of a single cell
const oceanJitter = new Map();
for (let i = 0; i < rawPos.count; i++) {
  const x = rawPos.getX(i);
  const z = rawPos.getZ(i);
  // Keep outer boundary vertices aligned
  if (Math.abs(x) >= OCEAN_HALF - 0.5 || Math.abs(z) >= OCEAN_HALF - 0.5) continue;
  const key = `${Math.round(x * 10)},${Math.round(z * 10)}`;
  if (!oceanJitter.has(key)) {
    oceanJitter.set(key, [(Math.random() - 0.5) * jitterSpan, (Math.random() - 0.5) * jitterSpan]);
  }
  const [jx, jz] = oceanJitter.get(key);
  rawPos.setX(i, x + jx);
  rawPos.setZ(i, z + jz);
}

// Convert to non-indexed for razor-sharp flat-shaded triangles
const oceanGeo = rawOceanGeo.toNonIndexed();
rawOceanGeo.dispose();
const oceanPos = oceanGeo.attributes.position;
const oceanColors = new Float32Array(oceanPos.count * 3);

// Per-triangle turquoise-to-lagoon ocean palette (re-baked around coastlines in buildIslands)
const cAbyss = new THREE.Color(0x136386);
const cDeep = new THREE.Color(0x1b7a9c);
const cMid = new THREE.Color(0x2694b4);
const cBright = new THREE.Color(0x37b2ca);
const cLagoon = new THREE.Color(0x4fd5cb);
const cShoal = new THREE.Color(0x82eae0);
const tmpCol = new THREE.Color();

function hashTri(triIdx, salt) {
  const x = Math.sin(triIdx * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function bakeOceanDepthColors(lagoonZones = []) {
  for (let i = 0; i < oceanPos.count; i += 3) {
    const triIdx = i / 3;
    const cx = (oceanPos.getX(i) + oceanPos.getX(i + 1) + oceanPos.getX(i + 2)) / 3;
    const cz = (oceanPos.getZ(i) + oceanPos.getZ(i + 1) + oceanPos.getZ(i + 2)) / 3;

    const t1 = hashTri(triIdx, 1.0);
    const t2 = hashTri(triIdx, 2.0);
    tmpCol.copy(t1 < 0.5 ? cDeep : cMid).lerp(cBright, t2 * 0.45);

    // Gently deepen outer open-sea horizons for richer Caribbean depth grading
    const openSeaT = THREE.MathUtils.smoothstep(Math.hypot(cx, cz), 150, 380);
    if (openSeaT > 0) {
      tmpCol.lerp(cAbyss, openSeaT * 0.42);
    }

    // Luminous aquamarine shallows around Port Royal bay & tropical islands
    if (lagoonZones.length > 0) {
      let minEdge = Infinity;
      for (let s = 0; s < lagoonZones.length; s++) {
        const zc = lagoonZones[s];
        const edge = Math.hypot(cx - zc.x, cz - zc.z) - zc.radius;
        if (edge < minEdge) minEdge = edge;
      }
      const lagoonT = 1 - THREE.MathUtils.smoothstep(minEdge, 1.5, 25.0);
      if (lagoonT > 0) {
        tmpCol.lerp(cLagoon, lagoonT * 0.78);
      }
      const shoalT = 1 - THREE.MathUtils.smoothstep(minEdge, -1.5, 7.5);
      if (shoalT > 0) {
        tmpCol.lerp(cShoal, shoalT * 0.45);
      }
    }

    for (let k = 0; k < 3; k++) {
      oceanColors[(i + k) * 3] = tmpCol.r;
      oceanColors[(i + k) * 3 + 1] = tmpCol.g;
      oceanColors[(i + k) * 3 + 2] = tmpCol.b;
    }
  }
  const colorAttr = oceanGeo.attributes.color;
  if (colorAttr) {
    colorAttr.needsUpdate = true;
  } else {
    oceanGeo.setAttribute('color', new THREE.BufferAttribute(oceanColors, 3));
  }
}

bakeOceanDepthColors();
oceanGeo.computeVertexNormals();

const oceanUniforms = {
  uTime: { value: 0 },
};

const oceanMat = new THREE.MeshStandardMaterial({
  vertexColors: true,
  flatShading: true,
  roughness: 0.72,
  metalness: 0.04,
});
oceanMat.onBeforeCompile = (shader) => {
  shader.uniforms.uTime = oceanUniforms.uTime;
  shader.vertexShader = shader.vertexShader
    .replace(
      '#include <common>',
      `#include <common>
uniform float uTime;
varying float vWaveH;`
    )
    .replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
float waveH = sin(position.x * 0.085 + uTime * 1.45) * 0.24 + cos(position.z * 0.095 + uTime * 1.15) * 0.20 + sin((position.x + position.z) * 0.055 - uTime * 0.9) * 0.14;
transformed.y += waveH;
vWaveH = waveH;`
    );
  shader.fragmentShader = shader.fragmentShader
    .replace(
      '#include <common>',
      `#include <common>
varying float vWaveH;`
    )
    .replace(
      '#include <color_fragment>',
      `#include <color_fragment>
float waveCrest = smoothstep(0.20, 0.56, vWaveH);
float waveTrough = 1.0 - smoothstep(-0.50, 0.06, vWaveH);
diffuseColor.rgb *= mix(1.0, 0.93, waveTrough);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.78, 0.96, 0.99), waveCrest * 0.13);`
    );
};
oceanMat.customProgramCacheKey = () => 'pirate-hunter-ocean-waves-v3';

const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
oceanMesh.receiveShadow = true;
scene.add(oceanMesh);

function getWaveHeight(x, z, time) {
  return (
    Math.sin(x * 0.085 + time * 1.45) * 0.24 +
    Math.cos(z * 0.095 + time * 1.15) * 0.20 +
    Math.sin((x + z) * 0.055 - time * 0.9) * 0.14
  );
}

function updateOcean(time) {
  oceanUniforms.uTime.value = time;
}

// ============================================================================
// GAME STATE & CONSTANTS
// ============================================================================
const ARENA_RADIUS = 450;
const PIRATE_AGGRO_RANGE = 78;
const PIRATE_DISENGAGE_RANGE = 140;
const DAY_CYCLE_SECONDS = 180;
const BROADSIDE_HALF_ANGLE = THREE.MathUtils.degToRad(36);
const MAX_REFIT_LEVEL = 3;
const SAVE_KEY = 'pirate_hunter_career_v1';

const SHIP_CLASSES = [
  {
    key: 'navalSloop',
    name: 'SLOOP',
    rank: 'LIEUTENANT',
    maxHp: 140,
    maxSpeed: 13.0,
    turnRate: 1.42,
    cannons: 3,
    chasers: 0,
    escorts: 0,
    promoXp: 240,
    promoGold: 500,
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
    chasers: 1,
    escorts: 1,
    promoXp: 450,
    promoGold: 1100,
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
    chasers: 2,
    escorts: 2,
    promoXp: 750,
    promoGold: 2000,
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
    chasers: 2,
    escorts: 2,
    promoXp: 0,
    promoGold: 0,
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
  activeContract: null,
  contractBoard: [],
  contractsCompleted: 0,
  lastCompletedContractType: null,
  gold: 0,
  xp: 0,
  rankIdx: 0,
  faction: 'british', // 'british' | 'spanish'
  upgrades: { hull: 0, cannons: 0, speed: 0 },
  escortTier: 0, // 0 = Escort Sloops, 1 = Escort Brigs
  streak: 0,
  stats: {
    piratesSunk: 0,
    bossesSunk: 0,
    fortsCaptured: 0,
    crewsRescued: 0,
    townsSaved: 0,
    rakingCrits: 0,
  },
  settings: {
    music: true,
    sfx: true,
    highGfx: true,
  },
  shopOpen: false,
  paused: false,
  docked: false,
  combatMusicTimer: 0,
  stance: 'LINE', // 'LINE' | 'PROTECT'
  windAngle: THREE.MathUtils.degToRad(35),
  windChangeTimer: 28,
  dayTime: 0.14, // 0..1 cycle (0.14 = bright morning, 0.50 = sunset, 0.72 = moonlit night)
  nightFactor: 0,
  squall: { active: false, timer: 55, intensity: 0 },
  player: null,
  escorts: [],
  merchant: null,
  pirates: [],
  islands: [],
  forts: [],
  towns: [],
  traders: [],
  townRaidTimer: 26,
  rescueRafts: [],
  reconBuoys: [],
  harbor: null,
  crates: [],
  skills: {
    fullsail: { cd: 0, maxCd: 12, active: 0 },
    repair: { cd: 0, maxCd: 16 },
    grapeshot: { cd: 0, maxCd: 10 },
    chainshot: { cd: 0, maxCd: 14 },
  },
};

function saveCareer() {
  try {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        rankIdx: state.rankIdx,
        faction: state.faction,
        xp: state.xp,
        gold: state.gold,
        wave: state.wave,
        upgrades: state.upgrades,
        escortTier: state.escortTier,
        streak: state.streak,
        stats: state.stats,
        settings: state.settings,
        contractsCompleted: state.contractsCompleted,
        activeContract: state.activeContract,
      })
    );
  } catch {
    // ignore storage errors
  }
}

function loadCareer() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) {
      refreshContractBoard();
      return;
    }
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      refreshContractBoard();
      return;
    }
    if (Number.isFinite(data.rankIdx)) {
      state.rankIdx = THREE.MathUtils.clamp(Math.floor(data.rankIdx), 0, SHIP_CLASSES.length - 1);
    }
    if (Number.isFinite(data.xp)) state.xp = Math.max(0, Math.floor(data.xp));
    if (Number.isFinite(data.gold)) state.gold = Math.max(0, Math.floor(data.gold));
    if (Number.isFinite(data.wave)) state.wave = Math.max(1, Math.floor(data.wave));
    if (data.faction === 'spanish' || data.faction === 'british') state.faction = data.faction;
    if (Number.isFinite(data.escortTier)) state.escortTier = data.escortTier >= 1 ? 1 : 0;
    if (Number.isFinite(data.streak)) state.streak = Math.max(0, Math.floor(data.streak));
    if (data.stats && typeof data.stats === 'object') {
      for (const k of Object.keys(state.stats)) {
        if (Number.isFinite(data.stats[k])) state.stats[k] = Math.max(0, Math.floor(data.stats[k]));
      }
    }
    if (data.settings && typeof data.settings === 'object') {
      if (typeof data.settings.music === 'boolean') state.settings.music = data.settings.music;
      if (typeof data.settings.sfx === 'boolean') state.settings.sfx = data.settings.sfx;
      if (typeof data.settings.highGfx === 'boolean') state.settings.highGfx = data.settings.highGfx;
    }
    if (data.upgrades && typeof data.upgrades === 'object') {
      const hull = Number.isFinite(data.upgrades.hull) ? Math.floor(data.upgrades.hull) : 0;
      const cannons = Number.isFinite(data.upgrades.cannons) ? Math.floor(data.upgrades.cannons) : 0;
      const speed = Number.isFinite(data.upgrades.speed) ? Math.floor(data.upgrades.speed) : 0;
      state.upgrades.hull = THREE.MathUtils.clamp(hull, 0, MAX_REFIT_LEVEL);
      state.upgrades.cannons = THREE.MathUtils.clamp(cannons, 0, MAX_REFIT_LEVEL);
      state.upgrades.speed = THREE.MathUtils.clamp(speed, 0, MAX_REFIT_LEVEL);
    }
    state.contractsCompleted = Number.isFinite(data.contractsCompleted)
      ? Math.max(0, Math.floor(data.contractsCompleted))
      : 0;
    state.activeContract = sanitizeSavedContract(data.activeContract, state.wave, state.rankIdx);
    refreshContractBoard();
  } catch {
    state.activeContract = null;
    state.contractsCompleted = 0;
    refreshContractBoard();
  }
}

function isActiveContractReadyToClaim() {
  return Boolean(state.activeContract && state.activeContract.status === 'ready_to_claim');
}

function refreshContractBoard() {
  state.contractBoard = generateContractBoard(
    state.wave,
    state.rankIdx,
    state.contractsCompleted,
    state.lastCompletedContractType
  );
}

function canPromoteNow() {
  if (state.rankIdx >= SHIP_CLASSES.length - 1) return false;
  const cls = SHIP_CLASSES[state.rankIdx];
  return state.xp >= cls.promoXp && state.gold >= cls.promoGold;
}

function markCombatActivity(holdSeconds = 7.0) {
  if (!state.running || state.docked || state.gameOver) return;
  state.combatMusicTimer = Math.max(state.combatMusicTimer, holdSeconds);
}

function updateMusicState(dt = 0) {
  if (dt > 0 && state.combatMusicTimer > 0) {
    state.combatMusicTimer = Math.max(0, state.combatMusicTimer - dt);
  }

  if (state.gameOver) {
    sfx.setMusicState('gameover', state.faction);
    return;
  }

  const inMenuOrPort =
    !state.running ||
    state.docked ||
    state.shopOpen ||
    !titleOverlayEl.classList.contains('hidden') ||
    !shopOverlayEl.classList.contains('hidden') ||
    !careerOverlayEl.classList.contains('hidden');
  if (inMenuOrPort) {
    sfx.setMusicState('port', state.faction);
    return;
  }

  const p = state.player;
  let bossActive = false;
  let hostileInRange = false;

  if (p && p.alive) {
    const broadsideCheckRange = p.broadsideRange * 1.15;
    const bossNearbyRange = PIRATE_AGGRO_RANGE * 1.35;
    const bossHoldRange = PIRATE_DISENGAGE_RANGE;

    for (let i = 0; i < state.pirates.length; i++) {
      const pir = state.pirates[i];
      if (!pir.alive) continue;
      const dist = Math.hypot(pir.x - p.x, pir.z - p.z);

      if (pir.isBoss) {
        if (dist <= bossNearbyRange || (pir.aiState === 'ENGAGE' && dist <= bossHoldRange)) {
          bossActive = true;
        }
      }

      if (dist <= broadsideCheckRange || (pir.aiState === 'ENGAGE' && dist <= p.broadsideRange + 16)) {
        hostileInRange = true;
      }
    }

    if (!hostileInRange) {
      if (p.portHasTarget || p.starboardHasTarget) {
        hostileInRange = true;
      } else {
        for (let i = 0; i < state.forts.length; i++) {
          const f = state.forts[i];
          if (!f.alive) continue;
          if (Math.hypot(f.x - p.x, f.z - p.z) <= 58) {
            hostileInRange = true;
            break;
          }
        }
      }
    }
  }

  if (hostileInRange) {
    state.combatMusicTimer = Math.max(state.combatMusicTimer, 6.5);
  }

  if (bossActive) {
    sfx.setMusicState('boss', state.faction);
  } else if (state.combatMusicTimer > 0) {
    sfx.setMusicState('combat', state.faction);
  } else {
    sfx.setMusicState('patrol', state.faction);
  }
}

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
  pirateGalleon: null,
  merchantShip: null,
  island: null,
  coastalTown: null,
  crescentBay: null,
  reefCluster: null,
  pirateCove: null,
  volcanicAtoll: null,
  portRoyal: null,
};

const _popupProj = new THREE.Vector3();
function spawnDamagePopup(wx, wy, wz, text, kind = '') {
  if (!damagePopupsEl) return;
  _popupProj.set(wx, wy, wz).project(camera);
  if (_popupProj.z > 1) return;
  const rect = phoneShell.getBoundingClientRect();
  const sx = (_popupProj.x * 0.5 + 0.5) * rect.width;
  const sy = (-_popupProj.y * 0.5 + 0.5) * rect.height;
  if (sx < -40 || sx > rect.width + 40 || sy < -40 || sy > rect.height + 40) return;

  const el = document.createElement('div');
  el.className = `dmg-pop${kind ? ` ${kind}` : ''}`;
  el.textContent = text;
  el.style.left = `${sx}px`;
  el.style.top = `${sy}px`;
  damagePopupsEl.appendChild(el);
  setTimeout(() => el.remove(), 960);
}

const factionFlagTextures = {};

function getFactionFlagTexture(faction) {
  if (factionFlagTextures[faction]) return factionFlagTextures[faction];

  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 80;
  const ctx = c.getContext('2d');

  if (faction === 'spanish') {
    // Authentic 1785 Spanish Naval Ensign (Rojigualda: 1:2:1 Red-Gold-Red + offset royal crest)
    ctx.fillStyle = '#b91818';
    ctx.fillRect(0, 0, 128, 20);
    ctx.fillStyle = '#f2be22';
    ctx.fillRect(0, 20, 128, 40);
    ctx.fillStyle = '#b91818';
    ctx.fillRect(0, 60, 128, 20);

    // Offset Royal Spanish Naval Crest (1/3 from hoist)
    const cx = 42;
    const cy = 40;
    // Crown
    ctx.fillStyle = '#b91818';
    ctx.fillRect(cx - 8, cy - 15, 16, 5);
    ctx.fillStyle = '#f8d85c';
    ctx.fillRect(cx - 9, cy - 11, 18, 3);
    // Shield (Castile red / Leon white oval)
    ctx.fillStyle = '#b91818';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 2, 10, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4f0e4';
    ctx.beginPath();
    ctx.ellipse(cx + 3, cy + 2, 5, 8, 0, -Math.PI / 2, Math.PI / 2);
    ctx.fill();
    ctx.strokeStyle = '#7a1010';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 2, 10, 11, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Authentic 18th-Century British Royal Navy Red Ensign (1707 Union Jack canton)
    ctx.fillStyle = '#b51b1b';
    ctx.fillRect(0, 0, 128, 80);

    // Top-hoist Union canton (60x40)
    const cw = 60;
    const ch = 40;
    ctx.fillStyle = '#122c6b';
    ctx.fillRect(0, 0, cw, ch);

    // White diagonal St. Andrew's saltire
    ctx.strokeStyle = '#f4f2eb';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(cw, ch);
    ctx.moveTo(cw, 0);
    ctx.lineTo(0, ch);
    ctx.stroke();

    // White fimbriation for St. George's cross
    ctx.fillStyle = '#f4f2eb';
    ctx.fillRect(0, ch / 2 - 6, cw, 12);
    ctx.fillRect(cw / 2 - 6, 0, 12, ch);

    // Crimson St. George's cross
    ctx.fillStyle = '#c41e1e';
    ctx.fillRect(0, ch / 2 - 3.5, cw, 7);
    ctx.fillRect(cw / 2 - 3.5, 0, 7, ch);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  factionFlagTextures[faction] = tex;
  return tex;
}

function createWavyEnsignMesh(width, height, faction) {
  const geo = new THREE.PlaneGeometry(width, height, 4, 2);
  // Anchor hoist edge at x = 0 so it streams along +Z (aft in Three.js)
  geo.translate(width * 0.5, 0, 0);
  geo.rotateY(-Math.PI / 2); // Now width runs along +Z (aft) from 0 to +width!
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i);
    const u = z / width;
    const waveX = Math.sin(u * Math.PI * 1.9) * width * 0.11 * u;
    const droopY = -(u ** 1.5) * height * 0.14;
    pos.setX(i, pos.getX(i) + waveX);
    pos.setY(i, pos.getY(i) + droopY);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    map: getFactionFlagTexture(faction),
    side: THREE.DoubleSide,
    roughness: 0.78,
    flatShading: true,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.name = 'FactionEnsignCloth';
  return mesh;
}

function applyFactionPalette(visual, team) {
  if (team !== 'player' && team !== 'ally') return;

  // 1. Apply Spanish Armada sail palette (crimson sails with gold highlights) when Spanish is active
  if (state.faction === 'spanish') {
    visual.traverse((child) => {
      if (!child.isMesh) return;
      if (hasAncestorNamed(child, 'Sails')) {
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        const cloned = mats.map((m) => {
          if (!m) return m;
          const cm = m.clone();
          cm.color.setHex(0xb8241d);
          cm.emissive.setHex(0x280604);
          return cm;
        });
        child.material = Array.isArray(child.material) ? cloned : cloned[0];
      }
    });
  }

  // 2. Replace the solid Blender flag cloth with our crisp historical 18th-century British or Spanish Ensign!
  const flagNode = visual.getObjectByName('Flag');
  if (flagNode) {
    // Hide the old plain red/white cloth primitives while keeping the wooden flagstaff & gold finial
    flagNode.traverse((child) => {
      if (!child.isMesh || child.name === 'FactionEnsignCloth') return;
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      const isCloth = mats.some((m) => m && m.name && (m.name.includes('Trim_Red') || m.name.includes('Flag_White')));
      if (isCloth) child.visible = false;
    });
    const oldEnsign = flagNode.getObjectByName('FactionEnsignCloth');
    if (oldEnsign) flagNode.remove(oldEnsign);

    // Size flag proportionally to the ship's flag node
    const box = new THREE.Box3().setFromObject(flagNode);
    const sz = box.getSize(new THREE.Vector3());
    const flagW = THREE.MathUtils.clamp(sz.z * 0.78, 1.45, 2.75);
    const flagH = flagW * 0.62;
    const ensign = createWavyEnsignMesh(flagW, flagH, state.faction);
    // Position along the upper half of the angled stern flagstaff (+Z is aft, +Y is up)
    ensign.position.set(0, flagH * 1.15, flagW * 0.34);
    flagNode.add(ensign);
  }
}

function hasAncestorNamed(obj, targetName) {
  let cur = obj;
  while (cur) {
    if (cur.name === targetName) return true;
    cur = cur.parent;
  }
  return false;
}

function prepModel(rootObj, kind = 'ship') {
  const sailMatCache = new Map();
  const flagMatCache = new Map();

  rootObj.traverse((child) => {
    if (!child.isMesh) return;
    child.castShadow = true;
    child.receiveShadow = true;

    const isSail = kind === 'ship' && hasAncestorNamed(child, 'Sails');
    const isFlag = kind === 'ship' && hasAncestorNamed(child, 'Flag');
    const isArray = Array.isArray(child.material);
    const srcMats = isArray ? child.material : [child.material];

    const outMats = srcMats.map((m) => {
      if (!m) return m;
      let targetMat = m;
      if (isSail) {
        if (!sailMatCache.has(m)) {
          const cloned = m.clone();
          cloned.flatShading = true;
          if ('roughness' in cloned) cloned.roughness = Math.max(cloned.roughness ?? 0.8, 0.78);
          if (cloned.color && cloned.emissive && cloned.emissive.r + cloned.emissive.g + cloned.emissive.b < 0.05) {
            cloned.emissive.copy(cloned.color);
            cloned.emissiveIntensity = 0.09;
          }
          cloned.needsUpdate = true;
          sailMatCache.set(m, cloned);
        }
        targetMat = sailMatCache.get(m);
      } else if (isFlag) {
        if (!flagMatCache.has(m)) {
          const cloned = m.clone();
          cloned.flatShading = true;
          if ('roughness' in cloned) cloned.roughness = Math.max(cloned.roughness ?? 0.75, 0.72);
          if (cloned.color && cloned.emissive && cloned.emissive.r + cloned.emissive.g + cloned.emissive.b < 0.05) {
            cloned.emissive.copy(cloned.color);
            cloned.emissiveIntensity = 0.18;
          }
          cloned.needsUpdate = true;
          flagMatCache.set(m, cloned);
        }
        targetMat = flagMatCache.get(m);
      } else {
        targetMat.flatShading = true;
        if ('roughness' in targetMat && (targetMat.metalness ?? 0) < 0.25) {
          targetMat.roughness = Math.max(
            targetMat.roughness ?? 0.75,
            kind === 'ship' ? 0.56 : 0.72
          );
        }
        targetMat.needsUpdate = true;
      }
      return targetMat;
    });

    child.material = isArray ? outMats : outMats[0];
  });
}

function loadGLB(url, kind = 'ship') {
  return new Promise((resolve, reject) => {
    gltfLoader.load(
      url,
      (gltf) => {
        prepModel(gltf.scene, kind);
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
const hpBarBgGeo = new THREE.PlaneGeometry(5.6, 0.72);
const hpBarBgMat = new THREE.MeshBasicMaterial({ color: 0x10202c, side: THREE.DoubleSide });
const hpBarFillGeo = new THREE.PlaneGeometry(5.2, 0.44);
hpBarFillGeo.translate(2.6, 0, 0); // anchor left edge
const hpBarFillMats = new Map();

function getHpBarFillMat(colorHex) {
  let mat = hpBarFillMats.get(colorHex);
  if (!mat) {
    mat = new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide });
    hpBarFillMats.set(colorHex, mat);
  }
  return mat;
}

function createHealthBar(colorHex = 0xe8483c) {
  const group = new THREE.Group();
  const bg = new THREE.Mesh(hpBarBgGeo, hpBarBgMat);
  const fill = new THREE.Mesh(hpBarFillGeo, getHpBarFillMat(colorHex));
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
  chasers = 0,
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
  applyFactionPalette(visual, team);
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

  // Glowing brass stern lantern (brightens automatically at dusk & night!)
  const lanternMat = new THREE.MeshBasicMaterial({
    color: team === 'pirate' ? 0xff7b38 : 0xffe28a,
    transparent: true,
    opacity: 0.35,
  });
  const lanternHaloMat = new THREE.MeshBasicMaterial({
    color: team === 'pirate' ? 0xff5a22 : 0xffcc55,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const lanternMesh = new THREE.Mesh(lanternCoreGeo, lanternMat);
  lanternMesh.scale.setScalar(0.75 * scale);
  lanternMesh.position.set(0, 2.35 * scale + (cannonY - 1.45) * 0.6, wakeOffset * 0.96);
  const lanternHalo = new THREE.Mesh(lanternCoreGeo, lanternHaloMat);
  lanternHalo.scale.setScalar(2.8);
  lanternMesh.add(lanternHalo);
  root.add(lanternMesh);

  // Subtle warm point light on player flagship to illuminate hull & waves at night
  let lanternLight = null;
  if (team === 'player') {
    lanternLight = new THREE.PointLight(0xffcb66, 0, 42, 1.5);
    lanternLight.position.set(0, 4.2, wakeOffset * 0.6);
    root.add(lanternLight);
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
    lanternMat,
    lanternHaloMat,
    lanternLight,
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
    chasers,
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
    bowCooldown: 0,
    sternCooldown: 0,
    portReloadMax: 2.05,
    starboardReloadMax: 2.05,
    portHasTarget: false,
    starboardHasTarget: false,
    wakeTimer: 0,
    hitFlash: 0,
    ramCooldown: 0,
    sailSlowTimer: 0,
    damageSmokeTimer: 0,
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
// VFX: POOLED INSTANCED WAKE TRIANGLES, CANNONBALLS, SMOKE & WATER SPLASHES
// ============================================================================
function enableInstancedAlpha(mat, cacheKey) {
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute float aAlpha;
varying float vAlpha;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vAlpha = aAlpha;`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying float vAlpha;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
diffuseColor.a *= vAlpha;`
      );
  };
  mat.customProgramCacheKey = () => cacheKey;
}

const MAX_WAKES = 180;
const wakeGeo = new THREE.ConeGeometry(1.1, 2.2, 3);
wakeGeo.rotateX(Math.PI / 2);
wakeGeo.scale(1, 0.08, 1);
const wakeAlphaArray = new Float32Array(MAX_WAKES);
const wakeAlphaAttr = new THREE.InstancedBufferAttribute(wakeAlphaArray, 1);
wakeAlphaAttr.setUsage(THREE.DynamicDrawUsage);
wakeGeo.setAttribute('aAlpha', wakeAlphaAttr);

const wakeMat = new THREE.MeshBasicMaterial({
  color: 0xe6f8ff,
  transparent: true,
  opacity: 1.0,
  depthWrite: false,
});
enableInstancedAlpha(wakeMat, 'pirate-hunter-instanced-alpha-basic-v1');

const wakeMesh = new THREE.InstancedMesh(wakeGeo, wakeMat, MAX_WAKES);
wakeMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
wakeMesh.count = 0;
wakeMesh.frustumCulled = false;
scene.add(wakeMesh);
const wakeMatrixArray = wakeMesh.instanceMatrix.array;

const wakePool = Array.from({ length: MAX_WAKES }, () => ({
  x: 0,
  z: 0,
  rotY: 0,
  life: 0,
  maxLife: 1.15,
  vx: 0,
  vz: 0,
  baseScale: 1,
}));
let wakeCount = 0;

function writeWakeInstance(index, w, sc, alpha) {
  const off = index * 16;
  const c = Math.cos(w.rotY);
  const s = Math.sin(w.rotY);
  wakeMatrixArray[off] = c * sc;
  wakeMatrixArray[off + 1] = 0;
  wakeMatrixArray[off + 2] = -s * sc;
  wakeMatrixArray[off + 3] = 0;
  wakeMatrixArray[off + 4] = 0;
  wakeMatrixArray[off + 5] = 1;
  wakeMatrixArray[off + 6] = 0;
  wakeMatrixArray[off + 7] = 0;
  wakeMatrixArray[off + 8] = s * sc;
  wakeMatrixArray[off + 9] = 0;
  wakeMatrixArray[off + 10] = c * sc;
  wakeMatrixArray[off + 11] = 0;
  wakeMatrixArray[off + 12] = w.x;
  wakeMatrixArray[off + 13] = 0.14;
  wakeMatrixArray[off + 14] = w.z;
  wakeMatrixArray[off + 15] = 1;
  wakeAlphaArray[index] = alpha;
}

function acquireWakeSlot() {
  if (wakeCount < MAX_WAKES) {
    return wakeCount++;
  }
  let oldestIdx = 0;
  let minLife = wakePool[0].life;
  for (let i = 1; i < MAX_WAKES; i++) {
    if (wakePool[i].life < minLife) {
      minLife = wakePool[i].life;
      oldestIdx = i;
    }
  }
  return oldestIdx;
}

function spawnWake(ship) {
  const fwdX = -Math.sin(ship.yaw);
  const fwdZ = -Math.cos(ship.yaw);
  const sideX = Math.cos(ship.yaw);
  const sideZ = -Math.sin(ship.yaw);

  for (let s = -1; s <= 1; s += 2) {
    const idx = acquireWakeSlot();
    const w = wakePool[idx];
    w.x = ship.x - fwdX * ship.wakeOffset + sideX * s * (ship.beamOffset * 0.52);
    w.z = ship.z - fwdZ * ship.wakeOffset + sideZ * s * (ship.beamOffset * 0.52);
    w.rotY = ship.yaw + s * 0.35 + (Math.random() - 0.5) * 0.25;
    w.life = 1.15;
    w.maxLife = 1.15;
    w.vx = sideX * s * 1.4;
    w.vz = sideZ * s * 1.4;
    w.baseScale = 0.85 + Math.random() * 0.45;
    writeWakeInstance(idx, w, w.baseScale, 0.65);
  }
  wakeMesh.count = wakeCount;
  wakeMesh.instanceMatrix.needsUpdate = true;
  wakeAlphaAttr.needsUpdate = true;
}

const MAX_PARTICLES = 360;
const puffGeo = new THREE.IcosahedronGeometry(0.75, 0);
const puffAlphaArray = new Float32Array(MAX_PARTICLES);
const puffAlphaAttr = new THREE.InstancedBufferAttribute(puffAlphaArray, 1);
puffAlphaAttr.setUsage(THREE.DynamicDrawUsage);
puffGeo.setAttribute('aAlpha', puffAlphaAttr);

const puffMat = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  flatShading: true,
  roughness: 0.9,
  transparent: true,
  opacity: 1.0,
  depthWrite: false,
});
enableInstancedAlpha(puffMat, 'pirate-hunter-instanced-alpha-standard-v1');

const particleMesh = new THREE.InstancedMesh(puffGeo, puffMat, MAX_PARTICLES);
particleMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
particleMesh.instanceColor = new THREE.InstancedBufferAttribute(
  new Float32Array(MAX_PARTICLES * 3).fill(1),
  3
);
particleMesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
particleMesh.count = 0;
particleMesh.frustumCulled = false;
scene.add(particleMesh);
const particleMatrixArray = particleMesh.instanceMatrix.array;
const particleColorArray = particleMesh.instanceColor.array;
const tmpParticleColor = new THREE.Color();

const particlePool = Array.from({ length: MAX_PARTICLES }, () => ({
  x: 0,
  y: 0,
  z: 0,
  rx: 0,
  ry: 0,
  scale: 1,
  vx: 0,
  vy: 0,
  vz: 0,
  gravity: -9,
  life: 0,
  maxLife: 1,
  grow: 0.4,
  r: 1,
  g: 1,
  b: 1,
}));
let particleCount = 0;

function writeParticleInstance(index, p, alpha) {
  const off = index * 16;
  const cx = Math.cos(p.rx);
  const sx = Math.sin(p.rx);
  const cy = Math.cos(p.ry);
  const sy = Math.sin(p.ry);
  const sc = p.scale;

  particleMatrixArray[off] = cy * sc;
  particleMatrixArray[off + 1] = sx * sy * sc;
  particleMatrixArray[off + 2] = -cx * sy * sc;
  particleMatrixArray[off + 3] = 0;
  particleMatrixArray[off + 4] = 0;
  particleMatrixArray[off + 5] = cx * sc;
  particleMatrixArray[off + 6] = sx * sc;
  particleMatrixArray[off + 7] = 0;
  particleMatrixArray[off + 8] = sy * sc;
  particleMatrixArray[off + 9] = -sx * cy * sc;
  particleMatrixArray[off + 10] = cx * cy * sc;
  particleMatrixArray[off + 11] = 0;
  particleMatrixArray[off + 12] = p.x;
  particleMatrixArray[off + 13] = p.y;
  particleMatrixArray[off + 14] = p.z;
  particleMatrixArray[off + 15] = 1;

  const cOff = index * 3;
  particleColorArray[cOff] = p.r;
  particleColorArray[cOff + 1] = p.g;
  particleColorArray[cOff + 2] = p.b;
  puffAlphaArray[index] = alpha;
}

function acquireParticleSlot() {
  if (particleCount < MAX_PARTICLES) {
    return particleCount++;
  }
  let oldestIdx = 0;
  let minLife = particlePool[0].life;
  for (let i = 1; i < MAX_PARTICLES; i++) {
    if (particlePool[i].life < minLife) {
      minLife = particlePool[i].life;
      oldestIdx = i;
    }
  }
  return oldestIdx;
}

function spawnParticles(
  x,
  y,
  z,
  count,
  colorHex,
  speedMin,
  speedMax,
  lifeMin,
  lifeMax,
  gravity = -9,
  sizeMin = 0.5,
  sizeMax = 1.1
) {
  tmpParticleColor.setHex(colorHex);
  const r = tmpParticleColor.r;
  const g = tmpParticleColor.g;
  const b = tmpParticleColor.b;
  const speedSpan = speedMax - speedMin;
  const lifeSpan = lifeMax - lifeMin;
  const sizeSpan = sizeMax - sizeMin;
  const grow = gravity >= 0 ? 1.4 : 0.4;

  for (let i = 0; i < count; i++) {
    const idx = acquireParticleSlot();
    const p = particlePool[idx];
    const ang = Math.random() * Math.PI * 2;
    const spd = speedMin + Math.random() * speedSpan;
    const life = lifeMin + Math.random() * lifeSpan;

    p.x = x;
    p.y = y;
    p.z = z;
    p.rx = 0;
    p.ry = 0;
    p.scale = sizeMin + Math.random() * sizeSpan;
    p.vx = Math.cos(ang) * spd;
    p.vy = (0.4 + Math.random() * 0.9) * spd;
    p.vz = Math.sin(ang) * spd;
    p.gravity = gravity;
    p.life = life;
    p.maxLife = life;
    p.grow = grow;
    p.r = r;
    p.g = g;
    p.b = b;
    writeParticleInstance(idx, p, 0.92);
  }

  particleMesh.count = particleCount;
  particleMesh.instanceMatrix.needsUpdate = true;
  particleMesh.instanceColor.needsUpdate = true;
  puffAlphaAttr.needsUpdate = true;
}

const MAX_PROJECTILES = 128;
const ballGeo = new THREE.IcosahedronGeometry(0.36, 0);
const ballMat = new THREE.MeshStandardMaterial({ color: 0x1a1e24, flatShading: true, roughness: 0.7 });
const ballMesh = new THREE.InstancedMesh(ballGeo, ballMat, MAX_PROJECTILES);
ballMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
ballMesh.castShadow = true;
ballMesh.count = 0;
ballMesh.frustumCulled = false;
scene.add(ballMesh);
const ballMatrixArray = ballMesh.instanceMatrix.array;

const projectilePool = Array.from({ length: MAX_PROJECTILES }, () => ({
  team: 'player',
  x: 0,
  y: 0,
  z: 0,
  vx: 0,
  vy: 0,
  vz: 0,
  dmg: 0,
  life: 0,
}));
let projectileCount = 0;

function acquireProjectileSlot() {
  if (projectileCount < MAX_PROJECTILES) {
    return projectileCount++;
  }
  let oldestIdx = 0;
  let minLife = projectilePool[0].life;
  for (let i = 1; i < MAX_PROJECTILES; i++) {
    if (projectilePool[i].life < minLife) {
      minLife = projectilePool[i].life;
      oldestIdx = i;
    }
  }
  return oldestIdx;
}

const MAX_PENDING_SHOTS = 96;
const pendingShotPool = Array.from({ length: MAX_PENDING_SHOTS }, () => ({
  ship: null,
  fwdX: 0,
  fwdZ: 0,
  dirX: 0,
  dirZ: 0,
  yOff: 0,
  dmg: 0,
  isGrapeShot: false,
  delay: 0,
}));
let pendingShotCount = 0;

function launchCannonShot(ship, fwdX, fwdZ, dirX, dirZ, yOff, dmg, isGrapeShot, isChainShot = false) {
  if (!ship || !ship.alive || state.gameOver) return;
  const sx = ship.x + fwdX * yOff + dirX * ship.beamOffset;
  const sz = ship.z + fwdZ * yOff + dirZ * ship.beamOffset;
  const sy = ship.cannonY;

  // Muzzle flash & smoke puff
  spawnParticles(sx, sy, sz, 2, isChainShot ? 0x7ce6ff : 0xffd26a, 1.5, 3.5, 0.14, 0.24, 2, 0.4, 0.7);
  spawnParticles(sx + dirX * 0.6, sy, sz + dirZ * 0.6, 3, 0xe8edf0, 1.8, 4.2, 0.45, 0.85, 1.5, 0.6, 1.25);

  const spread = isGrapeShot ? (Math.random() - 0.5) * 0.28 : (Math.random() - 0.5) * 0.08;
  const ca = Math.cos(spread);
  const sa = Math.sin(spread);
  const vxDir = dirX * ca - dirZ * sa;
  const vzDir = dirX * sa + dirZ * ca;
  const shotSpeed = isGrapeShot ? 42 : (isChainShot ? 40 : 38);

  const idx = acquireProjectileSlot();
  const b = projectilePool[idx];
  b.team = ship.team;
  b.x = sx;
  b.y = sy;
  b.z = sz;
  b.vx = vxDir * shotSpeed + fwdX * ship.speed * 0.25;
  b.vy = 6.2 + Math.random() * 1.4;
  b.vz = vzDir * shotSpeed + fwdZ * ship.speed * 0.25;
  b.dmg = dmg;
  b.isChainShot = isChainShot;
  b.life = 1.6;

  const off = idx * 16;
  ballMatrixArray[off + 12] = sx;
  ballMatrixArray[off + 13] = sy;
  ballMatrixArray[off + 14] = sz;
  ballMesh.count = projectileCount;
  ballMesh.instanceMatrix.needsUpdate = true;
}

function updatePendingShots(dt) {
  let i = 0;
  while (i < pendingShotCount) {
    const s = pendingShotPool[i];
    s.delay -= dt;
    if (s.delay <= 0) {
      launchCannonShot(s.ship, s.fwdX, s.fwdZ, s.dirX, s.dirZ, s.yOff, s.dmg, s.isGrapeShot, s.isChainShot);
      s.ship = null;
      pendingShotCount--;
      if (i < pendingShotCount) {
        const done = pendingShotPool[i];
        pendingShotPool[i] = pendingShotPool[pendingShotCount];
        pendingShotPool[pendingShotCount] = done;
      }
      continue;
    }
    i++;
  }
}

function fireChasers(ship, dirSign) {
  // dirSign: +1 = Bow Chasers (forward), -1 = Stern Chasers (aft)
  if (!ship || !ship.alive || ship.chasers <= 0) return;
  const fwdX = -Math.sin(ship.yaw);
  const fwdZ = -Math.cos(ship.yaw);
  const sideX = Math.cos(ship.yaw);
  const sideZ = -Math.sin(ship.yaw);
  const dirX = fwdX * dirSign;
  const dirZ = fwdZ * dirSign;

  const dmgMul = ship.team === 'player' ? (1 + state.upgrades.cannons * 0.12) : 1;
  const dmg = Math.round(15 * dmgMul);
  const count = ship.chasers;
  sfx.playCannon(false, false);

  for (let i = 0; i < count; i++) {
    const lat = count === 1 ? 0 : (i === 0 ? -0.75 : 0.75);
    const sx = ship.x + dirX * (ship.wakeOffset * 0.88) + sideX * lat;
    const sz = ship.z + dirZ * (ship.wakeOffset * 0.88) + sideZ * lat;
    const sy = ship.cannonY + 0.15;

    spawnParticles(sx, sy, sz, 2, 0xffd26a, 1.4, 3.2, 0.14, 0.24, 2, 0.35, 0.65);
    spawnParticles(sx + dirX * 0.6, sy, sz + dirZ * 0.6, 2, 0xe8edf0, 1.6, 3.6, 0.4, 0.75, 1.5, 0.5, 1.0);

    const idx = acquireProjectileSlot();
    const b = projectilePool[idx];
    b.team = ship.team;
    b.x = sx;
    b.y = sy;
    b.z = sz;
    b.vx = dirX * 42 + fwdX * ship.speed * 0.25;
    b.vy = 6.0 + Math.random() * 1.1;
    b.vz = dirZ * 42 + fwdZ * ship.speed * 0.25;
    b.dmg = dmg;
    b.isChainShot = false;
    b.life = 1.75;
  }
}

function isTargetInChaserArc(shooter, target, dirSign) {
  const dx = target.x - shooter.x;
  const dz = target.z - shooter.z;
  const dist = Math.hypot(dx, dz);
  const maxR = shooter.broadsideRange * 1.15;
  if (dist > maxR || dist < 4.5) return false;
  const dirX = -Math.sin(shooter.yaw) * dirSign;
  const dirZ = -Math.cos(shooter.yaw) * dirSign;
  const dot = (dx * dirX + dz * dirZ) / dist;
  return dot >= Math.cos(THREE.MathUtils.degToRad(20));
}

function fireBroadside(ship, side, isGrapeShot = false, isChainShot = false) {
  // side: +1 = starboard, -1 = port
  const fwdX = -Math.sin(ship.yaw);
  const fwdZ = -Math.cos(ship.yaw);
  const dirX = Math.cos(ship.yaw) * side;
  const dirZ = -Math.sin(ship.yaw) * side;

  const count = isGrapeShot ? ship.cannons + 2 : ship.cannons;
  const dmgMul = ship.team === 'player' ? (1 + state.upgrades.cannons * 0.12) : 1;
  const baseDmg = isChainShot ? 11 : (isGrapeShot ? 16 : (ship.team === 'player' ? 18 : 10));
  const dmg = Math.round(baseDmg * dmgMul);

  if (ship.team === 'player' || Math.hypot(ship.x - (state.player?.x || 0), ship.z - (state.player?.z || 0)) < 90) {
    sfx.playCannon(isGrapeShot || ship.cannons >= 5, isChainShot);
    markCombatActivity(ship.team === 'player' ? 7.5 : 6.5);
  }

  for (let idx = 0; idx < count; idx++) {
    const t = count === 1 ? 0 : (idx / (count - 1)) - 0.5;
    const yOff = t * ship.cannonSpan;
    if (idx === 0) {
      launchCannonShot(ship, fwdX, fwdZ, dirX, dirZ, yOff, dmg, isGrapeShot, isChainShot);
    } else if (pendingShotCount < MAX_PENDING_SHOTS) {
      const slot = pendingShotPool[pendingShotCount++];
      slot.ship = ship;
      slot.fwdX = fwdX;
      slot.fwdZ = fwdZ;
      slot.dirX = dirX;
      slot.dirZ = dirZ;
      slot.yOff = yOff;
      slot.dmg = dmg;
      slot.isGrapeShot = isGrapeShot;
      slot.isChainShot = isChainShot;
      slot.delay = idx * 0.055;
    }
  }
}

// ============================================================================
// OPEN-WORLD CARIBBEAN ARCHIPELAGO + PORT ROYAL HARBOR & FORT
// ============================================================================
const MAX_SHORE_FOAM = 64;
const shoreFoamGeo = new THREE.RingGeometry(0.93, 1.07, 16);
shoreFoamGeo.rotateX(-Math.PI / 2);
const shoreFoamAlphaArray = new Float32Array(MAX_SHORE_FOAM);
const shoreFoamAlphaAttr = new THREE.InstancedBufferAttribute(shoreFoamAlphaArray, 1);
shoreFoamAlphaAttr.setUsage(THREE.DynamicDrawUsage);
shoreFoamGeo.setAttribute('aAlpha', shoreFoamAlphaAttr);

const shoreFoamMat = new THREE.MeshBasicMaterial({
  color: 0xeafcff,
  transparent: true,
  opacity: 1.0,
  side: THREE.DoubleSide,
  depthWrite: false,
});
enableInstancedAlpha(shoreFoamMat, 'pirate-hunter-instanced-alpha-basic-v1');

const shoreFoamMesh = new THREE.InstancedMesh(shoreFoamGeo, shoreFoamMat, MAX_SHORE_FOAM);
shoreFoamMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
shoreFoamMesh.count = 0;
shoreFoamMesh.frustumCulled = false;
scene.add(shoreFoamMesh);
const shoreFoamMatrixArray = shoreFoamMesh.instanceMatrix.array;
const shoreFoamItems = [];

function updateShoreFoam(time) {
  const count = shoreFoamItems.length;
  if (count === 0) {
    if (shoreFoamMesh.count !== 0) shoreFoamMesh.count = 0;
    return;
  }
  for (let i = 0; i < count; i++) {
    const item = shoreFoamItems[i];
    const phase = (time * 0.25 + item.phase) % 1;
    const sc = item.radius * (0.97 + phase * 0.24);
    const alpha = Math.sin(phase * Math.PI) * 0.42;
    const rotY = item.rot + phase * 0.12;
    const c = Math.cos(rotY);
    const s = Math.sin(rotY);
    const off = i * 16;

    shoreFoamMatrixArray[off] = c * sc;
    shoreFoamMatrixArray[off + 1] = 0;
    shoreFoamMatrixArray[off + 2] = -s * sc;
    shoreFoamMatrixArray[off + 3] = 0;
    shoreFoamMatrixArray[off + 4] = 0;
    shoreFoamMatrixArray[off + 5] = 1;
    shoreFoamMatrixArray[off + 6] = 0;
    shoreFoamMatrixArray[off + 7] = 0;
    shoreFoamMatrixArray[off + 8] = s * sc;
    shoreFoamMatrixArray[off + 9] = 0;
    shoreFoamMatrixArray[off + 10] = c * sc;
    shoreFoamMatrixArray[off + 11] = 0;
    shoreFoamMatrixArray[off + 12] = item.x;
    shoreFoamMatrixArray[off + 13] = 0.16 + Math.sin(time * 1.4 + item.phase * 6.283) * 0.03;
    shoreFoamMatrixArray[off + 14] = item.z;
    shoreFoamMatrixArray[off + 15] = 1;
    shoreFoamAlphaArray[i] = alpha;
  }
  shoreFoamMesh.count = count;
  shoreFoamMesh.instanceMatrix.needsUpdate = true;
  shoreFoamAlphaAttr.needsUpdate = true;
}

// Shared low-poly harbour lantern, lighthouse beam & channel buoy primitives
const lanternCoreGeo = new THREE.IcosahedronGeometry(0.45, 0);
const lanternCoreMat = new THREE.MeshBasicMaterial({ color: 0xfff0b0 });
const harborLanternGlowMat = new THREE.MeshBasicMaterial({
  color: 0xffc95c,
  transparent: true,
  opacity: 0.3,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const lighthouseBeamGeo = new THREE.ConeGeometry(3.2, 22, 6, 1, true);
lighthouseBeamGeo.translate(0, -11, 0);
lighthouseBeamGeo.rotateX(-Math.PI / 2);
const lighthouseBeamMat = new THREE.MeshBasicMaterial({
  color: 0xffe8a3,
  transparent: true,
  opacity: 0.095,
  side: THREE.DoubleSide,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const buoyBaseGeo = new THREE.CylinderGeometry(0.92, 0.68, 0.72, 6);
const buoyPostGeo = new THREE.CylinderGeometry(0.18, 0.24, 1.8, 6);
const buoyPortMat = new THREE.MeshStandardMaterial({ color: 0xc24636, flatShading: true, roughness: 0.68 });
const buoyStbdMat = new THREE.MeshStandardMaterial({ color: 0x2d8a68, flatShading: true, roughness: 0.68 });
const buoyPostMat = new THREE.MeshStandardMaterial({ color: 0x5c3e24, flatShading: true, roughness: 0.78 });

const bossRingGeo = new THREE.RingGeometry(5.6, 6.45, 16);
bossRingGeo.rotateX(-Math.PI / 2);
const bossRingMat = new THREE.MeshBasicMaterial({
  color: 0xff5a3d,
  transparent: true,
  opacity: 0.45,
  side: THREE.DoubleSide,
  depthWrite: false,
});

function attachBossRing(ship) {
  const ring = new THREE.Mesh(bossRingGeo, bossRingMat);
  ring.position.y = 0.22;
  ship.root.add(ring);
  ship.bossRing = ring;
}

const tmpHarborBox = new THREE.Box3();
const tmpHarborSize = new THREE.Vector3();
const tmpHarborCenter = new THREE.Vector3();
const tmpVert = new THREE.Vector3();

function findHarborLighthouseAnchor(harborMesh) {
  harborMesh.updateMatrixWorld(true);

  let lanternMatch = null;
  let lanternTopY = -Infinity;
  let towerNamedMatch = null;
  let towerNamedTopY = -Infinity;

  harborMesh.traverse((child) => {
    if (!child.name) return;
    if (/(lantern|beacon|lamp)/i.test(child.name)) {
      tmpHarborBox.setFromObject(child);
      if (!tmpHarborBox.isEmpty() && tmpHarborBox.max.y > lanternTopY) {
        lanternTopY = tmpHarborBox.max.y;
        tmpHarborBox.getCenter(tmpHarborCenter);
        lanternMatch = { x: tmpHarborCenter.x, y: tmpHarborCenter.y, z: tmpHarborCenter.z };
      }
    } else if (/lighthouse/i.test(child.name)) {
      tmpHarborBox.setFromObject(child);
      if (!tmpHarborBox.isEmpty() && tmpHarborBox.max.y > towerNamedTopY) {
        towerNamedTopY = tmpHarborBox.max.y;
        tmpHarborBox.getCenter(tmpHarborCenter);
        const h = tmpHarborBox.max.y - tmpHarborBox.min.y;
        towerNamedMatch = {
          x: tmpHarborCenter.x,
          y: tmpHarborBox.max.y - Math.min(1.5, h * 0.14),
          z: tmpHarborCenter.z,
        };
      }
    }
  });
  if (lanternMatch) return lanternMatch;
  if (towerNamedMatch) return towerNamedMatch;

  // Inspect individual meshes for tallest slender tower
  let towerMatch = null;
  let towerTopY = 8.0;
  harborMesh.traverse((child) => {
    if (!child.isMesh) return;
    tmpHarborBox.setFromObject(child);
    if (tmpHarborBox.isEmpty()) return;
    tmpHarborBox.getSize(tmpHarborSize);
    const footprint = Math.max(tmpHarborSize.x, tmpHarborSize.z);
    if (tmpHarborBox.max.y > towerTopY && tmpHarborSize.y > 5.0 && footprint < 12.0) {
      towerTopY = tmpHarborBox.max.y;
      tmpHarborBox.getCenter(tmpHarborCenter);
      towerMatch = {
        x: tmpHarborCenter.x,
        y: tmpHarborBox.max.y - Math.min(1.5, tmpHarborSize.y * 0.14),
        z: tmpHarborCenter.z,
      };
    }
  });
  if (towerMatch) return towerMatch;

  // Fallback for merged meshes: highest spire vertex cluster
  let maxY = -Infinity;
  harborMesh.traverse((child) => {
    if (!child.isMesh || !child.geometry?.attributes?.position) return;
    const pos = child.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      tmpVert.fromBufferAttribute(pos, i).applyMatrix4(child.matrixWorld);
      if (tmpVert.y > maxY) maxY = tmpVert.y;
    }
  });
  if (maxY < 9.0) return null;

  let sumX = 0;
  let sumZ = 0;
  let count = 0;
  harborMesh.traverse((child) => {
    if (!child.isMesh || !child.geometry?.attributes?.position) return;
    const pos = child.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      tmpVert.fromBufferAttribute(pos, i).applyMatrix4(child.matrixWorld);
      if (tmpVert.y >= maxY - 1.6) {
        sumX += tmpVert.x;
        sumZ += tmpVert.z;
        count++;
      }
    }
  });
  if (count === 0) return null;
  return { x: sumX / count, y: maxY - 1.1, z: sumZ / count };
}

function createChannelBuoy(x, z, side) {
  const grp = new THREE.Group();
  grp.position.set(x, 0.15, z);

  const base = new THREE.Mesh(buoyBaseGeo, side < 0 ? buoyPortMat : buoyStbdMat);
  base.castShadow = true;
  base.receiveShadow = true;
  base.position.y = 0.25;

  const post = new THREE.Mesh(buoyPostGeo, buoyPostMat);
  post.castShadow = true;
  post.position.y = 1.25;

  const lamp = new THREE.Mesh(lanternCoreGeo, lanternCoreMat);
  lamp.scale.setScalar(0.68);
  lamp.position.y = 2.22;

  const halo = new THREE.Mesh(lanternCoreGeo, harborLanternGlowMat);
  halo.scale.setScalar(1.65);
  halo.position.y = 2.22;

  grp.add(base, post, lamp, halo);
  return { group: grp, x, z, phase: side < 0 ? 0.4 : 2.3 };
}

function buildIslands() {
  state.islands.forEach((isl) => {
    if (isl.mesh) scene.remove(isl.mesh);
  });
  state.forts.forEach((f) => {
    if (f.hpBar) scene.remove(f.hpBar.group);
    if (f.captureRing) scene.remove(f.captureRing);
    if (f.friendlyFlag) scene.remove(f.friendlyFlag);
  });
  state.forts = [];
  state.towns = [];
  state.traders.forEach((tr) => scene.remove(tr.root));
  state.traders = [];
  if (state.harbor) {
    scene.remove(state.harbor.mesh);
    scene.remove(state.harbor.dockZoneMesh);
    if (state.harbor.decorGroup) scene.remove(state.harbor.decorGroup);
  }
  state.islands = [];
  shoreFoamItems.length = 0;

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
  const accentRing = new THREE.Mesh(new THREE.RingGeometry(dockRadius - 2.35, dockRadius - 2.0, 12), ringMat);
  accentRing.rotation.x = -Math.PI / 2;
  accentRing.position.y = 0.01;
  const innerDiscMat = new THREE.MeshBasicMaterial({
    color: 0xffe999,
    transparent: true,
    opacity: 0.14,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const innerDisc = new THREE.Mesh(new THREE.CircleGeometry(dockRadius - 1.1, 24), innerDiscMat);
  innerDisc.rotation.x = -Math.PI / 2;
  dockGrp.add(outerRing, accentRing, innerDisc);
  scene.add(dockGrp);

  // Port Royal atmospheric decor: lighthouse beacon/beam + flanking harbor channel buoys
  const decorGroup = new THREE.Group();
  const buoys = [
    createChannelBuoy(dockX - 13.0, dockZ + 1.5, -1),
    createChannelBuoy(dockX + 13.0, dockZ + 1.5, 1),
  ];
  decorGroup.add(buoys[0].group, buoys[1].group);

  let lighthouseBeamPivot = null;
  const lighthousePos = findHarborLighthouseAnchor(harborMesh);
  if (lighthousePos) {
    const lanternCore = new THREE.Mesh(lanternCoreGeo, lanternCoreMat);
    lanternCore.position.set(lighthousePos.x, lighthousePos.y, lighthousePos.z);
    lanternCore.scale.setScalar(1.35);

    const lanternHalo = new THREE.Mesh(lanternCoreGeo, harborLanternGlowMat);
    lanternHalo.position.set(lighthousePos.x, lighthousePos.y, lighthousePos.z);
    lanternHalo.scale.setScalar(3.3);

    lighthouseBeamPivot = new THREE.Group();
    lighthouseBeamPivot.position.set(lighthousePos.x, lighthousePos.y, lighthousePos.z);
    const beamA = new THREE.Mesh(lighthouseBeamGeo, lighthouseBeamMat);
    beamA.rotation.x = 0.16;
    const beamB = new THREE.Mesh(lighthouseBeamGeo, lighthouseBeamMat);
    beamB.rotation.set(-0.16, Math.PI, 0);
    lighthouseBeamPivot.add(beamA, beamB);

    decorGroup.add(lanternCore, lanternHalo, lighthouseBeamPivot);
  }

  // Port Royal Fort Historical Faction Flag (matches British Royal Navy or Spanish Armada!)
  // Fort flagstaff in Port Royal is at Blender (-11.5, 1.7, 10.9) -> Three.js (-11.5*s, 10.9*s, -1.7*s)
  const fortFlag = createWavyEnsignMesh(4.4, 2.75, state.faction);
  fortFlag.position.set(harborX - 11.5 * harborScale, 10.85 * harborScale, harborZ - 1.7 * harborScale);
  fortFlag.rotation.y = Math.PI * 0.5;
  decorGroup.add(fortFlag);
  // Hide the static Blender red flag box on the fort so our animated historical ensign flies cleanly
  harborMesh.traverse((child) => {
    if (!child.isMesh) return;
    const mats = Array.isArray(child.material) ? child.material : [child.material];
    if (mats.some((m) => m && m.name && m.name.includes('Mat_Flag_Red'))) {
      child.visible = false;
    }
  });

  scene.add(decorGroup);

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
    accentRing,
    decorGroup,
    buoys,
    fortFlag,
    lighthouseBeamPivot,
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

  // Coastlines for shallow aquamarine lagoon tinting & animated surf rings
  const lagoonZones = [
    { x: harborX, z: harborZ + 7.5, radius: 16.5 },
    { x: harborX - 15.0, z: harborZ - 3.0, radius: 8.5 },
    { x: harborX + 15.2, z: harborZ - 3.5, radius: 7.5 },
    { x: harborX, z: harborZ - 15.0, radius: 11.5 }, // Sheltered aquamarine harbor bay around the pier
  ];
  const harborSurfShores = [
    { x: harborX, z: harborZ + 7.5, radius: 16.2, rot: 0.2 },
    { x: harborX - 15.0, z: harborZ - 3.0, radius: 8.4, rot: 1.4 },
    { x: harborX + 15.2, z: harborZ - 3.5, radius: 7.4, rot: 2.6 },
  ];
  for (let i = 0; i < harborSurfShores.length; i++) {
    const sh = harborSurfShores[i];
    if (shoreFoamItems.length + 2 <= MAX_SHORE_FOAM) {
      shoreFoamItems.push(
        { x: sh.x, z: sh.z, radius: sh.radius, rot: sh.rot, phase: (i * 0.27) % 1 },
        { x: sh.x, z: sh.z, radius: sh.radius, rot: sh.rot + 0.35, phase: (i * 0.27 + 0.5) % 1 }
      );
    }
  }

  // 2. Hand-crafted Caribbean Island Clusters, Navigable Crescent Bays & Reef Straits!
  const layout = [
    // Emerald Bay Cluster (West): Town + flanking reef cays forming a sheltered channel
    { name: 'EMERALD TOWN',       x:  -76, z:  -22, scale: 1.65, rot: 1.1, kind: 'town' },
    { name: 'EMERALD TOWN',       x: -102, z:  -36, scale: 1.35, rot: 0.6, kind: 'reef' },
    { name: 'EMERALD TOWN',       x:  -54, z:  -46, scale: 1.15, rot: 2.3, kind: 'reef' },

    // Smuggler's Bay (Mid-West): Large navigable Crescent Bay Island with sheltered cove!
    { name: 'SMUGGLERS BAY',      x: -165, z:  -12, scale: 1.35, rot: -0.5, kind: 'bay' },
    { name: 'SMUGGLERS BAY',      x: -192, z:   18, scale: 1.25, rot: 1.8, kind: 'reef' },

    // Rum Runner Strait (East-Central): Tropical island + sea-stack reef
    { name: 'RUM RUNNER REEF',    x:   84, z:  -18, scale: 1.55, rot: 3.6, kind: 'tropical' },
    { name: 'RUM RUNNER REEF',    x:  108, z:   -6, scale: 1.30, rot: 4.8, kind: 'reef' },

    // Devil's Strait (North-Central): Tortuga Fort + flanking sea stacks
    { name: 'TORTUGA COVE',       x:  -18, z: -102, scale: 1.75, rot: 2.7, kind: 'fort' },
    { name: 'TORTUGA COVE',       x:   14, z: -116, scale: 1.20, rot: 1.2, kind: 'reef' },

    // Crescent Lagoon (Northeast): Second huge navigable Crescent Bay + islets!
    { name: 'CRESCENT LAGOON',    x:  142, z: -125, scale: 1.40, rot: 2.5, kind: 'bay' },
    { name: 'CRESCENT LAGOON',    x:  106, z: -108, scale: 1.20, rot: 0.4, kind: 'reef' },

    // Reef of Skulls Cluster (Northwest Pirate Stronghold)
    { name: 'REEF OF SKULLS',     x: -135, z: -128, scale: 1.85, rot: 4.3, kind: 'fort' },
    { name: 'REEF OF SKULLS',     x: -106, z: -146, scale: 1.25, rot: 3.0, kind: 'reef' },

    // Dead Man Volcanic Atoll & Corsair Rock
    { name: 'DEAD MAN ATOLL',     x:   18, z: -205, scale: 1.80, rot: 1.8, kind: 'volcanic' },
    { name: 'DEAD MAN ATOLL',     x:   46, z: -192, scale: 1.15, rot: 5.1, kind: 'reef' },
    { name: 'CORSAIR ROCK',       x:  142, z: -225, scale: 1.70, rot: 3.9, kind: 'volcanic' },

    // Golden Harbor Cluster (Southeast): Coastal town + sandbar islets
    { name: 'GOLDEN HARBOR',      x:  144, z:   78, scale: 1.70, rot: 2.9, kind: 'town' },
    { name: 'GOLDEN HARBOR',      x:  172, z:   58, scale: 1.35, rot: 1.4, kind: 'reef' },
    { name: 'GOLDEN HARBOR',      x:  124, z:  104, scale: 1.20, rot: 4.1, kind: 'reef' },

    // Southern & Outer Archipelago Landmarks
    { name: 'PALM BAY',           x: -148, z:   88, scale: 1.65, rot: 5.1, kind: 'tropical' },
    { name: 'PELICAN SHOALS',     x: -182, z:  165, scale: 1.55, rot: 4.6, kind: 'tropical' },
    { name: 'PELICAN SHOALS',     x: -156, z:  180, scale: 1.25, rot: 2.0, kind: 'reef' },
    { name: 'SIREN REEF',         x: -245, z:  -52, scale: 1.65, rot: 2.4, kind: 'volcanic' },
    { name: 'CRIMSON CAY',        x:  248, z:  -88, scale: 1.75, rot: 0.7, kind: 'tropical' },
    { name: 'CRIMSON CAY',        x:  224, z:  -68, scale: 1.30, rot: 3.3, kind: 'reef' },
    { name: 'WINDWARD KEY',       x:  -95, z: -225, scale: 1.60, rot: 0.2, kind: 'tropical' },
    { name: 'SHIPWRECK COVE',     x: -220, z: -250, scale: 1.70, rot: 1.5, kind: 'tropical', shipwreck: true },
    { name: 'SHIPWRECK COVE',     x: -194, z: -268, scale: 1.30, rot: 0.9, kind: 'reef' },
    { name: 'BLACKBEARD BASTION', x:  198, z: -292, scale: 1.90, rot: 3.2, kind: 'fort' },
  ];

  for (let idx = 0; idx < layout.length; idx++) {
    const cfg = layout[idx];
    const tpl = cfg.kind === 'fort'
      ? assets.pirateCove
      : (cfg.kind === 'volcanic'
          ? assets.volcanicAtoll
          : (cfg.kind === 'town'
              ? assets.coastalTown
              : (cfg.kind === 'bay'
                  ? assets.crescentBay
                  : (cfg.kind === 'reef' ? assets.reefCluster : assets.island))));
    const mesh = tpl.clone(true);
    mesh.position.set(cfg.x, -0.1, cfg.z);
    mesh.scale.setScalar(cfg.scale);
    mesh.rotation.y = cfg.rot;
    scene.add(mesh);

    // Navigable Crescent Bay uses 3 rotated headland sub-colliders so players can sail right INSIDE the cove!
    if (cfg.kind === 'bay') {
      const s = cfg.scale;
      const cosR = Math.cos(cfg.rot);
      const sinR = Math.sin(cfg.rot);
      const localParts = [
        { lx: 0, lz: 7.4 * s, r: 9.2 * s },       // back spine
        { lx: -10.5 * s, lz: 1.4 * s, r: 6.4 * s }, // west headland
        { lx: 10.8 * s, lz: 1.0 * s, r: 6.2 * s },  // east headland
      ];
      localParts.forEach((pt, pi) => {
        const wx = cfg.x + pt.lx * cosR + pt.lz * sinR;
        const wz = cfg.z - pt.lx * sinR + pt.lz * cosR;
        state.islands.push({
          name: cfg.name,
          mesh: pi === 0 ? mesh : null,
          x: wx,
          z: wz,
          radius: pt.r,
          isHarborPart: false,
        });
        lagoonZones.push({ x: wx, z: wz, radius: pt.r });
        if (shoreFoamItems.length + 1 <= MAX_SHORE_FOAM) {
          shoreFoamItems.push({ x: wx, z: wz, radius: pt.r * 0.96, rot: cfg.rot + pi, phase: (idx * 0.17 + pi * 0.33) % 1 });
        }
      });
      // Sheltered turquoise lagoon water inside the crescent cove + hidden salvage chest!
      lagoonZones.push({ x: cfg.x, z: cfg.z, radius: 10.5 * s });
      spawnSalvageCrate(cfg.x, cfg.z);
      continue;
    }

    const islRadius = (cfg.kind === 'fort' ? 7.9 : (cfg.kind === 'reef' ? 4.4 : 7.4)) * cfg.scale;
    state.islands.push({
      name: cfg.name,
      mesh,
      x: cfg.x,
      z: cfg.z,
      radius: islRadius,
      isHarborPart: false,
    });
    if (cfg.kind === 'fort') {
      const hpBar = createHealthBar(0xff5238);
      hpBar.group.position.set(cfg.x, 14.5, cfg.z);
      scene.add(hpBar.group);

      // Pulsing golden garrison ring (appears once the Pirate Fort is silenced!)
      const capRingMat = new THREE.MeshBasicMaterial({
        color: 0xffd84d,
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const captureRing = new THREE.Mesh(
        new THREE.RingGeometry(islRadius + 4.5, islRadius + 6.2, 24),
        capRingMat
      );
      captureRing.rotation.x = -Math.PI / 2;
      captureRing.position.set(cfg.x, 0.34, cfg.z);
      captureRing.visible = false;
      scene.add(captureRing);

      // Friendly faction ensign ready to be hoisted once garrisoned!
      const friendlyFlag = createWavyEnsignMesh(3.4, 2.1, state.faction);
      // Positioned at the top of the Pirate Cove fort's flagstaff
      friendlyFlag.position.set(cfg.x, 10.1 * cfg.scale, cfg.z);
      friendlyFlag.rotation.y = cfg.rot + Math.PI * 0.5;
      friendlyFlag.visible = false;
      scene.add(friendlyFlag);

      state.forts.push({
        name: cfg.name,
        mesh,
        x: cfg.x,
        z: cfg.z,
        radius: islRadius,
        hp: 260,
        maxHp: 260,
        alive: true,
        status: 'hostile', // 'hostile' | 'capturable' | 'friendly'
        fireCooldown: 2.0,
        hpBar,
        captureRing,
        friendlyFlag,
      });
    }
    if (cfg.kind === 'town') {
      state.towns.push({
        name: cfg.name,
        x: cfg.x,
        z: cfg.z,
        radius: islRadius,
        underAttack: false,
        raider: null,
        smokeTimer: 0,
      });
    }
    if (cfg.shipwreck && assets.pirateSloop) {
      // Scenic half-sunk tilted pirate wreck off Shipwreck Cove!
      const wreck = assets.pirateSloop.clone(true);
      wreck.position.set(cfg.x + 15.5, -0.85, cfg.z + 11.5);
      wreck.rotation.set(0.24, 0.85, 0.42);
      wreck.scale.setScalar(0.95);
      scene.add(wreck);
      spawnSalvageCrate(cfg.x + 22, cfg.z + 18);
    }
    lagoonZones.push({ x: cfg.x, z: cfg.z, radius: islRadius });
    if (shoreFoamItems.length + 2 <= MAX_SHORE_FOAM) {
      const basePhase = (idx * 0.19) % 1;
      shoreFoamItems.push(
        { x: cfg.x, z: cfg.z, radius: islRadius * 0.98, rot: cfg.rot, phase: basePhase },
        { x: cfg.x, z: cfg.z, radius: islRadius * 0.98, rot: cfg.rot + 0.4, phase: (basePhase + 0.5) % 1 }
      );
    }
  }

  bakeOceanDepthColors(lagoonZones);
  updateShoreFoam(state.time);
}

function spawnEscortFleet(baseX, baseZ) {
  state.escorts.forEach((e) => scene.remove(e.root));
  state.escorts = [];
  const count = SHIP_CLASSES[state.rankIdx].escorts;
  const isBrig = state.escortTier >= 1;
  for (let i = 0; i < count; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const esc = createShip({
      team: 'ally',
      modelTemplate: isBrig ? assets.navalBrig : assets.navalSloop,
      x: baseX + side * (12 + i * 4),
      z: baseZ + 10 + i * 5,
      yaw: 0,
      maxHp: isBrig ? 165 : 95,
      maxSpeed: isBrig ? 12.2 : 12.6,
      turnRate: isBrig ? 1.32 : 1.5,
      scale: isBrig ? 0.84 : 0.82,
      cannons: isBrig ? 5 : 3,
      broadsideRange: isBrig ? 38 : 34,
      radius: isBrig ? 5.2 : 4.2,
    });
    esc.slotIdx = i;
    state.escorts.push(esc);
  }
}

function dockAtPortRoyal() {
  if (state.docked) return;
  const h = state.harbor;
  const p = state.player;
  if (!h || !p || !p.alive) return;

  state.docked = true;
  state.combatMusicTimer = 0;
  state.dockLockUntil = performance.now() + 900;
  h.canDock = false;
  p.speed = 0;
  clearAllInputs();
  dockBarEl.classList.remove('hidden');
  updateMusicState(0);

  // 1. Claim any unclaimed pirate bounties and completed Admiralty contract!
  let bountyGold = 0;
  let bountyXp = 0;
  let waveCompleted = false;
  if (state.unclaimedBounties > 0) {
    const claimed = state.unclaimedBounties;
    state.unclaimedBounties = 0;
    waveCompleted = state.contractComplete;
    bountyGold = claimed * 150 + (waveCompleted ? 200 : 0);
    bountyXp = claimed * 35 + (waveCompleted ? 30 : 0);
    state.gold += bountyGold;
    state.xp += bountyXp;

    if (waveCompleted) {
      state.contractComplete = false;
      state.wave += 1;
      state.bountyTarget = 2 + state.wave;
      state.bountySunk = 0;
      spawnPiratePatrols(state.wave, state.bountyTarget);
      refreshContractBoard();
    }
    saveCareer();
  }

  const claimedContract = claimActiveContract({ silent: true });

  if (bountyGold > 0 && claimedContract) {
    const totalGold = bountyGold + claimedContract.rewardGold;
    const totalXp = bountyXp + claimedContract.rewardXp;
    spawnParticles(p.x, 3.2, p.z, 20, 0xffe066, 3, 8.5, 0.6, 1.2, 2.2, 0.5, 0.95);
    sfx.playShipBell();
    if (canPromoteNow()) {
      showToast(`BOUNTY + CONTRACT! +${totalGold} GOLD • 👑 PROMOTION READY!`, 3600);
    } else {
      showToast(`BOUNTY + CONTRACT CLAIMED! +${totalGold} GOLD & +${totalXp} XP`, 3200);
    }
  } else if (claimedContract) {
    spawnParticles(p.x, 3.2, p.z, 18, 0xffe066, 3, 8, 0.55, 1.15, 2.2, 0.45, 0.9);
    sfx.playShipBell();
    if (canPromoteNow()) {
      showToast(`CONTRACT CLAIMED! +${claimedContract.rewardGold} GOLD • 👑 PROMOTION READY!`, 3500);
    } else {
      showToast(
        `CONTRACT CLAIMED: ${claimedContract.title}! +${claimedContract.rewardGold} GOLD & +${claimedContract.rewardXp} XP`,
        3200
      );
    }
  } else if (bountyGold > 0) {
    spawnParticles(p.x, 3.2, p.z, 16, 0xffe066, 3, 8, 0.55, 1.1, 2.2, 0.45, 0.9);
    if (waveCompleted) {
      sfx.playShipBell();
    } else {
      sfx.playCoins();
    }
    if (canPromoteNow()) {
      showToast(`+${bountyGold} GOLD • 👑 PROMOTION READY IN DRYDOCK!`, 3400);
    } else {
      showToast(`BOUNTY CLAIMED! +${bountyGold} GOLD & +${bountyXp} XP`, 2800);
    }
  } else if (canPromoteNow()) {
    showToast('👑 ADMIRALTY PROMOTION READY — OPEN DRYDOCK!', 2800);
  } else {
    showToast('MOORED AT PORT ROYAL HARBOR', 1800);
  }

  if (waveCompleted) {
    setTimeout(() => {
      if (!state.gameOver) {
        showToast(`NEW PATROL BOUNTY: HUNT ${state.bountyTarget} PIRATES ON RADAR`, 2800);
      }
    }, 3200);
  }

  // 2. Full fleet repair & escort refit at the docks!
  const expectedEscorts = SHIP_CLASSES[state.rankIdx].escorts;
  const aliveEscorts = state.escorts.filter((e) => e.alive).length;
  const escortDamaged = state.escorts.some((e) => e.alive && e.hp < e.maxHp);
  if (p.hp < p.maxHp || aliveEscorts < expectedEscorts || escortDamaged) {
    p.hp = p.maxHp;
    if (aliveEscorts < expectedEscorts) {
      spawnEscortFleet(h.dockX, h.dockZ - 6);
    } else {
      state.escorts.forEach((e) => { e.hp = e.maxHp; });
    }
    spawnParticles(p.x, 2.2, p.z, 10, 0x58eb85, 2, 5, 0.45, 0.9, 2, 0.4, 0.8);
  }
  updateHUD();
}

function castOffFromPort() {
  if (!state.docked) return;
  state.docked = false;
  state.shopOpen = false;
  dockBarEl.classList.add('hidden');
  shopOverlayEl.classList.add('hidden');
  updateMusicState(0);
  if (state.player) {
    // Point gently out toward open sea (North) and give an initial push off the pier
    state.player.yaw = 0;
    state.player.speed = state.player.maxSpeed * 0.45;
  }
  if (
    state.activeContract &&
    state.activeContract.status === 'active' &&
    state.activeContract.type === CONTRACT_TYPES.CONVOY_ESCORT &&
    !(state.merchant && state.merchant.alive)
  ) {
    spawnMerchantConvoy({ showLaunchToast: true });
  } else {
    showToast('WEIGH ANCHOR — SETTING SAIL!', 1500);
  }
  updateHUD();
}

function updateHarborDock(dt) {
  const h = state.harbor;
  const p = state.player;
  if (!h || !p || !p.alive) return;

  h.repairCooldown = Math.max(0, h.repairCooldown - dt);

  // Pulse the glowing dock ring brighter when player has bounties or a completed contract to claim!
  const hasRewards = state.unclaimedBounties > 0 || isActiveContractReadyToClaim();
  const pulse = 0.5 + 0.5 * Math.sin(state.time * (hasRewards ? 4.5 : 2.0));
  h.ringMat.opacity = state.docked ? 0.16 : (hasRewards ? 0.45 + pulse * 0.45 : 0.22 + pulse * 0.16);
  h.ringMat.color.setHex(hasRewards ? 0xffd54f : 0x8be2ff);
  h.innerDiscMat.opacity = state.docked ? 0.04 : (hasRewards ? 0.14 + pulse * 0.16 : 0.06);
  h.innerDiscMat.color.setHex(hasRewards ? 0xffe999 : 0x8be2ff);
  const sc = hasRewards && !state.docked ? 1.0 + pulse * 0.06 : 1.0;
  h.dockZoneMesh.scale.set(sc, 1, sc);
  if (h.accentRing) {
    h.accentRing.rotation.z += dt * (hasRewards ? 0.55 : 0.24);
  }

  // Animate Port Royal lighthouse beam, warm harbour lantern glow & bobbing channel buoys
  const lanternPulse = 0.5 + 0.5 * Math.sin(state.time * 2.6);
  harborLanternGlowMat.opacity = hasRewards ? 0.34 + lanternPulse * 0.18 : 0.22 + lanternPulse * 0.12;
  lighthouseBeamMat.opacity = hasRewards ? 0.12 + lanternPulse * 0.04 : 0.08 + lanternPulse * 0.03;
  if (h.lighthouseBeamPivot) {
    h.lighthouseBeamPivot.rotation.y += dt * 0.55;
  }
  if (h.buoys) {
    for (let i = 0; i < h.buoys.length; i++) {
      const b = h.buoys[i];
      const by = getWaveHeight(b.x, b.z, state.time) * 0.65;
      b.group.position.y = by + 0.15;
      b.group.rotation.z = Math.sin(state.time * 2.0 + b.phase) * 0.08;
      b.group.rotation.x = Math.cos(state.time * 1.6 + b.phase) * 0.06;
    }
  }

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
// ADMIRALTY CONTRACT RUNTIME, DRYDOCK REFITS, PROMOTION & ESCORT MISSIONS
// ============================================================================
function spawnContractBoss() {
  if (state.pirates.some((pir) => pir.alive && pir.isBoss)) return;
  const px0 = state.player ? state.player.x : 0;
  const pz0 = state.player ? state.player.z : 35;
  let sx = 0;
  let sz = -145;
  for (let attempt = 0; attempt < 25; attempt++) {
    const ang = (Math.random() - 0.5) * Math.PI * 1.4;
    const dist = 140 + Math.random() * 85;
    sx = THREE.MathUtils.clamp(px0 + Math.sin(ang) * dist, -ARENA_RADIUS + 40, ARENA_RADIUS - 40);
    sz = THREE.MathUtils.clamp(pz0 - Math.cos(ang) * dist, -ARENA_RADIUS + 40, ARENA_RADIUS - 40);
    const farFromPlayer = Math.hypot(sx - px0, sz - pz0) > 115;
    const clearOfIslands = state.islands.every((isl) => Math.hypot(sx - isl.x, sz - isl.z) > isl.radius + 18);
    if (farFromPlayer && clearOfIslands) break;
  }

  const waveNum = Math.max(2, state.wave);
  const boss = createShip({
    team: 'pirate',
    modelTemplate: assets.pirateBrig,
    x: sx,
    z: sz,
    yaw: Math.random() * Math.PI * 2,
    maxHp: 185 + waveNum * 25,
    maxSpeed: 9.2,
    turnRate: 0.92,
    scale: 1.04,
    cannons: 5,
    broadsideRange: 40,
    radius: 5.6,
    wakeOffset: 6.4,
    beamOffset: 2.7,
    cannonSpan: 5.2,
    cannonY: 1.65,
  });
  boss.isBoss = true;
  boss.isContractSpawn = true;
  attachBossRing(boss);
  state.pirates.push(boss);
}

function spawnMerchantConvoy({ showLaunchToast = true } = {}) {
  if (state.merchant && state.merchant.alive) return false;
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

  sfx.playFanfare();
  if (showLaunchToast) {
    showToast('ESCORT DUTY: MEET MERCHANT CONVOY (BLUE ON RADAR)!', 3200);
  }
  return true;
}

function ensureActiveContractEntities({ launchConvoyIfDocked = false } = {}) {
  const c = state.activeContract;
  if (!c || c.status !== 'active') return;
  if (c.type === CONTRACT_TYPES.BOSS_HUNT) {
    spawnContractBoss();
  } else if (c.type === CONTRACT_TYPES.CONVOY_ESCORT && (!state.docked || launchConvoyIfDocked)) {
    spawnMerchantConvoy({ showLaunchToast: false });
  }
}

function clearMissionObjects() {
  state.rescueRafts.forEach((r) => scene.remove(r.group));
  state.reconBuoys.forEach((b) => scene.remove(b.group));
  state.rescueRafts = [];
  state.reconBuoys = [];
}

function findOpenWaterPoint(minDist = 125, maxDist = 290, angleHint = null) {
  const px0 = state.player ? state.player.x : 0;
  const pz0 = state.player ? state.player.z : 26;
  for (let attempt = 0; attempt < 30; attempt++) {
    const ang = angleHint !== null
      ? angleHint + (Math.random() - 0.5) * 0.65
      : Math.random() * Math.PI * 2;
    const dist = minDist + Math.random() * (maxDist - minDist);
    const x = THREE.MathUtils.clamp(px0 + Math.sin(ang) * dist, -ARENA_RADIUS + 45, ARENA_RADIUS - 45);
    const z = THREE.MathUtils.clamp(pz0 - Math.cos(ang) * dist, -ARENA_RADIUS + 45, ARENA_RADIUS - 45);
    const clearOfIslands = state.islands.every((isl) => Math.hypot(x - isl.x, z - isl.z) > isl.radius + 15);
    const clearOfHarbor = !state.harbor || Math.hypot(x - state.harbor.dockX, z - state.harbor.dockZ) > 55;
    if (clearOfIslands && clearOfHarbor) return { x, z };
  }
  return { x: (Math.random() - 0.5) * 200, z: -150 - Math.random() * 80 };
}

const raftWoodGeo = new THREE.BoxGeometry(2.6, 0.35, 1.8);
const raftWoodMat = new THREE.MeshStandardMaterial({ color: 0x7a4a21, flatShading: true, roughness: 0.85 });
const sailorBodyGeo = new THREE.CylinderGeometry(0.24, 0.28, 0.85, 6);
const sailorCoatMat = new THREE.MeshStandardMaterial({ color: 0x1d3f7a, flatShading: true, roughness: 0.8 });
const flareMat = new THREE.MeshBasicMaterial({ color: 0xff7722 });
const reconRingGeo = new THREE.RingGeometry(5.6, 6.8, 24);
reconRingGeo.rotateX(-Math.PI / 2);

function spawnCrewRescueMission(count) {
  clearMissionObjects();
  for (let i = 0; i < count; i++) {
    const pt = findOpenWaterPoint(130, 290, ((i / count) * Math.PI * 1.5) - Math.PI * 0.75);
    const grp = new THREE.Group();
    const raft = new THREE.Mesh(raftWoodGeo, raftWoodMat);
    const s1 = new THREE.Mesh(sailorBodyGeo, sailorCoatMat);
    s1.position.set(-0.45, 0.55, 0.1);
    const s2 = new THREE.Mesh(sailorBodyGeo, sailorCoatMat);
    s2.position.set(0.45, 0.55, -0.15);
    const flare = new THREE.Mesh(lanternCoreGeo, flareMat);
    flare.scale.setScalar(0.95);
    flare.position.set(0, 1.35, 0);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x58eb85,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(reconRingGeo, ringMat);
    ring.scale.setScalar(0.75);
    ring.position.y = 0.25;
    grp.add(raft, s1, s2, flare, ring);
    grp.position.set(pt.x, 0.25, pt.z);
    scene.add(grp);
    state.rescueRafts.push({ group: grp, x: pt.x, z: pt.z, phase: i * 1.7, flareTimer: 0 });
  }
}

function spawnReconPatrolMission(count) {
  clearMissionObjects();
  for (let i = 0; i < count; i++) {
    const pt = findOpenWaterPoint(135, 310, ((i / count) * Math.PI * 1.6) - Math.PI * 0.8);
    const grp = new THREE.Group();
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x62e5ff,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(reconRingGeo, ringMat);
    ring.position.y = 0.3;
    const beacon = new THREE.Mesh(lanternCoreGeo, new THREE.MeshBasicMaterial({ color: 0xffe478 }));
    beacon.scale.setScalar(1.1);
    beacon.position.y = 2.4;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 2.5, 6), raftWoodMat);
    mast.position.y = 1.1;
    grp.add(ring, mast, beacon);
    grp.position.set(pt.x, 0.2, pt.z);
    scene.add(grp);
    state.reconBuoys.push({ group: grp, ring, x: pt.x, z: pt.z, phase: i * 1.3 });
  }
}

function ensureHostileFortStanding() {
  if (state.forts.some((f) => f.status === 'hostile')) return;
  if (state.forts.length > 0) {
    const f = state.forts[0];
    f.status = 'hostile';
    f.alive = true;
    f.hp = f.maxHp;
    f.hpBar.group.visible = true;
    f.hpBar.fill.material = getHpBarFillMat(0xff5238);
    if (f.captureRing) f.captureRing.visible = false;
    if (f.friendlyFlag) f.friendlyFlag.visible = false;
  }
}

function updateMissionObjects(dt) {
  const p = state.player;
  const t = state.time;

  // 1. Castaway Crew Rafts
  for (let i = state.rescueRafts.length - 1; i >= 0; i--) {
    const r = state.rescueRafts[i];
    r.group.position.y = getWaveHeight(r.x, r.z, t) * 0.7 + 0.25;
    r.group.rotation.z = Math.sin(t * 2.2 + r.phase) * 0.1;
    r.flareTimer -= dt;
    if (r.flareTimer <= 0) {
      r.flareTimer = 0.42;
      spawnParticles(r.x, 1.8, r.z, 1, 0xff8833, 0.5, 1.4, 0.65, 1.0, 4.2, 0.32, 0.55);
    }

    if (p && p.alive && Math.hypot(p.x - r.x, p.z - r.z) < p.radius + 7.5) {
      scene.remove(r.group);
      state.rescueRafts.splice(i, 1);
      sfx.playCoins();
      spawnParticles(r.x, 2.0, r.z, 10, 0x58eb85, 2, 5, 0.45, 0.85, 2.5, 0.4, 0.75);
      spawnDamagePopup(r.x, 5.5, r.z, 'CREW RESCUED!', 'heal');
      state.stats.crewsRescued += 1;
      const res = recordContractEvent(CONTRACT_TYPES.CREW_RESCUE, 1);
      if (res?.completedNow && state.activeContract) {
        showToast('ALL SURVIVORS ABOARD! RETURN TO PORT ROYAL TO CLAIM!', 3200);
      } else {
        showToast(`SURVIVORS HAULED ABOARD! (${state.activeContract?.progress || 1}/${state.activeContract?.target || 2})`, 2000);
      }
    }
  }

  // 2. Naval Recon Patrol Buoys
  for (let i = state.reconBuoys.length - 1; i >= 0; i--) {
    const b = state.reconBuoys[i];
    b.group.position.y = getWaveHeight(b.x, b.z, t) * 0.65 + 0.2;
    const sc = 1.0 + Math.sin(t * 3.5 + b.phase) * 0.08;
    b.ring.scale.set(sc, 1, sc);

    if (p && p.alive && Math.hypot(p.x - b.x, p.z - b.z) < p.radius + 8.5) {
      scene.remove(b.group);
      state.reconBuoys.splice(i, 1);
      sfx.playCoins();
      spawnParticles(b.x, 2.4, b.z, 10, 0x62e5ff, 2, 5, 0.45, 0.85, 2.5, 0.4, 0.75);
      spawnDamagePopup(b.x, 6.0, b.z, 'CHARTED!', 'chain');
      const res = recordContractEvent(CONTRACT_TYPES.RECON_PATROL, 1);
      if (res?.completedNow && state.activeContract) {
        showToast('ARCHIPELAGO CHARTED! RETURN TO PORT ROYAL TO CLAIM!', 3200);
      } else {
        showToast(`SECTOR CHARTED! (${state.activeContract?.progress || 1}/${state.activeContract?.target || 3})`, 2000);
      }
    }
  }
}

function spawnActiveContractObjectives() {
  if (!state.activeContract || state.activeContract.status !== 'active') return;
  const remaining = Math.max(1, state.activeContract.target - state.activeContract.progress);
  if (state.activeContract.type === CONTRACT_TYPES.BOSS_HUNT) {
    spawnContractBoss();
  } else if (state.activeContract.type === CONTRACT_TYPES.CREW_RESCUE) {
    spawnCrewRescueMission(remaining);
  } else if (state.activeContract.type === CONTRACT_TYPES.RECON_PATROL) {
    spawnReconPatrolMission(remaining);
  } else if (state.activeContract.type === CONTRACT_TYPES.FORT_ASSAULT) {
    ensureHostileFortStanding();
  }
}

function acceptContractOffer(offerId) {
  if (isActiveContractReadyToClaim()) {
    showToast('CLAIM YOUR COMPLETED CONTRACT FIRST!', 2200);
    return;
  }
  const offer = state.contractBoard.find((o) => o.id === offerId);
  if (!offer) return;
  if (state.activeContract && state.activeContract.id === offer.id) return;

  const prevTitle = state.activeContract ? state.activeContract.title : null;
  clearMissionObjects();
  state.activeContract = cloneOfferAsActive(offer);
  saveCareer();

  spawnActiveContractObjectives();

  sfx.playCoins();
  refreshShopUI();
  updateHUD();

  if (prevTitle) {
    showToast(`ABANDONED "${prevTitle}" • ACCEPTED: ${state.activeContract.title}`, 2800);
  } else if (state.activeContract.type === CONTRACT_TYPES.CONVOY_ESCORT) {
    showToast(`ACCEPTED: ${state.activeContract.title} — SET SAIL TO MEET CONVOY!`, 3000);
  } else if (state.activeContract.type === CONTRACT_TYPES.CREW_RESCUE) {
    showToast(`DISTRESS FLARES SPOTTED! FOLLOW GREEN BLIPS ON RADAR!`, 3200);
  } else if (state.activeContract.type === CONTRACT_TYPES.RECON_PATROL) {
    showToast(`RECON BUOYS MARKED! SAIL THROUGH CYAN MARKERS ON RADAR!`, 3200);
  } else {
    showToast(`CONTRACT ACCEPTED: ${state.activeContract.title} — ${state.activeContract.objective}`, 2800);
  }
}

function abandonActiveContract() {
  if (!state.activeContract || state.activeContract.status !== 'active') return;
  const oldTitle = state.activeContract.title;
  clearMissionObjects();
  state.activeContract = null;
  saveCareer();
  refreshShopUI();
  updateHUD();
  showToast(`CONTRACT ABANDONED: ${oldTitle}`, 2200);
}

function getStreakMultiplier() {
  return Math.min(2.0, 1.0 + state.streak * 0.25);
}

function claimActiveContract({ silent = false } = {}) {
  if (!state.activeContract || state.activeContract.status !== 'ready_to_claim') return null;

  // Atomically clear activeContract before adding currency so reload/re-dock cannot double-pay
  const claimed = state.activeContract;
  state.activeContract = null;
  state.contractsCompleted += 1;
  state.streak += 1;
  const mult = getStreakMultiplier();
  const paidGold = Math.round(claimed.rewardGold * mult);
  const paidXp = Math.round(claimed.rewardXp * mult);
  state.lastCompletedContractType = claimed.type;
  state.gold += paidGold;
  state.xp += paidXp;
  refreshContractBoard();
  saveCareer();

  if (!silent) {
    const p = state.player;
    if (p) {
      spawnParticles(p.x, 3.2, p.z, 18, 0xffe066, 3, 8, 0.55, 1.15, 2.2, 0.45, 0.9);
    }
    sfx.playShipBell();
    const streakNote = mult > 1 ? ` (${mult.toFixed(2)}× STREAK!)` : '';
    if (canPromoteNow()) {
      showToast(`CONTRACT CLAIMED! +${paidGold} GOLD${streakNote} • 👑 PROMOTION READY!`, 3600);
    } else {
      showToast(
        `CONTRACT CLAIMED: ${claimed.title}! +${paidGold} GOLD & +${paidXp} XP${streakNote}`,
        3200
      );
    }
  }

  if (state.shopOpen) refreshShopUI();
  updateHUD();
  return { ...claimed, rewardGold: paidGold, rewardXp: paidXp };
}

function recordContractEvent(eventType, amount = 1) {
  if (!state.activeContract || state.activeContract.status !== 'active') return null;
  const res = advanceContractProgress(state.activeContract, eventType, amount);
  if (!res.changed) return null;
  saveCareer();
  updateHUD();
  if (state.shopOpen) refreshShopUI();
  return res;
}

function handleEscortFailureForContract() {
  if (
    state.activeContract &&
    state.activeContract.type === CONTRACT_TYPES.CONVOY_ESCORT &&
    state.activeContract.status === 'active'
  ) {
    state.activeContract = null;
    refreshContractBoard();
    saveCareer();
    updateHUD();
    if (state.shopOpen) refreshShopUI();
    return true;
  }
  return false;
}

function forfeitContractOnDefeat() {
  if (!state.activeContract) return false;
  state.activeContract = null;
  refreshContractBoard();
  saveCareer();
  updateHUD();
  return true;
}

function getUpgradeCost(type) {
  const base = type === 'cannons' ? 150 : 120;
  const step = type === 'cannons' ? 90 : 80;
  return base + state.upgrades[type] * step;
}

function renderContractsInShop() {
  if (state.contractBoard.length === 0) {
    refreshContractBoard();
  }
  contractsCompletedBadgeEl.textContent = `${state.contractsCompleted} DONE`;

  const active = state.activeContract;
  const readyToClaim = isActiveContractReadyToClaim();

  if (active) {
    activeContractCardEl.classList.remove('hidden');
    activeContractCardEl.classList.toggle('ready', readyToClaim);
    acStatusPillEl.textContent = readyToClaim ? 'READY TO CLAIM' : 'ACTIVE ORDERS';
    acRewardEl.textContent = `+${active.rewardGold} 🪙 • +${active.rewardXp} XP`;
    acTitleEl.textContent = `${getContractIcon(active.type)} ${active.title}`;
    acObjectiveEl.textContent = readyToClaim
      ? `${active.objective} • Complete! Claim at Port Royal`
      : `${active.objective} (${active.progress}/${active.target})`;
    const pct = Math.round((active.progress / Math.max(1, active.target)) * 100);
    acProgressFillEl.style.width = `${pct}%`;
    btnClaimContract.classList.toggle('hidden', !readyToClaim);
    btnClaimContract.textContent = `⚓ CLAIM +${active.rewardGold} 🪙 & +${active.rewardXp} XP`;
    btnAbandonContract.classList.toggle('hidden', readyToClaim);
  } else {
    activeContractCardEl.classList.add('hidden');
  }

  contractBoardListEl.innerHTML = '';
  for (let i = 0; i < state.contractBoard.length; i++) {
    const offer = state.contractBoard[i];
    const isSameActive = Boolean(active && active.id === offer.id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `shop-item contract-offer${isSameActive ? ' is-active' : ''}`;
    btn.disabled = isSameActive || readyToClaim;

    const left = document.createElement('div');
    left.className = 'shop-item-left';

    const titleEl = document.createElement('div');
    titleEl.className = 'shop-item-title';
    titleEl.textContent = `${getContractIcon(offer.type)} ${offer.title}`;

    const subEl = document.createElement('div');
    subEl.className = 'shop-item-sub';
    subEl.textContent =
      offer.type === CONTRACT_TYPES.CONVOY_ESCORT
        ? `${offer.objective} • Bonus at Port`
        : `${offer.objective} • Claim at Port Royal`;

    left.appendChild(titleEl);
    left.appendChild(subEl);

    const right = document.createElement('div');
    right.className = 'contract-offer-right';

    const goldEl = document.createElement('span');
    goldEl.className = 'shop-cost';
    goldEl.textContent = `+${offer.rewardGold} 🪙`;

    const xpEl = document.createElement('span');
    xpEl.className = 'contract-xp';
    xpEl.textContent = `+${offer.rewardXp} XP`;

    const tagEl = document.createElement('span');
    tagEl.className = `contract-action-tag${isSameActive ? ' active' : (active ? ' replace' : '')}`;
    tagEl.textContent = isSameActive
      ? 'ACTIVE'
      : readyToClaim
        ? 'CLAIM FIRST'
        : active
          ? 'REPLACE'
          : 'ACCEPT';

    right.appendChild(goldEl);
    right.appendChild(xpEl);
    right.appendChild(tagEl);

    btn.appendChild(left);
    btn.appendChild(right);
    btn.addEventListener('click', () => {
      sfx.unlock();
      acceptContractOffer(offer.id);
    });
    contractBoardListEl.appendChild(btn);
  }
}

function refreshShopUI() {
  const cur = SHIP_CLASSES[state.rankIdx];
  shopShipHeadingEl.textContent = `${cur.name} REFIT & ADMIRALTY`;
  shopGoldEl.textContent = `🪙 ${state.gold} GOLD`;

  // Admiralty Promotion Card
  if (state.rankIdx >= SHIP_CLASSES.length - 1) {
    promoCardEl.style.display = 'block';
    promoRankNameEl.textContent = 'COMMODORE (MAX RANK)';
    promoStatsEl.textContent = 'You command the flagship Ship of the Line & Royal Squadron!';
    promoXpReqEl.textContent = 'Service Complete';
    promoGoldReqEl.textContent = '👑 Supreme Command';
    btnPromote.disabled = true;
    btnPromote.textContent = 'HIGHEST NAVAL RANK ACHIEVED';
  } else {
    const next = SHIP_CLASSES[state.rankIdx + 1];
    const xpOk = state.xp >= cur.promoXp;
    const goldOk = state.gold >= cur.promoGold;
    const escortDelta = next.escorts - cur.escorts;
    promoCardEl.style.display = 'block';
    promoRankNameEl.textContent = `${next.rank} • ${next.name}`;
    promoStatsEl.textContent = `${next.cannons * 2} Guns • ${next.maxHp} Hull${escortDelta > 0 ? ` • +${escortDelta} Escort` : ''}`;
    promoXpReqEl.textContent = `XP: ${Math.min(state.xp, cur.promoXp)} / ${cur.promoXp}${xpOk ? ' ✓' : ''}`;
    promoGoldReqEl.textContent = `Commission: 🪙 ${cur.promoGold}${goldOk ? ' ✓' : ''}`;
    btnPromote.disabled = !(xpOk && goldOk);
    if (xpOk && goldOk) {
      btnPromote.textContent = `👑 ACCEPT COMMISSION: ${next.name}`;
    } else if (!xpOk) {
      btnPromote.textContent = `NEED ${cur.promoXp - state.xp} MORE SERVICE XP`;
    } else {
      btnPromote.textContent = `NEED 🪙 ${cur.promoGold - state.gold} MORE GOLD`;
    }
  }

  renderContractsInShop();

  // Per-ship capped refits (Max Lv 3)
  const hLv = state.upgrades.hull;
  const hCost = getUpgradeCost('hull');
  upgHullSub.textContent = `Lv ${hLv}/${MAX_REFIT_LEVEL} • +25 Max HP`;
  upgHullCost.textContent = hLv >= MAX_REFIT_LEVEL ? 'MAXED' : `🪙 ${hCost}`;
  upgHullBtn.disabled = hLv >= MAX_REFIT_LEVEL || state.gold < hCost;

  const cLv = state.upgrades.cannons;
  const cCost = getUpgradeCost('cannons');
  upgCannonsSub.textContent = `Lv ${cLv}/${MAX_REFIT_LEVEL} • +12% DMG & Faster Reload`;
  upgCannonsCost.textContent = cLv >= MAX_REFIT_LEVEL ? 'MAXED' : `🪙 ${cCost}`;
  upgCannonsBtn.disabled = cLv >= MAX_REFIT_LEVEL || state.gold < cCost;

  const sLv = state.upgrades.speed;
  const sCost = getUpgradeCost('speed');
  upgSpeedSub.textContent = `Lv ${sLv}/${MAX_REFIT_LEVEL} • +8% Speed & Turn`;
  upgSpeedCost.textContent = sLv >= MAX_REFIT_LEVEL ? 'MAXED' : `🪙 ${sCost}`;
  upgSpeedBtn.disabled = sLv >= MAX_REFIT_LEVEL || state.gold < sCost;

  if (upgEscortBtn) {
    const hasEscorts = SHIP_CLASSES[state.rankIdx].escorts > 0;
    const maxedEscort = state.escortTier >= 1;
    upgEscortSub.textContent = maxedEscort
      ? 'Escorts upgraded to 10-Gun Naval Brigs!'
      : (hasEscorts ? 'Promote AI Escort Sloops → 10-Gun Brigs' : 'Requires Commander Rank (+1 Escort)');
    upgEscortCost.textContent = maxedEscort ? 'MAXED' : '🪙 450';
    upgEscortBtn.disabled = !hasEscorts || maxedEscort || state.gold < 450;
  }

  btnStartEscort.disabled = Boolean(state.merchant && state.merchant.alive);
}

function acceptPromotion() {
  if (!canPromoteNow()) return;
  sfx.unlock();
  const cur = SHIP_CLASSES[state.rankIdx];
  state.xp = Math.max(0, state.xp - cur.promoXp);
  state.gold -= cur.promoGold;
  state.rankIdx += 1;
  // Reset per-ship refits for the brand-new larger vessel!
  state.upgrades = { hull: 0, cannons: 0, speed: 0 };
  refreshContractBoard();
  saveCareer();

  const next = SHIP_CLASSES[state.rankIdx];
  swapPlayerToClass(state.rankIdx, true);
  if (state.player) state.player.hp = state.player.maxHp;
  if (state.harbor) {
    spawnEscortFleet(state.harbor.dockX, state.harbor.dockZ - 6);
  }
  sfx.playShipBell();
  refreshShopUI();
  updateHUD();
  showToast(`👑 PROMOTED TO ${next.rank}! COMMANDING ${next.name}!`, 3800);
}

function buyUpgrade(type) {
  if (state.upgrades[type] >= MAX_REFIT_LEVEL) return;
  const cost = getUpgradeCost(type);
  if (state.gold < cost) return;
  state.gold -= cost;
  state.upgrades[type] += 1;
  saveCareer();
  sfx.playCoins();
  swapPlayerToClass(state.rankIdx, true);
  if (type === 'hull' && state.player) state.player.hp = state.player.maxHp;
  refreshShopUI();
  updateHUD();
  showToast(`SHIP REFIT INSTALLED (LV ${state.upgrades[type]}/${MAX_REFIT_LEVEL})`, 1800);
}

function openCareerLedger() {
  resetJoystick();
  state.shopOpen = true;
  if (streakPillEl) {
    streakPillEl.textContent = `🔥 VOYAGE STREAK: ${state.streak} • ${getStreakMultiplier().toFixed(2)}× CONTRACT REWARDS`;
  }
  careerListEl.innerHTML = '';
  SHIP_CLASSES.forEach((cls, idx) => {
    const row = document.createElement('div');
    const isCur = idx === state.rankIdx;
    const isUnlocked = idx < state.rankIdx;
    row.className = `career-row${isCur ? ' current' : (isUnlocked ? ' unlocked' : '')}`;
    const statusText = isCur ? 'ACTIVE' : (isUnlocked ? 'EARNED ✓' : 'LOCKED');
    row.innerHTML = `
      <div>
        <div class="career-row-title">${cls.rank} • ${cls.name}</div>
        <div class="career-row-sub">${cls.cannons * 2} Guns${cls.chasers ? ` + ${cls.chasers * 2} Chasers` : ''} • ${cls.maxHp} Hull • ${cls.escorts} Escort${cls.escorts === 1 ? '' : 's'}</div>
      </div>
      <span class="career-badge">${statusText}</span>
    `;
    careerListEl.appendChild(row);
  });

  if (statsGridEl) {
    const s = state.stats;
    const items = [
      [s.piratesSunk, 'PIRATES'],
      [s.bossesSunk, 'BOSSES'],
      [s.fortsCaptured, 'FORTS'],
      [s.crewsRescued, 'RESCUED'],
      [s.townsSaved, 'TOWNS'],
      [s.rakingCrits, 'CRITS'],
    ];
    statsGridEl.innerHTML = items
      .map(([v, l]) => `<div class="stat-box"><div class="stat-box-val">${v}</div><div class="stat-box-lbl">${l}</div></div>`)
      .join('');
  }

  if (medalsRowEl) {
    const s = state.stats;
    const medals = [
      ['☠ Corsair Scourge', s.piratesSunk >= 10],
      ['🎯 Master Gunner', s.rakingCrits >= 8],
      ['🏰 Fort Breaker', s.fortsCaptured >= 1],
      ['🆘 Sea Savior', s.crewsRescued >= 3 || s.townsSaved >= 1],
    ];
    medalsRowEl.innerHTML = medals
      .map(([label, earned]) => `<span class="medal-chip${earned ? ' earned' : ''}">${label}</span>`)
      .join('');
  }

  careerOverlayEl.classList.remove('hidden');
  const card = careerOverlayEl.querySelector('.overlay-card');
  if (card) card.scrollTop = 0;
  updateMusicState(0);
}

function drawWorldMap() {
  const ctx = worldMapCtx;
  const w = worldMapCanvas.width;
  const h = worldMapCanvas.height;
  const pad = 16;
  const span = ARENA_RADIUS * 2;
  const toX = (wx) => pad + ((wx + ARENA_RADIUS) / span) * (w - pad * 2);
  const toY = (wz) => pad + ((wz + ARENA_RADIUS) / span) * (h - pad * 2);

  ctx.clearRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(180, 226, 245, 0.14)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 6; i++) {
    const gx = (w / 6) * i;
    const gy = (h / 6) * i;
    ctx.beginPath();
    ctx.moveTo(gx, 0); ctx.lineTo(gx, h);
    ctx.moveTo(0, gy); ctx.lineTo(w, gy);
    ctx.stroke();
  }

  const labeled = new Set();
  for (const isl of state.islands) {
    const mx = toX(isl.x);
    const my = toY(isl.z);
    const mr = Math.max(2.5, (isl.radius / span) * (w - pad * 2));
    ctx.fillStyle = '#d9c27e';
    ctx.beginPath(); ctx.arc(mx, my, mr + 1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4ea340';
    ctx.beginPath(); ctx.arc(mx, my, mr * 0.72, 0, Math.PI * 2); ctx.fill();

    if (!isl.isHarborPart && !labeled.has(isl.name)) {
      labeled.add(isl.name);
      ctx.fillStyle = 'rgba(232, 246, 255, 0.72)';
      ctx.font = 'bold 7px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isl.name, mx, my + mr + 8);
    }
  }

  if (state.harbor) {
    const hx = toX(state.harbor.dockX);
    const hy = toY(state.harbor.dockZ);
    ctx.fillStyle = '#ffe066';
    ctx.strokeStyle = '#142636';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(hx, hy, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe899';
    ctx.font = 'bold 8px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PORT ROYAL', hx, hy + 14);
  }

  for (const town of state.towns) {
    const tx = toX(town.x), ty = toY(town.z);
    ctx.fillStyle = town.underAttack ? '#ff8c2b' : '#dff6ff';
    ctx.strokeStyle = town.underAttack ? '#ff3b30' : '#183c54';
    ctx.lineWidth = 1.4;
    ctx.fillRect(tx - 4, ty - 4, 8, 8);
    ctx.strokeRect(tx - 4, ty - 4, 8, 8);
  }

  for (const fort of state.forts) {
    const fx = toX(fort.x), fy = toY(fort.z);
    ctx.fillStyle = fort.status === 'friendly' ? '#34d96e' : (fort.status === 'capturable' ? '#ffd84d' : '#ff3b30');
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 1.4;
    ctx.fillRect(fx - 4.5, fy - 4.5, 9, 9);
    ctx.strokeRect(fx - 4.5, fy - 4.5, 9, 9);
  }

  for (const r of state.rescueRafts) {
    const rx = toX(r.x), ry = toY(r.z);
    ctx.fillStyle = '#58eb85';
    ctx.beginPath(); ctx.arc(rx, ry, 4, 0, Math.PI * 2); ctx.fill();
  }
  for (const b of state.reconBuoys) {
    const bx = toX(b.x), by = toY(b.z);
    ctx.fillStyle = '#62e5ff';
    ctx.fillRect(bx - 3.5, by - 3.5, 7, 7);
  }
  if (state.merchant && state.merchant.alive) {
    const mx = toX(state.merchant.x), my = toY(state.merchant.z);
    ctx.fillStyle = '#4dc8ff';
    ctx.strokeStyle = '#fff5c2';
    ctx.fillRect(mx - 4, my - 4, 8, 8);
    ctx.strokeRect(mx - 4, my - 4, 8, 8);
  }

  for (const pir of state.pirates) {
    if (!pir.alive) continue;
    const px = toX(pir.x), py = toY(pir.z);
    ctx.fillStyle = pir.isBoss ? '#ff3326' : '#ff8a5c';
    ctx.beginPath(); ctx.arc(px, py, pir.isBoss ? 5 : 3.2, 0, Math.PI * 2); ctx.fill();
    if (pir.isBoss) {
      ctx.strokeStyle = '#ffe066';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  if (state.player) {
    const px = toX(state.player.x), py = toY(state.player.z);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-state.player.yaw);
    ctx.fillStyle = '#fff7cc';
    ctx.strokeStyle = '#142636';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -7); ctx.lineTo(4.8, 5); ctx.lineTo(0, 2.5); ctx.lineTo(-4.8, 5);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}

function openWorldMap() {
  if (!state.running || state.gameOver) return;
  resetJoystick();
  state.shopOpen = true;
  drawWorldMap();
  mapOverlayEl.classList.remove('hidden');
}

function applyGraphicsSetting() {
  const high = state.settings.highGfx;
  renderer.setPixelRatio(high ? Math.min(window.devicePixelRatio, 2) : 1);
  renderer.shadowMap.enabled = high;
  sunLight.castShadow = high;
  if (setGfxVal) setGfxVal.textContent = high ? 'HIGH' : 'SAVER';
}

function syncSettingsUI() {
  if (setMusicVal) setMusicVal.textContent = state.settings.music ? 'ON' : 'OFF';
  if (setSfxVal) setSfxVal.textContent = state.settings.sfx ? 'ON' : 'OFF';
  if (setGfxVal) setGfxVal.textContent = state.settings.highGfx ? 'HIGH' : 'SAVER';
  sfx.setMusicEnabled(state.settings.music);
  sfx.setSfxEnabled(state.settings.sfx);
  applyGraphicsSetting();
}

function startEscortMission() {
  if (!spawnMerchantConvoy({ showLaunchToast: false })) return;

  state.shopOpen = false;
  shopOverlayEl.classList.add('hidden');
  castOffFromPort();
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
    saveCareer();
    const contractRes = recordContractEvent(CONTRACT_TYPES.CONVOY_ESCORT, 1);
    sfx.playShipBell();
    spawnParticles(h.dockX, 3.0, h.dockZ, 18, 0xffe066, 3, 8, 0.6, 1.2, 2, 0.5, 1.0);
    if (contractRes?.completedNow) {
      showToast(
        state.docked
          ? 'CONVOY SAFE! +400 GOLD • CLAIM CONTRACT REWARD IN HARBOR!'
          : 'CONVOY SAFE! +400 GOLD • RETURN TO PORT ROYAL TO CLAIM CONTRACT!',
        3600
      );
    } else if (canPromoteNow()) {
      showToast('CONVOY SAFE! +400 GOLD • 👑 PROMOTION READY AT PORT ROYAL!', 3600);
    } else {
      showToast('MERCHANT CONVOY SAFE AT PORT ROYAL! +400 GOLD & +60 XP!', 3200);
    }
  }
}

// ============================================================================
// FLOATING GOLDEN SALVAGE CRATES (DROPPED BY SUNK PIRATES)
// ============================================================================
const crateBodyGeo = new THREE.BoxGeometry(1.7, 1.2, 1.3);
const crateBandGeo = new THREE.BoxGeometry(1.82, 0.32, 1.42);
const crateRingGeo = new THREE.RingGeometry(1.35, 1.85, 12);
crateRingGeo.rotateX(-Math.PI / 2);
const crateBodyMat = new THREE.MeshStandardMaterial({ color: 0x6b3e1b, flatShading: true, roughness: 0.8 });
const crateGoldMat = new THREE.MeshStandardMaterial({ color: 0xf5c84c, flatShading: true, roughness: 0.45, emissive: 0x3b2600 });
const crateRingMat = new THREE.MeshBasicMaterial({
  color: 0xffe47a,
  transparent: true,
  opacity: 0.48,
  side: THREE.DoubleSide,
  depthWrite: false,
});

function spawnSalvageCrate(x, z) {
  const grp = new THREE.Group();
  const body = new THREE.Mesh(crateBodyGeo, crateBodyMat);
  const band = new THREE.Mesh(crateBandGeo, crateGoldMat);
  band.position.y = 0.22;
  const ring = new THREE.Mesh(crateRingGeo, crateRingMat);
  ring.position.y = -0.05;
  grp.add(body, band, ring);
  grp.position.set(x, 0.4, z);
  scene.add(grp);
  state.crates.push({ mesh: grp, x, z, phase: Math.random() * Math.PI * 2 });
}

function updateSalvageCrates(dt) {
  const p = state.player;
  if (state.crates.length > 0) {
    crateRingMat.opacity = 0.34 + 0.24 * (0.5 + 0.5 * Math.sin(state.time * 4.2));
  }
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
      spawnParticles(c.x, 1.8, c.z, 8, 0xffe066, 2, 5, 0.4, 0.8, 2, 0.35, 0.65);
      const contractRes = recordContractEvent(CONTRACT_TYPES.SALVAGE_RECOVERY, 1);
      if (contractRes?.completedNow && state.activeContract) {
        sfx.playShipBell();
        showToast(
          `CONTRACT COMPLETE: ${state.activeContract.title}! RETURN TO PORT ROYAL TO CLAIM`,
          3200
        );
      } else if (contractRes?.changed && state.activeContract) {
        sfx.playCoins();
        showToast(
          `SALVAGE RECOVERED! +${heal} HULL • CONTRACT ${state.activeContract.progress}/${state.activeContract.target}`,
          2000
        );
      } else {
        sfx.playCoins();
        showToast(`SALVAGE RECOVERED! +${heal} HULL`, 1600);
      }
    }
  }
}

// ============================================================================
// CONTROLS: FLOATING SHIP'S WHEEL DRAG JOYSTICK + KEYBOARD
// ============================================================================
const input = {
  joyActive: false,
  joyX: 0, // -1..1
  joyY: 0, // -1..1
  keys: {},
};

const WHEEL_MAX_RADIUS = 36;
const WHEEL_EDGE_MARGIN = 8;
const INTERACTIVE_HUD_SELECTOR =
  'button, a, input, select, textarea, [role="button"], .stance-toggle, .skills-col, .dock-bar, .overlay';

let wheelPointerId = null;
let wheelOriginX = 0;
let wheelOriginY = 0;

function hasOpenOverlay() {
  return (
    state.shopOpen ||
    state.paused ||
    !shopOverlayEl.classList.contains('hidden') ||
    !careerOverlayEl.classList.contains('hidden') ||
    !mapOverlayEl.classList.contains('hidden') ||
    !settingsOverlayEl.classList.contains('hidden') ||
    !pauseOverlayEl.classList.contains('hidden') ||
    !overlayEl.classList.contains('hidden')
  );
}

function clearAllInputs() {
  resetJoystick();
  for (const code of Object.keys(input.keys)) {
    input.keys[code] = false;
  }
}

let resetClockOnNextFrame = false;

function pauseGame(reason = 'blur') {
  clearAllInputs();
  resetClockOnNextFrame = true;
  if (!state.running || state.gameOver || state.paused || state.docked) return;
  if (
    state.shopOpen ||
    !shopOverlayEl.classList.contains('hidden') ||
    !careerOverlayEl.classList.contains('hidden') ||
    !overlayEl.classList.contains('hidden')
  ) {
    return;
  }
  state.paused = true;
  sfx.setPaused(true);
  if (pauseDescEl) {
    pauseDescEl.textContent =
      reason === 'hidden'
        ? 'Paused automatically when you left the tab. Your fleet is holding position.'
        : reason === 'manual'
          ? 'Your fleet is holding position. Resume when ready to sail.'
          : 'Paused automatically when the window lost focus. Resume when ready.';
  }
  pauseOverlayEl.classList.remove('hidden');
}

function resumeGame() {
  clearAllInputs();
  resetClockOnNextFrame = true;
  lastTs = performance.now();
  if (!state.paused) return;
  state.paused = false;
  pauseOverlayEl.classList.add('hidden');
  sfx.setPaused(false);
  updateMusicState(0);
}

function isInteractiveHudTarget(target) {
  return target instanceof Element && Boolean(target.closest(INTERACTIVE_HUD_SELECTOR));
}

function getSafeAreaInsets() {
  if (!wheelLayer) return { top: 0, right: 0, bottom: 0, left: 0 };
  const cs = window.getComputedStyle(wheelLayer);
  return {
    top: parseFloat(cs.paddingTop) || 0,
    right: parseFloat(cs.paddingRight) || 0,
    bottom: parseFloat(cs.paddingBottom) || 0,
    left: parseFloat(cs.paddingLeft) || 0,
  };
}

function positionFloatingWheel(localX, localY, shellRect) {
  const safe = getSafeAreaInsets();
  const halfW = (wheelZone.offsetWidth || 112) / 2;
  const halfH = (wheelZone.offsetHeight || 112) / 2;

  const minX = safe.left + WHEEL_EDGE_MARGIN + halfW;
  const maxX = Math.max(minX, shellRect.width - safe.right - WHEEL_EDGE_MARGIN - halfW);
  const minY = safe.top + WHEEL_EDGE_MARGIN + halfH;
  const maxY = Math.max(minY, shellRect.height - safe.bottom - WHEEL_EDGE_MARGIN - halfH);

  const clampedX = THREE.MathUtils.clamp(localX, minX, maxX);
  const clampedY = THREE.MathUtils.clamp(localY, minY, maxY);

  wheelZone.style.left = `${clampedX}px`;
  wheelZone.style.top = `${clampedY}px`;
}

function updateJoystickFromClient(clientX, clientY) {
  let dx = clientX - wheelOriginX;
  let dy = clientY - wheelOriginY;
  const dist = Math.hypot(dx, dy);
  if (dist > WHEEL_MAX_RADIUS) {
    dx = (dx / dist) * WHEEL_MAX_RADIUS;
    dy = (dy / dist) * WHEEL_MAX_RADIUS;
  }
  input.joyX = dx / WHEEL_MAX_RADIUS;
  input.joyY = dy / WHEEL_MAX_RADIUS;
  wheelKnob.style.transform = `translate(${dx}px, ${dy}px)`;
  wheelSvg.style.transform = `rotate(${input.joyX * 75}deg)`;
}

function resetJoystick() {
  if (wheelPointerId !== null) {
    const activeId = wheelPointerId;
    wheelPointerId = null;
    try {
      if (phoneShell.hasPointerCapture && phoneShell.hasPointerCapture(activeId)) {
        phoneShell.releasePointerCapture(activeId);
      }
    } catch {
      // ignore capture release errors
    }
  }
  input.joyActive = false;
  input.joyX = 0;
  input.joyY = 0;
  wheelZone.classList.remove('active');
  wheelKnob.style.transform = 'translate(0px, 0px)';
  wheelSvg.style.transform = 'rotate(0deg)';
}

phoneShell.addEventListener('pointerdown', (e) => {
  if (wheelPointerId !== null) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  if (state.gameOver || hasOpenOverlay()) return;
  if (isInteractiveHudTarget(e.target)) return;

  const shellRect = phoneShell.getBoundingClientRect();
  const localX = e.clientX - shellRect.left;
  const localY = e.clientY - shellRect.top;

  const inBottomLeftQuadrant =
    localX >= 0 &&
    localX <= shellRect.width * 0.5 &&
    localY >= shellRect.height * 0.5 &&
    localY <= shellRect.height;
  if (!inBottomLeftQuadrant) return;

  e.preventDefault();
  sfx.unlock();

  if (state.docked && !state.shopOpen) {
    if (performance.now() < (state.dockLockUntil || 0)) return;
    castOffFromPort();
  }

  wheelPointerId = e.pointerId;
  wheelOriginX = e.clientX;
  wheelOriginY = e.clientY;
  input.joyActive = true;
  input.joyX = 0;
  input.joyY = 0;

  positionFloatingWheel(localX, localY, shellRect);
  wheelKnob.style.transform = 'translate(0px, 0px)';
  wheelSvg.style.transform = 'rotate(0deg)';
  wheelZone.classList.add('active');

  try {
    phoneShell.setPointerCapture(e.pointerId);
  } catch {
    // fallback relies on window pointer listeners
  }
});

window.addEventListener('pointermove', (e) => {
  if (!input.joyActive || e.pointerId !== wheelPointerId) return;
  updateJoystickFromClient(e.clientX, e.clientY);
});

function releaseJoystick(e) {
  if (e.pointerId !== wheelPointerId) return;
  resetJoystick();
}
window.addEventListener('pointerup', releaseJoystick);
window.addEventListener('pointercancel', releaseJoystick);
phoneShell.addEventListener('lostpointercapture', releaseJoystick);

window.addEventListener('blur', () => {
  pauseGame('blur');
});
window.addEventListener('pagehide', () => {
  sfx.setHidden(true);
  pauseGame('hidden');
});
window.addEventListener('pageshow', () => {
  sfx.setHidden(Boolean(document.hidden));
});
window.addEventListener('focus', () => {
  clearAllInputs();
  resetClockOnNextFrame = true;
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    sfx.setHidden(true);
    pauseGame('hidden');
  } else {
    sfx.setHidden(false);
    clearAllInputs();
    resetClockOnNextFrame = true;
  }
});

pauseResumeBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  sfx.unlock();
  resumeGame();
});

window.addEventListener('keydown', (e) => {
  sfx.unlock();
  if (state.paused) {
    if (e.code === 'Escape' || e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyP') {
      e.preventDefault();
      resumeGame();
    }
    return;
  }
  if ((e.code === 'Escape' || e.code === 'KeyP') && state.running && !state.gameOver && !state.docked && !hasOpenOverlay()) {
    e.preventDefault();
    pauseGame('manual');
    return;
  }
  if (hasOpenOverlay()) return;
  input.keys[e.code] = true;
  if (state.docked && !state.shopOpen && !e.repeat && performance.now() >= (state.dockLockUntil || 0) && ['KeyW', 'KeyA', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
    castOffFromPort();
  }
  if (e.code === 'Digit1') triggerSkill('fullsail');
  if (e.code === 'Digit2') triggerSkill('repair');
  if (e.code === 'Digit3') triggerSkill('grapeshot');
  if (e.code === 'Digit4') triggerSkill('chainshot');
  if (e.code === 'KeyM') openWorldMap();
});
window.addEventListener('keyup', (e) => {
  input.keys[e.code] = false;
});

rankPillBtn.addEventListener('click', () => {
  sfx.unlock();
  openCareerLedger();
});

careerCloseBtn.addEventListener('click', () => {
  state.shopOpen = false;
  resetClockOnNextFrame = true;
  careerOverlayEl.classList.add('hidden');
  updateMusicState(0);
});

careerResetBtn.addEventListener('click', () => {
  localStorage.removeItem(SAVE_KEY);
  state.rankIdx = 0;
  state.xp = 0;
  state.gold = 0;
  state.wave = 1;
  state.upgrades = { hull: 0, cannons: 0, speed: 0 };
  state.activeContract = null;
  state.contractsCompleted = 0;
  state.lastCompletedContractType = null;
  refreshContractBoard();
  state.shopOpen = false;
  careerOverlayEl.classList.add('hidden');
  startWave(1, { reason: 'reset' });
});

btnPromote.addEventListener('click', () => acceptPromotion());
btnClaimContract.addEventListener('click', () => {
  sfx.unlock();
  claimActiveContract();
});
btnAbandonContract.addEventListener('click', () => {
  sfx.unlock();
  abandonActiveContract();
});
dockClaimBtn.addEventListener('click', () => {
  sfx.unlock();
  claimActiveContract();
});

muteBtn.addEventListener('click', () => {
  sfx.unlock();
  const muted = sfx.toggleMute();
  muteBtn.textContent = muted ? '🔇' : '🔊';
});

drydockBtn.addEventListener('click', () => {
  sfx.unlock();
  resetJoystick();
  state.shopOpen = true;
  refreshShopUI();
  shopOverlayEl.classList.remove('hidden');
  const card = shopOverlayEl.querySelector('.overlay-card');
  if (card) card.scrollTop = 0;
  updateMusicState(0);
});

castoffBtn.addEventListener('click', () => {
  sfx.unlock();
  castOffFromPort();
});

dawnBtn.addEventListener('click', () => {
  sfx.unlock();
  if (!state.docked) return;
  state.dayTime = 0.08; // Crisp sunlit sunrise!
  dawnBtn.classList.add('hidden');
  showToast('☀ ANCHORED UNTIL DAWN — FAIR WINDS!', 2200);
});

shopCloseBtn.addEventListener('click', () => {
  state.shopOpen = false;
  resetClockOnNextFrame = true;
  shopOverlayEl.classList.add('hidden');
  updateMusicState(0);
});

upgHullBtn.addEventListener('click', () => buyUpgrade('hull'));
upgCannonsBtn.addEventListener('click', () => buyUpgrade('cannons'));
upgSpeedBtn.addEventListener('click', () => buyUpgrade('speed'));
if (upgEscortBtn) {
  upgEscortBtn.addEventListener('click', () => {
    if (state.escortTier >= 1 || SHIP_CLASSES[state.rankIdx].escorts <= 0 || state.gold < 450) return;
    state.gold -= 450;
    state.escortTier = 1;
    saveCareer();
    sfx.playFanfare();
    if (state.harbor) spawnEscortFleet(state.harbor.dockX, state.harbor.dockZ - 6);
    refreshShopUI();
    updateHUD();
    showToast('⚓ ESCORT SQUADRON UPGRADED TO 10-GUN BRIGS!', 2600);
  });
}
btnStartEscort.addEventListener('click', () => startEscortMission());

radarBtn.addEventListener('click', () => {
  sfx.unlock();
  openWorldMap();
});
mapCloseBtn.addEventListener('click', () => {
  state.shopOpen = false;
  mapOverlayEl.classList.add('hidden');
});

settingsBtn.addEventListener('click', () => {
  sfx.unlock();
  resetJoystick();
  state.shopOpen = true;
  syncSettingsUI();
  settingsOverlayEl.classList.remove('hidden');
});
settingsCloseBtn.addEventListener('click', () => {
  state.shopOpen = false;
  settingsOverlayEl.classList.add('hidden');
});
setMusicBtn.addEventListener('click', () => {
  state.settings.music = !state.settings.music;
  syncSettingsUI();
  saveCareer();
});
setSfxBtn.addEventListener('click', () => {
  state.settings.sfx = !state.settings.sfx;
  syncSettingsUI();
  saveCareer();
});
setGfxBtn.addEventListener('click', () => {
  state.settings.highGfx = !state.settings.highGfx;
  syncSettingsUI();
  saveCareer();
});

// Fleet Stance Toggle (LINE | PROTECT | HUNT)
function setFleetStance(mode) {
  state.stance = mode;
  btnStanceLine.classList.toggle('active', mode === 'LINE');
  btnStanceProtect.classList.toggle('active', mode === 'PROTECT');
  if (btnStanceHunt) btnStanceHunt.classList.toggle('active', mode === 'HUNT');
  const label = mode === 'LINE' ? 'LINE AHEAD' : (mode === 'PROTECT' ? 'PROTECT FLAGSHIP' : 'HUNT RAIDERS');
  showToast(`FLEET STANCE: ${label}`, 1500);
}
btnStanceLine.addEventListener('click', () => setFleetStance('LINE'));
btnStanceProtect.addEventListener('click', () => setFleetStance('PROTECT'));
if (btnStanceHunt) btnStanceHunt.addEventListener('click', () => setFleetStance('HUNT'));

// Active Skills
function triggerSkill(name) {
  if (!state.running || state.gameOver || state.paused || state.shopOpen || !state.player?.alive) return;
  const sk = state.skills[name];
  if (!sk || sk.cd > 0) return;

  sfx.unlock();
  sk.cd = sk.maxCd;
  if (name === 'fullsail') {
    sk.active = 5.0;
    sfx.playBosunWhistle();
    showToast('FULL SAIL! SPEED BOOST', 1600);
  } else if (name === 'repair') {
    const heal = Math.round(state.player.maxHp * 0.35);
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + heal);
    spawnParticles(state.player.x, 2.2, state.player.z, 10, 0x58eb85, 2, 5, 0.5, 0.9, 2.5, 0.45, 0.85);
    spawnDamagePopup(state.player.x, 6.5, state.player.z, `+${heal} HULL`, 'heal');
    showToast(`HULL REPAIRED +${heal}`, 1600);
  } else if (name === 'grapeshot') {
    fireBroadside(state.player, -1, true, false);
    fireBroadside(state.player, 1, true, false);
    showToast('GRAPE SHOT VOLLEY!', 1500);
  } else if (name === 'chainshot') {
    fireBroadside(state.player, -1, false, true);
    fireBroadside(state.player, 1, false, true);
    showToast('CHAIN SHOT — SHRED THEIR SAILS!', 1600);
  }
}

btnFullSail.addEventListener('click', () => triggerSkill('fullsail'));
btnRepair.addEventListener('click', () => triggerSkill('repair'));
btnGrapeShot.addEventListener('click', () => triggerSkill('grapeshot'));
btnChainShot.addEventListener('click', () => triggerSkill('chainshot'));

factionBritishBtn.addEventListener('click', () => {
  state.faction = 'british';
  factionBritishBtn.classList.add('active');
  factionSpanishBtn.classList.remove('active');
  sfx.unlock();
  updateMusicState(0);
});

factionSpanishBtn.addEventListener('click', () => {
  state.faction = 'spanish';
  factionSpanishBtn.classList.add('active');
  factionBritishBtn.classList.remove('active');
  sfx.unlock();
  updateMusicState(0);
});

titleStartBtn.addEventListener('click', () => {
  sfx.unlock();
  titleOverlayEl.classList.add('hidden');
  saveCareer();
  if (state.player) {
    swapPlayerToClass(state.rankIdx, true);
    spawnEscortFleet(state.player.x, state.player.z + 10);
  }
  if (state.harbor && state.harbor.fortFlag) {
    state.harbor.fortFlag.material.map = getFactionFlagTexture(state.faction);
    state.harbor.fortFlag.material.needsUpdate = true;
  }
  state.forts.forEach((f) => {
    if (f.friendlyFlag) {
      f.friendlyFlag.material.map = getFactionFlagTexture(state.faction);
      f.friendlyFlag.material.needsUpdate = true;
    }
  });
  state.running = true;
  updateMusicState(0);
  showToast(
    state.faction === 'spanish' ? 'SPANISH ARMADA COMMISSION ACTIVE!' : 'ROYAL NAVY COMMISSION ACTIVE!',
    2200
  );
});

overlayBtnEl.addEventListener('click', () => {
  sfx.unlock();
  overlayEl.classList.add('hidden');
  const won = Boolean(state.player && state.player.alive);
  startWave(won ? state.wave + 1 : 1, { reason: won ? 'wave' : 'defeat' });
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

  const bonusHp = state.upgrades.hull * 25;
  const speedMul = 1 + state.upgrades.speed * 0.08;
  const totalHp = cls.maxHp + bonusHp;

  state.player = createShip({
    team: 'player',
    modelTemplate: assets[cls.key],
    x,
    z,
    yaw,
    maxHp: totalHp,
    maxSpeed: cls.maxSpeed * speedMul,
    turnRate: cls.turnRate * speedMul,
    scale: 1.0,
    cannons: cls.cannons,
    chasers: cls.chasers || 0,
    broadsideRange: cls.broadsideRange,
    radius: cls.radius,
    wakeOffset: cls.wakeOffset,
    beamOffset: cls.beamOffset,
    cannonSpan: cls.cannonSpan,
    cannonY: cls.cannonY,
  });
  state.player.hp = Math.round(totalHp * hpRatio);
  spawnParticles(x, 3.0, z, 12, 0xffe082, 3, 7, 0.45, 0.9, 2, 0.5, 1.0);
  updateHUD();
}

// ============================================================================
// WAVE / MISSION SETUP
// ============================================================================
function clearDynamicEntities() {
  if (state.player) scene.remove(state.player.root);
  state.escorts.forEach((e) => scene.remove(e.root));
  if (state.merchant) {
    scene.remove(state.merchant.root);
    state.merchant = null;
  }
  state.pirates.forEach((p) => scene.remove(p.root));
  state.crates.forEach((c) => scene.remove(c.mesh));

  for (let i = 0; i < pendingShotCount; i++) {
    pendingShotPool[i].ship = null;
  }
  pendingShotCount = 0;
  projectileCount = 0;
  particleCount = 0;
  wakeCount = 0;
  ballMesh.count = 0;
  particleMesh.count = 0;
  wakeMesh.count = 0;

  state.escorts = [];
  state.pirates = [];
  state.crates = [];
}

const BOSS_NAMES = [
  "BLACKBEARD'S QUEEN ANNE",
  'EL DIABLO DEL CARIBE',
  "CAPTAIN VANE'S RANGER",
  'THE CRIMSON KRAKEN',
  "CALICO JACK'S DREAD",
];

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

    // Spawn a Dread Pirate Galleon on wave 3+ (or Brig Boss on wave 2) as the flagship raider!
    const isGalleon = i === 0 && (waveNum >= 3 || state.rankIdx >= 2);
    const isBoss = i === 0 && waveNum >= 2;
    const isFireShip = i === count - 1 && waveNum >= 3;
    const pir = createShip({
      team: 'pirate',
      modelTemplate: isGalleon ? assets.pirateGalleon : (isBoss ? assets.pirateBrig : assets.pirateSloop),
      x: sx,
      z: sz,
      yaw: Math.random() * Math.PI * 2,
      maxHp: isGalleon ? 310 + waveNum * 30 : (isBoss ? 185 + waveNum * 25 : (isFireShip ? 55 : 75 + (waveNum - 1) * 18)),
      maxSpeed: isFireShip ? 13.4 : (isGalleon ? 8.6 : (isBoss ? 9.2 : 9.6 + Math.min(2.5, waveNum * 0.35))),
      turnRate: isFireShip ? 1.35 : (isGalleon ? 0.80 : (isBoss ? 0.92 : 1.05)),
      scale: isGalleon ? 1.0 : (isBoss ? 1.04 : (isFireShip ? 0.86 : 0.98)),
      cannons: isGalleon ? 7 : (isBoss ? 5 : 3),
      broadsideRange: isGalleon ? 46 : (isBoss ? 40 : 34),
      radius: isGalleon ? 7.0 : (isBoss ? 5.6 : 4.2),
      wakeOffset: isGalleon ? 8.2 : (isBoss ? 6.4 : 4.4),
      beamOffset: isGalleon ? 3.2 : (isBoss ? 2.7 : 2.15),
      cannonSpan: isGalleon ? 7.6 : (isBoss ? 5.2 : 3.4),
      cannonY: isGalleon ? 1.95 : (isBoss ? 1.65 : 1.45),
    });
    pir.isBoss = isBoss;
    pir.isGalleon = isGalleon;
    pir.isFireShip = isFireShip;
    if (isBoss) {
      pir.bossTitle = BOSS_NAMES[(waveNum + state.rankIdx) % BOSS_NAMES.length];
      attachBossRing(pir);
    }
    state.pirates.push(pir);
  }
}

function startWave(waveNum, { reason = 'wave' } = {}) {
  clearAllInputs();
  state.paused = false;
  state.combatMusicTimer = 0;
  sfx.setPaused(false);
  pauseOverlayEl.classList.add('hidden');
  resetClockOnNextFrame = true;
  clearDynamicEntities();
  state.wave = waveNum;
  state.bountyTarget = 2 + waveNum;
  state.bountySunk = 0;
  state.unclaimedBounties = 0;
  state.contractComplete = false;
  if (reason === 'defeat' || reason === 'reset') {
    state.activeContract = null;
    refreshContractBoard();
    if (reason === 'defeat') saveCareer();
  } else if (state.contractBoard.length === 0) {
    refreshContractBoard();
  }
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

  // Spawn AI Escort fleet matching current naval rank (0 for Lieutenant, 1 for Commander, 2 for Capitán/Commodore)
  spawnEscortFleet(0, 26);

  // Spawn distant pirate patrols across the open sea!
  spawnPiratePatrols(waveNum, state.bountyTarget);

  // Ensure any persisted active contract has live targets on sea after reload/wave start
  ensureActiveContractEntities({ launchConvoyIfDocked: false });

  // Snap camera smoothly behind harbor spawn so Port Royal Fort & Docks are visible!
  const cls = SHIP_CLASSES[state.rankIdx];
  camCombatBlend = 0;
  camLookAheadX = 0;
  camLookAheadZ = 0;
  camFocusX = 0;
  camFocusZ = 0;
  camera.position.set(10, cls.camHeight, 26 + cls.camDist);
  camTarget.set(0, 1.5, 22);
  camera.lookAt(camTarget);

  updateHUD();
  updateEdgeIndicators();
  radarAccum = RADAR_UPDATE_INTERVAL;
  if (reason !== 'init') {
    updateMusicState(0);
  }

  if (reason === 'init' && state.activeContract) {
    const c = state.activeContract;
    if (c.status === 'ready_to_claim') {
      showToast(`CONTRACT READY: ${c.title} — RETURN TO PORT ROYAL TO CLAIM!`, 3400);
    } else if (c.type === CONTRACT_TYPES.CONVOY_ESCORT) {
      showToast(`ESCORT CONTRACT: MEET MERCHANT CONVOY (BLUE ON RADAR)!`, 3400);
    } else {
      showToast(`CONTRACT ACTIVE: ${c.title} (${c.progress}/${c.target})`, 3200);
    }
  } else {
    showToast(`PORT ROYAL • HUNT ${state.bountyTarget} PIRATES & RETURN TO DOCKS FOR REWARD`, 3400);
  }
}

// ============================================================================
// DAMAGE, SINKING & PROGRESSION
// ============================================================================
function damageShip(ship, amount, hitX, hitY, hitZ, { isRaking = false, isChainShot = false } = {}) {
  if (!ship.alive) return;
  const finalAmt = isRaking ? Math.round(amount * 1.5) : amount;
  ship.hp = Math.max(0, ship.hp - finalAmt);
  ship.hitFlash = 0.16;

  if (isRaking && ship.team === 'pirate') {
    state.stats.rakingCrits += 1;
  }
  if (isChainShot) {
    ship.sailSlowTimer = 6.0;
    spawnDamagePopup(ship.x, 8.2, ship.z, 'SAILS TORN!', 'chain');
  }
  spawnDamagePopup(
    hitX,
    hitY + 3.8,
    hitZ,
    isRaking ? `-${finalAmt} RAKING!` : `-${finalAmt}`,
    isRaking ? 'crit' : ''
  );

  // Provoking a patrolling pirate immediately draws its aggro
  if (ship.team === 'pirate' && ship.aiState !== 'ENGAGE') {
    ship.aiState = 'ENGAGE';
  }
  if (ship.team === 'player') {
    markCombatActivity(7.5);
  } else if (
    ship.team === 'pirate' &&
    state.player &&
    Math.hypot(ship.x - state.player.x, ship.z - state.player.z) < 110
  ) {
    markCombatActivity(7.0);
  }

  spawnParticles(hitX, hitY, hitZ, isRaking ? 9 : 5, 0xd8a86a, 3, 7, 0.35, 0.65, -14, 0.3, 0.65);
  spawnParticles(hitX, hitY, hitZ, isRaking ? 6 : 3, isRaking ? 0xffe066 : 0xffaa3b, 2, 5, 0.18, 0.32, 1, 0.35, 0.6);
  sfx.playHit(isRaking);

  if (ship.hp <= 0) {
    ship.alive = false;
    ship.sinking = true;
    ship.sinkTimer = 0;
    sfx.playSink();
    spawnParticles(ship.x, 2.5, ship.z, 14, 0x3b3d42, 3, 8, 0.8, 1.5, 2.5, 0.9, 1.8);
    spawnParticles(ship.x, 2.0, ship.z, 10, 0xff7b29, 2, 6, 0.4, 0.8, 1, 0.6, 1.2);

    if (ship.team === 'pirate') {
      state.stats.piratesSunk += 1;
      if (ship.isBoss) state.stats.bossesSunk += 1;
      spawnSalvageCrate(ship.x, ship.z);
      const bountyWorth = ship.isBoss ? 2 : 1;
      state.unclaimedBounties += bountyWorth;
      if (ship.raidingTown) {
        state.stats.townsSaved += 1;
        const town = ship.raidingTown;
        town.underAttack = false;
        town.raider = null;
        state.gold += 120;
        state.xp += 35;
        saveCareer();
        sfx.playCoins();
        spawnDamagePopup(ship.x, 8.5, ship.z, 'TOWN SAVED! +120 🪙', 'heal');
        showToast(`🛡 ${town.name} DEFENDED! +120 GOLD & +35 XP!`, 3000);
      }
      if (!ship.isConvoyRaider && !ship.isContractSpawn && !ship.raidingTown) {
        state.bountySunk += 1;
      }
      const pirateRes = recordContractEvent(CONTRACT_TYPES.PIRATE_HUNT, 1);
      const bossRes = ship.isBoss ? recordContractEvent(CONTRACT_TYPES.BOSS_HUNT, 1) : null;
      const contractRes = bossRes || pirateRes;

      if (state.bountySunk >= state.bountyTarget && !state.contractComplete) {
        state.contractComplete = true;
        sfx.playShipBell();
        if (contractRes?.completedNow && state.activeContract) {
          showToast('BOUNTY & CONTRACT COMPLETE! RETURN TO PORT ROYAL TO CLAIM!', 3400);
        } else {
          showToast(`ALL ${state.bountyTarget} PIRATES SUNK! RETURN TO PORT ROYAL TO CLAIM!`, 3200);
        }
      } else if (contractRes?.completedNow && state.activeContract) {
        sfx.playShipBell();
        showToast(
          `CONTRACT COMPLETE: ${state.activeContract.title}! RETURN TO PORT ROYAL TO CLAIM!`,
          3400
        );
      } else if (ship.isBoss) {
        const suffix = contractRes?.changed && state.activeContract
          ? ` • CONTRACT ${state.activeContract.progress}/${state.activeContract.target}`
          : '';
        showToast(`DREAD PIRATE BRIG SUNK! (2x BOUNTY AT PORT ROYAL)${suffix}`, 2600);
      } else if (contractRes?.changed && state.activeContract) {
        showToast(
          `PIRATE SUNK! (${state.bountySunk}/${state.bountyTarget}) • CONTRACT ${state.activeContract.progress}/${state.activeContract.target}`,
          2400
        );
      } else {
        showToast(`PIRATE SUNK! (${state.bountySunk}/${state.bountyTarget}) • CLAIM AT PORT ROYAL`, 2200);
      }
    } else if (ship.team === 'merchant') {
      const failedEscortContract = handleEscortFailureForContract();
      showToast(
        failedEscortContract
          ? 'CONVOY SUNK! ESCORT CONTRACT FAILED — VISIT PORT ROYAL'
          : 'MERCHANT CONVOY SUNK! ESCORT FAILED',
        3000
      );
    } else if (ship.team === 'player' && !state.gameOver) {
      state.gameOver = true;
      state.streak = 0;
      saveCareer();
      state.combatMusicTimer = 0;
      updateMusicState(0);
      const lostContract = forfeitContractOnDefeat();
      resetJoystick();
      setTimeout(() => {
        resetJoystick();
        overlayBadgeEl.textContent = 'DEFEAT';
        overlayTitleEl.textContent = 'SHIP SUNK';
        overlayDescEl.textContent = lostContract
          ? 'Your flagship was lost to the pirate raiders. Active Admiralty orders were forfeited—refit at Port Royal and sail again!'
          : 'Your flagship was lost to the pirate raiders. Refit at Port Royal and sail again!';
        overlayBtnEl.textContent = 'REFIT AT PORT ROYAL';
        overlayEl.classList.remove('hidden');
        const card = overlayEl.querySelector('.overlay-card');
        if (card) card.scrollTop = 0;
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
    if (ship.bossRing) ship.bossRing.visible = false;
    return;
  }

  ship.steerInput = THREE.MathUtils.lerp(ship.steerInput, desiredTurn, Math.min(1, dt * 8));
  ship.yaw = normalizeAngle(ship.yaw - ship.steerInput * ship.turnRate * dt);

  const windFactor = getWindFactor(ship.yaw) * (state.squall.active ? 1.22 : 1.0);
  if (ship.sailSlowTimer > 0) ship.sailSlowTimer = Math.max(0, ship.sailSlowTimer - dt);
  const sailSlowMul = ship.sailSlowTimer > 0 ? 0.45 : 1.0;
  const targetSpeed = ship.maxSpeed * windFactor * speedMul * sailSlowMul;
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

  // Visual low-HP battle damage smoke & embers (< 42% Hull)
  if (ship.alive && ship.hp / ship.maxHp < 0.42) {
    ship.damageSmokeTimer -= dt;
    if (ship.damageSmokeTimer <= 0) {
      spawnParticles(ship.x, 2.8, ship.z, 2, 0x2d3036, 0.8, 2.2, 0.65, 1.15, 2.8, 0.55, 1.05);
      if (Math.random() < 0.45) {
        spawnParticles(ship.x, 2.4, ship.z, 1, 0xff7a29, 0.6, 1.8, 0.3, 0.55, 3.2, 0.25, 0.45);
      }
      ship.damageSmokeTimer = 0.26;
    }
  }

  // Reload timers
  ship.portCooldown = Math.max(0, ship.portCooldown - dt);
  ship.starboardCooldown = Math.max(0, ship.starboardCooldown - dt);
  ship.bowCooldown = Math.max(0, ship.bowCooldown - dt);
  ship.sternCooldown = Math.max(0, ship.sternCooldown - dt);
  ship.ramCooldown = Math.max(0, ship.ramCooldown - dt);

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
  if (ship.bossRing) {
    ship.bossRing.rotation.y += dt * 0.65;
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

function getPlayerReloadTime() {
  return Math.max(1.2, 2.05 * (1 - state.upgrades.cannons * 0.10));
}

let fullSailVfxTimer = 0;

function updatePlayer(dt) {
  const p = state.player;
  if (!p) return;
  if (state.docked) {
    p.portHasTarget = false;
    p.starboardHasTarget = false;
    return;
  }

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

  // Subtle sunlit sea-spray wind puffs while Full Sail boost is active (reuses pooled particles)
  if (p.alive && state.skills.fullsail.active > 0) {
    fullSailVfxTimer -= dt;
    if (fullSailVfxTimer <= 0) {
      const fwdX = -Math.sin(p.yaw);
      const fwdZ = -Math.cos(p.yaw);
      spawnParticles(
        p.x - fwdX * (p.wakeOffset * 0.75),
        1.2,
        p.z - fwdZ * (p.wakeOffset * 0.75),
        1,
        0xdcf8ff,
        1.2,
        2.6,
        0.26,
        0.44,
        0.8,
        0.26,
        0.48
      );
      fullSailVfxTimer = 0.14;
    }
  } else {
    fullSailVfxTimer = 0;
  }

  if (!p.alive) {
    p.portHasTarget = false;
    p.starboardHasTarget = false;
    return;
  }

  // Check broadside arcs & auto-fire when pirates or hostile pirate forts enter!
  let portHasTarget = false;
  let starboardHasTarget = false;

  for (const fort of state.forts) {
    if (!fort.alive) continue;
    if (isTargetInBroadside(p, fort, -1)) portHasTarget = true;
    if (isTargetInBroadside(p, fort, 1)) starboardHasTarget = true;
  }

  for (const enemy of state.pirates) {
    if (!enemy.alive) continue;
    if (isTargetInBroadside(p, enemy, -1)) portHasTarget = true;
    if (isTargetInBroadside(p, enemy, 1)) starboardHasTarget = true;
  }

  p.portHasTarget = portHasTarget;
  p.starboardHasTarget = starboardHasTarget;

  const reloadTime = getPlayerReloadTime();
  if (portHasTarget && p.portCooldown <= 0) {
    fireBroadside(p, -1, false);
    p.portCooldown = reloadTime;
    p.portReloadMax = reloadTime;
  }
  if (starboardHasTarget && p.starboardCooldown <= 0) {
    fireBroadside(p, 1, false);
    p.starboardCooldown = reloadTime;
    p.starboardReloadMax = reloadTime;
  }

  if (p.arcs) {
    const portReady = p.portCooldown <= 0;
    const portRatio = portReady ? 1 : 1 - Math.min(1, p.portCooldown / (p.portReloadMax || reloadTime));
    if (portReady) {
      p.arcs.port.fillMat.opacity = portHasTarget ? 0.36 : 0.16;
      p.arcs.port.fillMat.color.setHex(portHasTarget ? 0xffd25a : 0xe4e88a);
      p.arcs.port.edgeMat.opacity = portHasTarget ? 0.78 : 0.55;
      p.arcs.port.edgeMat.color.setHex(portHasTarget ? 0xfff08a : 0xfff5a8);
    } else {
      p.arcs.port.fillMat.opacity = 0.06 + portRatio * 0.09;
      p.arcs.port.fillMat.color.setHex(0x6ec5de);
      p.arcs.port.edgeMat.opacity = 0.18 + portRatio * 0.24;
      p.arcs.port.edgeMat.color.setHex(0x9be5fa);
    }

    const stbdReady = p.starboardCooldown <= 0;
    const stbdRatio = stbdReady ? 1 : 1 - Math.min(1, p.starboardCooldown / (p.starboardReloadMax || reloadTime));
    if (stbdReady) {
      p.arcs.starboard.fillMat.opacity = starboardHasTarget ? 0.36 : 0.16;
      p.arcs.starboard.fillMat.color.setHex(starboardHasTarget ? 0xffd25a : 0xe4e88a);
      p.arcs.starboard.edgeMat.opacity = starboardHasTarget ? 0.78 : 0.55;
      p.arcs.starboard.edgeMat.color.setHex(starboardHasTarget ? 0xfff08a : 0xfff5a8);
    } else {
      p.arcs.starboard.fillMat.opacity = 0.06 + stbdRatio * 0.09;
      p.arcs.starboard.fillMat.color.setHex(0x6ec5de);
      p.arcs.starboard.edgeMat.opacity = 0.18 + stbdRatio * 0.24;
      p.arcs.starboard.edgeMat.color.setHex(0x9be5fa);
    }
  }

  // Bow & Stern Chasers on larger warships (Brig, Frigate, Ship of the Line)!
  if (p.chasers > 0) {
    const chaserReload = Math.max(1.8, reloadTime * 1.35);
    let bowTarget = false;
    let sternTarget = false;
    for (const enemy of state.pirates) {
      if (!enemy.alive) continue;
      if (isTargetInChaserArc(p, enemy, 1)) bowTarget = true;
      if (isTargetInChaserArc(p, enemy, -1)) sternTarget = true;
    }
    for (const fort of state.forts) {
      if (!fort.alive || fort.status !== 'hostile') continue;
      if (isTargetInChaserArc(p, fort, 1)) bowTarget = true;
      if (isTargetInChaserArc(p, fort, -1)) sternTarget = true;
    }
    if (bowTarget && p.bowCooldown <= 0) {
      fireChasers(p, 1);
      p.bowCooldown = chaserReload;
    }
    if (sternTarget && p.sternCooldown <= 0) {
      fireChasers(p, -1);
      p.sternCooldown = chaserReload;
    }
  }
}

const allyTargets = [];
const alivePirates = [];

function refreshAllyTargets() {
  allyTargets.length = 0;
  if (state.player && state.player.alive) allyTargets.push(state.player);
  for (let i = 0; i < state.escorts.length; i++) {
    const e = state.escorts[i];
    if (e.alive) allyTargets.push(e);
  }
  if (state.merchant && state.merchant.alive) allyTargets.push(state.merchant);
}

function refreshAlivePirates() {
  alivePirates.length = 0;
  for (let i = 0; i < state.pirates.length; i++) {
    const p = state.pirates[i];
    if (p.alive) alivePirates.push(p);
  }
}

function updateEscorts(dt) {
  const p = state.player;
  if (!p) return;
  const fwdX = -Math.sin(p.yaw);
  const fwdZ = -Math.cos(p.yaw);
  const sideX = Math.cos(p.yaw);
  const sideZ = -Math.sin(p.yaw);

  for (let idx = 0; idx < state.escorts.length; idx++) {
    const e = state.escorts[idx];
    if (!e.alive) {
      stepShip(e, dt, 0, 0);
      continue;
    }

    const side = idx % 2 === 0 ? -1 : 1;
    let tx, tz;
    if (state.docked) {
      // Escorts hold station patiently outside the harbor mouth while you're moored
      const holdA = state.time * 0.45 + idx * Math.PI;
      tx = p.x + Math.cos(holdA) * 20;
      tz = p.z - 22 + Math.sin(holdA) * 10;
    } else if (state.stance === 'LINE') {
      tx = p.x - fwdX * (15 + idx * 7) + sideX * side * 8;
      tz = p.z - fwdZ * (15 + idx * 7) + sideZ * side * 8;
    } else if (state.stance === 'HUNT') {
      let huntTarget = null;
      let bestD = 115;
      for (let k = 0; k < state.pirates.length; k++) {
        const pr = state.pirates[k];
        if (!pr.alive) continue;
        const d = Math.hypot(pr.x - e.x, pr.z - e.z);
        if (d < bestD) { bestD = d; huntTarget = pr; }
      }
      if (huntTarget) {
        tx = huntTarget.x + Math.cos(state.time * 1.1 + idx) * 18;
        tz = huntTarget.z + Math.sin(state.time * 1.1 + idx) * 18;
      } else {
        tx = p.x + fwdX * 12 + sideX * side * 14;
        tz = p.z + fwdZ * 12 + sideZ * side * 14;
      }
    } else {
      const orbitA = state.time * 0.85 + idx * Math.PI;
      tx = p.x + Math.cos(orbitA) * 16;
      tz = p.z + Math.sin(orbitA) * 16;
    }

    const turn = steerTowardPoint(e, tx, tz);
    stepShip(e, dt, turn, state.docked ? 0.55 : 1.0);

    for (let j = 0; j < state.pirates.length; j++) {
      const enemy = state.pirates[j];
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
}

function updatePirates(dt) {
  const target = state.player;
  if (state.pirates.length > 0) refreshAllyTargets();
  let hasAliveBoss = false;
  for (let pIdx = 0; pIdx < state.pirates.length; pIdx++) {
    const pir = state.pirates[pIdx];
    if (!pir.alive) {
      stepShip(pir, dt, 0, 0);
      continue;
    }
    if (pir.isBoss) hasAliveBoss = true;

    // Convoy raiders prioritize attacking the Merchant Ship if it's alive!
    const focusTarget = (pir.isConvoyRaider && state.merchant && state.merchant.alive) ? state.merchant : target;
    const dx = focusTarget.x - pir.x;
    const dz = focusTarget.z - pir.z;
    const dist = Math.hypot(dx, dz);

    // Open-world patrol vs engage state transitions (tighter stealth detection at night!)
    const effectiveAggro = PIRATE_AGGRO_RANGE * (1 - state.nightFactor * 0.35);
    if (pir.aiState === 'PATROL' && dist < effectiveAggro && focusTarget.alive) {
      pir.aiState = 'ENGAGE';
      showToast(pir.isBoss ? 'DREAD PIRATE BRIG SPOTTED!' : 'PIRATE SAILS SPOTTED — MAN THE CANNONS!', 2000);
    } else if (pir.aiState === 'ENGAGE' && !pir.isConvoyRaider && dist > PIRATE_DISENGAGE_RANGE) {
      pir.aiState = 'PATROL';
    }

    let tx, tz, speedMul;
    if (pir.isFireShip) {
      pir.damageSmokeTimer -= dt;
      if (pir.damageSmokeTimer <= 0) {
        pir.damageSmokeTimer = 0.16;
        spawnParticles(pir.x, 2.6, pir.z, 2, 0xff6a1a, 1.0, 2.5, 0.35, 0.65, 3.5, 0.4, 0.8);
      }
    }
    if (pir.aiState === 'PATROL') {
      const pAng = state.time * 0.22 * pir.aiOrbitDir + pir.aiPhase;
      tx = pir.patrolCenterX + Math.cos(pAng) * pir.patrolRadius;
      tz = pir.patrolCenterZ + Math.sin(pAng) * pir.patrolRadius;
      speedMul = 0.65;
    } else {
      tx = focusTarget.x;
      tz = focusTarget.z;
      speedMul = 1.0;
      if (!pir.isFireShip && dist < 34 && dist > 1) {
        const nx = dx / dist;
        const nz = dz / dist;
        const tanX = -nz * pir.aiOrbitDir;
        const tanZ = nx * pir.aiOrbitDir;
        tx = pir.x + tanX * 24 + (dist < 20 ? -nx * 14 : nx * 6);
        tz = pir.z + tanZ * 24 + (dist < 20 ? -nz * 14 : nz * 6);
      }
    }

    // Island avoidance steering
    for (let i = 0; i < state.islands.length; i++) {
      const isl = state.islands[i];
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
      for (let tIdx = 0; tIdx < allyTargets.length; tIdx++) {
        const t = allyTargets[tIdx];
        if (!t.alive) continue;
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
  if (hasAliveBoss) {
    bossRingMat.opacity = 0.34 + 0.2 * (0.5 + 0.5 * Math.sin(state.time * 3.8));
  }
}

// ============================================================================
// PROJECTILES, PARTICLES & WAKES UPDATE
// ============================================================================
function updateProjectiles(dt) {
  if (projectileCount === 0) {
    if (ballMesh.count !== 0) ballMesh.count = 0;
    return;
  }

  refreshAllyTargets();
  refreshAlivePirates();

  let i = 0;
  while (i < projectileCount) {
    const b = projectilePool[i];
    b.life -= dt;
    b.vy -= 14.5 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.z += b.vz * dt;

    let remove = false;

    // Check ship hits
    const targets = b.team === 'pirate' ? allyTargets : alivePirates;
    for (let t = 0; t < targets.length; t++) {
      const ship = targets[t];
      if (!ship.alive) continue;
      const dx = b.x - ship.x;
      const dz = b.z - ship.z;
      const hitR = ship.radius + 0.6;
      if (dx * dx + dz * dz < hitR * hitR && b.y < 5.2 && b.y > -0.5) {
        // Check for "Crossing the T" / Raking Fire (hitting bow or stern along ship's length axis!)
        const shotHoriz = Math.hypot(b.vx, b.vz) || 1;
        const sfxDir = -Math.sin(ship.yaw);
        const sfzDir = -Math.cos(ship.yaw);
        const align = Math.abs((b.vx / shotHoriz) * sfxDir + (b.vz / shotHoriz) * sfzDir);
        const isRaking = align > 0.80 && b.team !== 'pirate';
        damageShip(ship, b.dmg, b.x, b.y, b.z, { isRaking, isChainShot: Boolean(b.isChainShot) });
        remove = true;
        break;
      }
    }

    // Check Hostile Pirate Fort hits from player/ally cannonballs!
    if (!remove && b.team !== 'pirate') {
      for (let f = 0; f < state.forts.length; f++) {
        const fort = state.forts[f];
        if (!fort.alive || fort.status !== 'hostile') continue;
        const fdx = b.x - fort.x;
        const fdz = b.z - fort.z;
        if (fdx * fdx + fdz * fdz < (fort.radius * 0.72) ** 2 && b.y < 9.5) {
          fort.hp = Math.max(0, fort.hp - b.dmg);
          spawnParticles(b.x, b.y, b.z, 6, 0x8a8275, 2, 6, 0.4, 0.75, -12, 0.4, 0.8);
          spawnDamagePopup(b.x, b.y + 4, b.z, `-${b.dmg}`);
          sfx.playHit();
          markCombatActivity(6.5);
          if (fort.hp <= 0) {
            fort.alive = false;
            fort.status = 'capturable';
            fort.hpBar.group.visible = false;
            if (fort.captureRing) fort.captureRing.visible = true;
            sfx.playSink();
            sfx.playFanfare();
            spawnParticles(fort.x, 5.5, fort.z, 22, 0xff7b29, 4, 11, 0.7, 1.4, 2, 0.9, 1.9);
            spawnSalvageCrate(fort.x, fort.z + fort.radius + 5);
            state.gold += 350;
            state.xp += 45;
            const fortRes = recordContractEvent(CONTRACT_TYPES.FORT_ASSAULT, 1);
            saveCareer();
            showToast(
              fortRes?.completedNow
                ? `💥 ${fort.name} SILENCED! SAIL CLOSE TO GARRISON CREW!`
                : `💥 ${fort.name} SILENCED! +350 GOLD • SAIL CLOSE TO GARRISON CREW!`,
              3600
            );
          }
          remove = true;
          break;
        }
      }
    }

    // Water splash if it hits the ocean
    if (!remove && b.y <= 0.15) {
      sfx.playSplash();
      spawnParticles(b.x, 0.25, b.z, 6, 0xeaf9ff, 2.0, 5.5, 0.35, 0.65, -13, 0.35, 0.75);
      remove = true;
    }

    if (remove || b.life <= 0) {
      projectileCount--;
      if (i < projectileCount) {
        const dead = projectilePool[i];
        projectilePool[i] = projectilePool[projectileCount];
        projectilePool[projectileCount] = dead;
      }
      continue;
    }

    const off = i * 16;
    ballMatrixArray[off + 12] = b.x;
    ballMatrixArray[off + 13] = b.y;
    ballMatrixArray[off + 14] = b.z;
    i++;
  }

  ballMesh.count = projectileCount;
  if (projectileCount > 0) {
    ballMesh.instanceMatrix.needsUpdate = true;
  }
}

function updateParticlesAndWakes(dt) {
  if (particleCount > 0) {
    let i = 0;
    while (i < particleCount) {
      const p = particlePool[i];
      p.life -= dt;
      if (p.life <= 0) {
        particleCount--;
        if (i < particleCount) {
          const dead = particlePool[i];
          particlePool[i] = particlePool[particleCount];
          particlePool[particleCount] = dead;
        }
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.rx += dt * 3;
      p.ry += dt * 2;
      p.scale *= 1 + p.grow * dt * 0.5;
      const t = p.life / p.maxLife;
      writeParticleInstance(i, p, t * 0.9);
      i++;
    }
    particleMesh.count = particleCount;
    if (particleCount > 0) {
      particleMesh.instanceMatrix.needsUpdate = true;
      particleMesh.instanceColor.needsUpdate = true;
      puffAlphaAttr.needsUpdate = true;
    }
  } else if (particleMesh.count !== 0) {
    particleMesh.count = 0;
  }

  if (wakeCount > 0) {
    let i = 0;
    while (i < wakeCount) {
      const w = wakePool[i];
      w.life -= dt;
      if (w.life <= 0) {
        wakeCount--;
        if (i < wakeCount) {
          const dead = wakePool[i];
          wakePool[i] = wakePool[wakeCount];
          wakePool[wakeCount] = dead;
        }
        continue;
      }
      w.x += w.vx * dt;
      w.z += w.vz * dt;
      const t = w.life / w.maxLife;
      const sc = w.baseScale * (1 + (1 - t) * 1.15);
      writeWakeInstance(i, w, sc, t * 0.58);
      i++;
    }
    wakeMesh.count = wakeCount;
    if (wakeCount > 0) {
      wakeMesh.instanceMatrix.needsUpdate = true;
      wakeAlphaAttr.needsUpdate = true;
    }
  } else if (wakeMesh.count !== 0) {
    wakeMesh.count = 0;
  }
}

// ============================================================================
// HUD & CAMERA UPDATE
// ============================================================================
const SKILL_KEYS = ['fullsail', 'repair', 'grapeshot', 'chainshot'];
const SKILL_HUD_ITEMS = [
  ['fullsail', btnFullSail, cdFullSail],
  ['repair', btnRepair, cdRepair],
  ['grapeshot', btnGrapeShot, cdGrapeShot],
  ['chainshot', btnChainShot, cdChainShot],
];

const hudCache = {
  rankText: '',
  xpWidth: '',
  fleetText: '',
  bountyText: '',
  goldText: '',
  harborPromptText: null,
  contractVisible: null,
  contractReady: null,
  contractTitle: '',
  contractCount: '',
  contractObjective: '',
  contractRatio: -1,
  dockClaimVisible: null,
  dockClaimText: '',
  hpWidth: '',
  hpTier: -1,
  windTier: 99,
  windAngle: NaN,
  skills: [
    { disabled: null, heightPct: -1, cdText: null },
    { disabled: null, heightPct: -1, cdText: null },
    { disabled: null, heightPct: -1, cdText: null },
    { disabled: null, heightPct: -1, cdText: null },
  ],
  bsVisible: null,
  portFill: -1,
  portMode: -1,
  stbdFill: -1,
  stbdMode: -1,
};

function updateHUD() {
  const cls = SHIP_CLASSES[state.rankIdx];
  const rankText = `${cls.rank} • ${cls.name}`;
  if (hudCache.rankText !== rankText) {
    hudCache.rankText = rankText;
    rankLabelEl.textContent = rankText;
  }

  const xpPct = cls.promoXp > 0 ? Math.min(100, (state.xp / cls.promoXp) * 100) : 100;
  const xpWidth = `${Math.round(Math.max(6, xpPct) * 10) / 10}%`;
  if (hudCache.xpWidth !== xpWidth) {
    hudCache.xpWidth = xpWidth;
    xpBarFillEl.style.width = xpWidth;
  }

  const totalFleet = 1 + cls.escorts;
  let aliveAllies = state.player?.alive ? 1 : 0;
  for (let i = 0; i < state.escorts.length; i++) {
    if (state.escorts[i].alive) aliveAllies++;
  }
  const fleetText = `${aliveAllies}/${totalFleet}`;
  if (hudCache.fleetText !== fleetText) {
    hudCache.fleetText = fleetText;
    fleetValEl.textContent = fleetText;
  }

  const bountyText = state.contractComplete
    ? 'CLAIM AT PORT'
    : `${state.bountySunk}/${state.bountyTarget} SUNK`;
  if (hudCache.bountyText !== bountyText) {
    hudCache.bountyText = bountyText;
    bountyValEl.textContent = bountyText;
  }

  const goldText = `🪙 ${state.gold}`;
  if (hudCache.goldText !== goldText) {
    hudCache.goldText = goldText;
    goldBadgeEl.textContent = goldText;
  }

  const contractReady = isActiveContractReadyToClaim();
  let harborPromptText = '';
  if (canPromoteNow()) {
    harborPromptText = '👑 PROMOTION READY — DOCK AT PORT ROYAL!';
  } else if (contractReady && state.unclaimedBounties > 0) {
    harborPromptText = '⚓ RETURN TO PORT ROYAL — BOUNTY & CONTRACT READY!';
  } else if (contractReady) {
    harborPromptText = '⚓ RETURN TO PORT ROYAL TO CLAIM CONTRACT!';
  } else if (state.unclaimedBounties > 0) {
    harborPromptText = state.contractComplete
      ? '⚓ RETURN TO PORT ROYAL TO CLAIM BOUNTY!'
      : `⚓ PORT ROYAL: ${state.unclaimedBounties} REWARD${state.unclaimedBounties > 1 ? 'S' : ''} READY`;
  }
  if (hudCache.harborPromptText !== harborPromptText) {
    hudCache.harborPromptText = harborPromptText;
    if (harborPromptText) {
      harborPromptEl.classList.remove('hidden');
      harborPromptEl.textContent = harborPromptText;
    } else {
      harborPromptEl.classList.add('hidden');
    }
  }

  // Compact Admiralty contract tracker (cached DOM writes)
  const activeContract = state.activeContract;
  const showContract = Boolean(activeContract && !state.gameOver);
  if (hudCache.contractVisible !== showContract) {
    hudCache.contractVisible = showContract;
    contractTrackerEl.classList.toggle('hidden', !showContract);
  }
  if (showContract) {
    if (hudCache.contractReady !== contractReady) {
      hudCache.contractReady = contractReady;
      contractTrackerEl.classList.toggle('ready', contractReady);
    }
    const cTitle = `${getContractIcon(activeContract.type)} ${activeContract.title.toUpperCase()}`;
    if (hudCache.contractTitle !== cTitle) {
      hudCache.contractTitle = cTitle;
      ctTitleEl.textContent = cTitle;
    }
    const cCount = contractReady ? 'CLAIM' : `${activeContract.progress}/${activeContract.target}`;
    if (hudCache.contractCount !== cCount) {
      hudCache.contractCount = cCount;
      ctCountEl.textContent = cCount;
    }
    const cObj = contractReady
      ? `Return to Port Royal (+${activeContract.rewardGold} 🪙)`
      : activeContract.objective;
    if (hudCache.contractObjective !== cObj) {
      hudCache.contractObjective = cObj;
      ctObjectiveEl.textContent = cObj;
    }
    const ratio = contractReady
      ? 1
      : Math.round((activeContract.progress / Math.max(1, activeContract.target)) * 100) / 100;
    if (hudCache.contractRatio !== ratio) {
      hudCache.contractRatio = ratio;
      ctBarFillEl.style.transform = `scaleX(${ratio})`;
    }
  }

  // Dock-bar claim shortcut if a contract completes while already moored
  const showDockClaim = Boolean(state.docked && contractReady && activeContract);
  if (hudCache.dockClaimVisible !== showDockClaim) {
    hudCache.dockClaimVisible = showDockClaim;
    dockClaimBtn.classList.toggle('hidden', !showDockClaim);
  }
  if (showDockClaim) {
    const claimTxt = `⚓ CLAIM CONTRACT (+${activeContract.rewardGold} 🪙)`;
    if (hudCache.dockClaimText !== claimTxt) {
      hudCache.dockClaimText = claimTxt;
      dockClaimBtn.textContent = claimTxt;
    }
  }

  if (state.player) {
    const hpPct = (state.player.hp / state.player.maxHp) * 100;
    const hpWidth = `${Math.round(hpPct * 10) / 10}%`;
    if (hudCache.hpWidth !== hpWidth) {
      hudCache.hpWidth = hpWidth;
      playerHpFillEl.style.width = hpWidth;
    }

    const hpTier = hpPct < 30 ? 0 : (hpPct < 60 ? 1 : 2);
    if (hudCache.hpTier !== hpTier) {
      hudCache.hpTier = hpTier;
      if (hpTier === 0) {
        playerHpFillEl.style.background = 'linear-gradient(90deg, #d93b30, #ff6b57)';
      } else if (hpTier === 1) {
        playerHpFillEl.style.background = 'linear-gradient(90deg, #e0a32b, #ffd35c)';
      } else {
        playerHpFillEl.style.background = 'linear-gradient(90deg, #3ac96c, #6ef08f)';
      }
    }

    const wf = getWindFactor(state.player.yaw);
    const windTier = wf > 1.12 ? 1 : (wf < 0.88 ? -1 : 0);
    if (hudCache.windTier !== windTier) {
      hudCache.windTier = windTier;
      if (windTier === 1) {
        windStatusEl.textContent = 'WIND: TAILWIND +';
        windStatusEl.style.color = '#8ff5b0';
      } else if (windTier === -1) {
        windStatusEl.textContent = 'WIND: HEADWIND -';
        windStatusEl.style.color = '#ffad99';
      } else {
        windStatusEl.textContent = 'WIND: CROSSWIND';
        windStatusEl.style.color = '#d6effc';
      }
    }
  }

  // Wind compass needle rotation (CSS 0deg = North)
  if (hudCache.windAngle !== state.windAngle) {
    hudCache.windAngle = state.windAngle;
    const windDeg = THREE.MathUtils.radToDeg(-state.windAngle);
    windNeedleEl.style.transform = `translate(-50%, -50%) rotate(${windDeg}deg)`;
  }

  // Skill cooldown masks
  for (let i = 0; i < SKILL_HUD_ITEMS.length; i++) {
    const [key, btn, mask] = SKILL_HUD_ITEMS[i];
    const sk = state.skills[key];
    const cache = hudCache.skills[i];
    const isCooling = sk.cd > 0;
    if (cache.disabled !== isCooling) {
      cache.disabled = isCooling;
      btn.disabled = isCooling;
      btn.classList.toggle('ready', !isCooling);
    }
    const heightPct = isCooling ? Math.round((sk.cd / sk.maxCd) * 100) : 0;
    if (cache.heightPct !== heightPct) {
      cache.heightPct = heightPct;
      mask.style.height = `${heightPct}%`;
    }
    const cdText = isCooling ? `${Math.ceil(sk.cd)}` : '';
    if (cache.cdText !== cdText) {
      cache.cdText = cdText;
      mask.textContent = cdText;
    }
  }

  // Named Pirate Boss HUD Banner (appears when an engaged Boss is within 95 units!)
  if (bossBannerEl && state.player) {
    let activeBoss = null;
    for (let i = 0; i < state.pirates.length; i++) {
      const pr = state.pirates[i];
      if (!pr.alive || !pr.isBoss) continue;
      if (Math.hypot(pr.x - state.player.x, pr.z - state.player.z) < 95) {
        activeBoss = pr;
        break;
      }
    }
    if (activeBoss && !state.docked && !state.gameOver) {
      bossBannerEl.classList.remove('hidden');
      bossNameEl.textContent = `💀 ${activeBoss.bossTitle || 'DREAD PIRATE'}`;
      bossClassEl.textContent = activeBoss.isGalleon ? 'DREAD GALLEON' : 'DREAD BRIG';
      bossHpFillEl.style.width = `${Math.max(0, (activeBoss.hp / activeBoss.maxHp) * 100)}%`;
    } else {
      bossBannerEl.classList.add('hidden');
    }
  }

  // Per-side broadside reload HUD (cached, quantized scaleX updates)
  const p = state.player;
  const showBs = Boolean(p && p.alive && !state.docked && !state.gameOver);
  if (hudCache.bsVisible !== showBs) {
    hudCache.bsVisible = showBs;
    broadsideHudEl.classList.toggle('hidden', !showBs);
  }
  if (showBs) {
    const fallbackReload = getPlayerReloadTime();
    const portReady = p.portCooldown <= 0;
    const portRatio = portReady ? 1 : 1 - Math.min(1, p.portCooldown / (p.portReloadMax || fallbackReload));
    const portQuant = portReady ? 1 : Math.round(portRatio * 50) / 50;
    const portMode = portReady ? (p.portHasTarget ? 2 : 1) : 0;
    if (hudCache.portFill !== portQuant) {
      hudCache.portFill = portQuant;
      bsPortFillEl.style.transform = `scaleX(${portQuant})`;
    }
    if (hudCache.portMode !== portMode) {
      hudCache.portMode = portMode;
      bsPortEl.classList.toggle('ready', portMode >= 1);
      bsPortEl.classList.toggle('locked', portMode === 2);
    }

    const stbdReady = p.starboardCooldown <= 0;
    const stbdRatio = stbdReady ? 1 : 1 - Math.min(1, p.starboardCooldown / (p.starboardReloadMax || fallbackReload));
    const stbdQuant = stbdReady ? 1 : Math.round(stbdRatio * 50) / 50;
    const stbdMode = stbdReady ? (p.starboardHasTarget ? 2 : 1) : 0;
    if (hudCache.stbdFill !== stbdQuant) {
      hudCache.stbdFill = stbdQuant;
      bsStbdFillEl.style.transform = `scaleX(${stbdQuant})`;
    }
    if (hudCache.stbdMode !== stbdMode) {
      hudCache.stbdMode = stbdMode;
      bsStbdEl.classList.toggle('ready', stbdMode >= 1);
      bsStbdEl.classList.toggle('locked', stbdMode === 2);
    }
  }
}

const camTarget = new THREE.Vector3();
const camDesiredPos = new THREE.Vector3();
const camDesiredTarget = new THREE.Vector3();
let camCombatBlend = 0;
let camLookAheadX = 0;
let camLookAheadZ = 0;
let camFocusX = 0;
let camFocusZ = 0;

function updateCamera(dt) {
  const p = state.player;
  if (!p) return;
  const cls = SHIP_CLASSES[state.rankIdx];

  if (state.docked) {
    const calmLerp = Math.min(1, dt * 3.0);
    camCombatBlend = THREE.MathUtils.lerp(camCombatBlend, 0, calmLerp);
    camLookAheadX = THREE.MathUtils.lerp(camLookAheadX, 0, calmLerp);
    camLookAheadZ = THREE.MathUtils.lerp(camLookAheadZ, 0, calmLerp);
    camFocusX = THREE.MathUtils.lerp(camFocusX, 0, calmLerp);
    camFocusZ = THREE.MathUtils.lerp(camFocusZ, 0, calmLerp);

    // Zoom in gently when moored at Port Royal to show off the docks, fort & lighthouse!
    const zoomMul = 0.78;
    camDesiredPos.set(p.x + 10, cls.camHeight * zoomMul, p.z + cls.camDist * zoomMul);
    camera.position.lerp(camDesiredPos, Math.min(1, dt * 4.0));
    camDesiredTarget.set(p.x, 1.5, p.z + 4);
    camTarget.lerp(camDesiredTarget, Math.min(1, dt * 5.0));
    camera.lookAt(camTarget);
  } else {
    // Detect nearest active pirate for subtle portrait combat framing & zoom-out
    let nearPir = null;
    let nearDistSq = Infinity;
    for (let i = 0; i < state.pirates.length; i++) {
      const pir = state.pirates[i];
      if (!pir.alive) continue;
      const dx = pir.x - p.x;
      const dz = pir.z - p.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < nearDistSq) {
        nearDistSq = dSq;
        nearPir = pir;
      }
    }

    let targetCombat = 0;
    let wantFocusX = 0;
    let wantFocusZ = 0;
    if (nearPir && p.alive) {
      const nearDist = Math.sqrt(nearDistSq);
      const combatRange = Math.max(PIRATE_AGGRO_RANGE, p.broadsideRange * 2.15);
      if (nearPir.aiState === 'ENGAGE' && nearDist < combatRange * 1.15) {
        targetCombat = THREE.MathUtils.clamp(
          1 - (nearDist - p.broadsideRange) / (combatRange * 0.9),
          0.35,
          1.0
        );
      } else if (nearDist < combatRange) {
        targetCombat = THREE.MathUtils.clamp(
          1 - (nearDist - p.broadsideRange) / (combatRange - p.broadsideRange * 0.5),
          0,
          0.85
        );
      }
      if (targetCombat > 0.05 && nearDist > 0.01) {
        const pull = Math.min(6.5, nearDist * 0.22);
        wantFocusX = ((nearPir.x - p.x) / nearDist) * pull;
        wantFocusZ = ((nearPir.z - p.z) / nearDist) * pull;
      }
    }

    const blendRate = targetCombat > camCombatBlend ? 1.8 : 1.1;
    camCombatBlend = THREE.MathUtils.lerp(camCombatBlend, targetCombat, Math.min(1, dt * blendRate));
    camFocusX = THREE.MathUtils.lerp(camFocusX, wantFocusX, Math.min(1, dt * 2.0));
    camFocusZ = THREE.MathUtils.lerp(camFocusZ, wantFocusZ, Math.min(1, dt * 2.0));

    // Gentle heading look-ahead so portrait players see upcoming waters in all headings
    const fwdX = -Math.sin(p.yaw);
    const fwdZ = -Math.cos(p.yaw);
    const speedFrac = p.maxSpeed > 0 ? THREE.MathUtils.clamp(p.speed / p.maxSpeed, 0, 1.2) : 0;
    const aheadDist = (4.5 + cls.radius * 0.45) * speedFrac * (1 - camCombatBlend * 0.35);
    camLookAheadX = THREE.MathUtils.lerp(camLookAheadX, fwdX * aheadDist, Math.min(1, dt * 2.2));
    camLookAheadZ = THREE.MathUtils.lerp(camLookAheadZ, fwdZ * aheadDist, Math.min(1, dt * 2.2));

    const isPortrait = camera.aspect < 0.78;
    const zoomMul = 1.0 + camCombatBlend * (isPortrait ? 0.17 : 0.09);
    const offX = camLookAheadX + camFocusX * camCombatBlend;
    const offZ = camLookAheadZ + camFocusZ * camCombatBlend;

    camDesiredPos.set(
      p.x + 10 + offX * 0.7,
      cls.camHeight * zoomMul,
      p.z + cls.camDist * zoomMul + offZ * 0.7
    );
    camera.position.lerp(camDesiredPos, Math.min(1, dt * 4.0));
    camDesiredTarget.set(p.x + offX, 1.5, p.z - 2.5 + offZ);
    camTarget.lerp(camDesiredTarget, Math.min(1, dt * 5.0));
    camera.lookAt(camTarget);
  }

  // Keep directional sun shadow frustum centered on player
  sunLight.position.set(p.x + 42, 76, p.z + 32);
  sunLight.target.position.set(p.x, 0, p.z);
}

// ============================================================================
// SCREEN-EDGE OFF-SCREEN TARGET INDICATORS
// ============================================================================
const tmpIndCam = new THREE.Vector3();
const tmpIndProj = new THREE.Vector3();

const edgeIndicatorSlots = [
  {
    key: 'pirate',
    el: indPirateEl,
    arrowEl: indPirateArrowEl,
    labelEl: indPirateLabelEl,
    visible: false,
    x: NaN,
    y: NaN,
    deg: NaN,
    label: '',
    isBoss: false,
    wantVisible: false,
    wantX: 0,
    wantY: 0,
    wantDeg: 0,
    wantLabel: '',
    wantBoss: false,
  },
  {
    key: 'merchant',
    el: indMerchantEl,
    arrowEl: indMerchantArrowEl,
    labelEl: indMerchantLabelEl,
    visible: false,
    x: NaN,
    y: NaN,
    deg: NaN,
    label: '',
    isBoss: false,
    wantVisible: false,
    wantX: 0,
    wantY: 0,
    wantDeg: 0,
    wantLabel: '',
    wantBoss: false,
  },
  {
    key: 'port',
    el: indPortEl,
    arrowEl: indPortArrowEl,
    labelEl: indPortLabelEl,
    visible: false,
    x: NaN,
    y: NaN,
    deg: NaN,
    label: '',
    isBoss: false,
    wantVisible: false,
    wantX: 0,
    wantY: 0,
    wantDeg: 0,
    wantLabel: '',
    wantBoss: false,
  },
];

function computeIndicatorPlacement(slot, wx, wy, wz, label, isBoss, bounds) {
  tmpIndCam.set(wx, wy, wz).applyMatrix4(camera.matrixWorldInverse);
  tmpIndProj.set(wx, wy, wz).project(camera);

  const isBehind = tmpIndCam.z >= -0.25 || tmpIndProj.z > 1;
  const sx = (tmpIndProj.x * 0.5 + 0.5) * shellWidth;
  const sy = (-tmpIndProj.y * 0.5 + 0.5) * shellHeight;

  // Hysteresis avoids edge flickering as targets enter/leave the viewport
  const pad = slot.visible ? 14 : 0;
  const onScreen =
    !isBehind &&
    sx >= bounds.onMinX + pad &&
    sx <= bounds.onMaxX - pad &&
    sy >= bounds.onMinY + pad &&
    sy <= bounds.onMaxY - pad;

  if (onScreen) {
    slot.wantVisible = false;
    return;
  }

  let vx = tmpIndCam.x;
  let vy = -tmpIndCam.y;
  if (Math.hypot(vx, vy) < 1e-4) {
    vx = 0;
    vy = -1;
  }

  const tx = Math.abs(vx) > 1e-5 ? bounds.hx / Math.abs(vx) : Infinity;
  const ty = Math.abs(vy) > 1e-5 ? bounds.hy / Math.abs(vy) : Infinity;
  const t = Math.min(tx, ty);
  let ex = bounds.cx + vx * t;
  let ey = bounds.cy + vy * t;

  // Keep clear of top-left harbor prompt & compact contract tracker
  if (bounds.topLeftBottom > bounds.minY && ex < bounds.topLeftRight && ey < bounds.topLeftBottom) {
    if (ey <= bounds.minY + 4 && bounds.topLeftRight < bounds.radarLeft - 24) {
      ex = Math.max(ex, bounds.topLeftRight);
    } else {
      ey = Math.max(ey, bounds.topLeftBottom);
    }
  }

  // Keep clear of top-right radar widget
  if (ex > bounds.radarLeft && ey < bounds.radarBottom) {
    if (ey <= bounds.minY + 4) {
      ex = Math.min(ex, bounds.radarLeft);
    } else {
      ey = Math.max(ey, bounds.radarBottom);
    }
  }

  // Keep clear of bottom-right skills column
  if (ex > bounds.skillsLeft && ey > bounds.skillsTop) {
    if (ey >= bounds.maxY - 4) {
      ex = Math.min(ex, bounds.skillsLeft);
    } else if (ey - bounds.skillsTop < ex - bounds.skillsLeft) {
      ey = Math.min(ey, bounds.skillsTop);
    } else {
      ex = Math.min(ex, bounds.skillsLeft);
    }
  }

  ex = THREE.MathUtils.clamp(ex, bounds.minX, bounds.maxX);
  ey = THREE.MathUtils.clamp(ey, bounds.minY, bounds.maxY);

  slot.wantVisible = true;
  slot.wantX = ex;
  slot.wantY = ey;
  slot.wantDeg = Math.round(Math.atan2(vx, -vy) * (180 / Math.PI));
  slot.wantLabel = label;
  slot.wantBoss = isBoss;
}

const indBounds = {
  minX: 26,
  maxX: 364,
  minY: 124,
  maxY: 800,
  cx: 195,
  cy: 462,
  hx: 169,
  hy: 338,
  onMinX: 22,
  onMaxX: 368,
  onMinY: 96,
  onMaxY: 792,
  topLeftRight: 214,
  topLeftBottom: 124,
  radarLeft: 268,
  radarBottom: 232,
  skillsLeft: 282,
  skillsTop: 588,
};

function updateEdgeIndicators() {
  const p = state.player;
  const active = Boolean(p && p.alive && !state.docked && !state.gameOver && shellWidth > 0 && shellHeight > 0);

  if (!active) {
    for (let i = 0; i < edgeIndicatorSlots.length; i++) {
      const slot = edgeIndicatorSlots[i];
      if (slot.visible) {
        slot.visible = false;
        slot.el.classList.add('hidden');
      }
    }
    return;
  }

  // Ensure camera world matrix matches this frame's lookAt before projecting
  camera.updateMatrixWorld();

  const safe = cachedSafeInsets;
  const hasHarborPrompt = Boolean(hudCache.harborPromptText);
  const hasContractTracker = Boolean(hudCache.contractVisible);
  const topHudClear = 124;
  indBounds.minX = safe.left + 26;
  indBounds.maxX = Math.max(indBounds.minX + 10, shellWidth - safe.right - 26);
  indBounds.minY = safe.top + topHudClear;
  indBounds.maxY = Math.max(indBounds.minY + 10, shellHeight - safe.bottom - 44);
  indBounds.cx = (indBounds.minX + indBounds.maxX) * 0.5;
  indBounds.cy = (indBounds.minY + indBounds.maxY) * 0.5;
  indBounds.hx = (indBounds.maxX - indBounds.minX) * 0.5;
  indBounds.hy = (indBounds.maxY - indBounds.minY) * 0.5;

  indBounds.onMinX = safe.left + 22;
  indBounds.onMaxX = shellWidth - safe.right - 22;
  indBounds.onMinY = safe.top + 96;
  indBounds.onMaxY = shellHeight - safe.bottom - 52;

  indBounds.radarLeft = shellWidth - safe.right - 122;
  indBounds.radarBottom = safe.top + 232;
  const compactWidth = shellWidth <= 400;
  const trackerMaxW = compactWidth ? 186 : 208;
  indBounds.topLeftRight = Math.min(indBounds.radarLeft - 12, safe.left + 12 + trackerMaxW + 18);
  let topLeftClearH = 0;
  if (hasHarborPrompt && hasContractTracker) {
    topLeftClearH = compactWidth ? 222 : 212;
  } else if (hasContractTracker) {
    topLeftClearH = 178;
  } else if (hasHarborPrompt) {
    topLeftClearH = 162;
  }
  indBounds.topLeftBottom = topLeftClearH > 0 ? safe.top + topLeftClearH : indBounds.minY;
  indBounds.skillsLeft = shellWidth - safe.right - 106;
  indBounds.skillsTop = shellHeight - safe.bottom - (shellHeight <= 640 ? 222 : 256);

  // 1. Nearest hostile pirate / boss
  const pirateSlot = edgeIndicatorSlots[0];
  let nearPir = null;
  let nearPirDistSq = Infinity;
  for (let i = 0; i < state.pirates.length; i++) {
    const pir = state.pirates[i];
    if (!pir.alive) continue;
    const dx = pir.x - p.x;
    const dz = pir.z - p.z;
    const dSq = dx * dx + dz * dz;
    if (dSq < nearPirDistSq) {
      nearPirDistSq = dSq;
      nearPir = pir;
    }
  }
  if (nearPir) {
    const d = Math.sqrt(nearPirDistSq);
    const dm = Math.max(5, Math.round(d / 5) * 5);
    const lbl = nearPir.isBoss ? `BOSS ${dm}m` : `${dm}m`;
    computeIndicatorPlacement(pirateSlot, nearPir.x, 2.6, nearPir.z, lbl, Boolean(nearPir.isBoss), indBounds);
  } else {
    pirateSlot.wantVisible = false;
  }

  // 2. Active merchant convoy during escort
  const merchantSlot = edgeIndicatorSlots[1];
  if (state.merchant && state.merchant.alive) {
    const m = state.merchant;
    const d = Math.hypot(m.x - p.x, m.z - p.z);
    const dm = Math.max(5, Math.round(d / 5) * 5);
    computeIndicatorPlacement(merchantSlot, m.x, 2.6, m.z, `CONVOY ${dm}m`, false, indBounds);
  } else {
    merchantSlot.wantVisible = false;
  }

  // 3. Port Royal when relevant (bounties, contract ready to claim, promotion, low hull, or escorting convoy home)
  const portSlot = edgeIndicatorSlots[2];
  const portRelevant = Boolean(
    state.harbor &&
      (state.contractComplete ||
        state.unclaimedBounties > 0 ||
        isActiveContractReadyToClaim() ||
        canPromoteNow() ||
        p.hp / p.maxHp <= 0.38 ||
        (state.merchant && state.merchant.alive))
  );
  if (portRelevant) {
    const h = state.harbor;
    const d = Math.hypot(h.dockX - p.x, h.dockZ - p.z);
    const dm = Math.max(5, Math.round(d / 5) * 5);
    computeIndicatorPlacement(portSlot, h.dockX, 2.5, h.dockZ, `PORT ${dm}m`, false, indBounds);
  } else {
    portSlot.wantVisible = false;
  }

  // Separate any visible indicators that would overlap on the same edge
  for (let i = 0; i < edgeIndicatorSlots.length; i++) {
    const a = edgeIndicatorSlots[i];
    if (!a.wantVisible) continue;
    for (let j = i + 1; j < edgeIndicatorSlots.length; j++) {
      const b = edgeIndicatorSlots[j];
      if (!b.wantVisible) continue;
      const dx = b.wantX - a.wantX;
      const dy = b.wantY - a.wantY;
      const dist = Math.hypot(dx, dy);
      if (dist < 44) {
        const push = (44 - dist) * 0.5;
        const onVerticalEdge =
          Math.abs(a.wantX - indBounds.minX) < 6 || Math.abs(a.wantX - indBounds.maxX) < 6;
        if (onVerticalEdge) {
          const dir = dy >= 0 ? 1 : -1;
          a.wantY = THREE.MathUtils.clamp(a.wantY - dir * push, indBounds.minY, indBounds.maxY);
          b.wantY = THREE.MathUtils.clamp(b.wantY + dir * push, indBounds.minY, indBounds.maxY);
        } else {
          const dir = dx >= 0 ? 1 : -1;
          a.wantX = THREE.MathUtils.clamp(a.wantX - dir * push, indBounds.minX, indBounds.maxX);
          b.wantX = THREE.MathUtils.clamp(b.wantX + dir * push, indBounds.minX, indBounds.maxX);
        }
      }
    }
  }

  // Commit minimal DOM style writes only when quantized values changed
  for (let i = 0; i < edgeIndicatorSlots.length; i++) {
    const slot = edgeIndicatorSlots[i];
    if (slot.visible !== slot.wantVisible) {
      slot.visible = slot.wantVisible;
      slot.el.classList.toggle('hidden', !slot.visible);
    }
    if (!slot.visible) continue;

    const qx = Math.round(slot.wantX * 2) / 2;
    const qy = Math.round(slot.wantY * 2) / 2;
    if (slot.x !== qx || slot.y !== qy) {
      slot.x = qx;
      slot.y = qy;
      slot.el.style.transform = `translate3d(${qx}px, ${qy}px, 0)`;
    }
    if (slot.deg !== slot.wantDeg) {
      slot.deg = slot.wantDeg;
      slot.arrowEl.style.transform = `rotate(${slot.deg}deg)`;
    }
    if (slot.label !== slot.wantLabel) {
      slot.label = slot.wantLabel;
      slot.labelEl.textContent = slot.label;
    }
    if (slot.key === 'pirate' && slot.isBoss !== slot.wantBoss) {
      slot.isBoss = slot.wantBoss;
      slot.el.classList.toggle('is-boss', slot.isBoss);
    }
  }
}

// ============================================================================
// MAIN LOOP
// ============================================================================
let lastTs = performance.now();
const RADAR_UPDATE_INTERVAL = 0.05; // 20 Hz radar redraw
let radarAccum = RADAR_UPDATE_INTERVAL;
let lastRegionLabel = '';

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
  if (nearestRegion !== lastRegionLabel) {
    lastRegionLabel = nearestRegion;
    regionLabelEl.textContent = nearestRegion;
  }

  // Small Colonial Towns on radar (white-teal house square; pulses orange when under pirate raid!)
  for (const town of state.towns) {
    const dx = town.x - p.x;
    const dz = town.z - p.z;
    const d = Math.hypot(dx, dz);
    if (d > radarRange) continue;
    const rx = cx + dx * scale;
    const ry = cy + dz * scale;
    const raidPulse = town.underAttack && Math.sin(state.time * 8) > 0;
    radarCtx.fillStyle = raidPulse ? '#ff8c2b' : '#dff6ff';
    radarCtx.strokeStyle = town.underAttack ? '#ff3b30' : '#1b4965';
    radarCtx.lineWidth = 1.4;
    radarCtx.fillRect(rx - 3.5, ry - 3.5, 7, 7);
    radarCtx.strokeRect(rx - 3.5, ry - 3.5, 7, 7);
  }

  // Ambient Friendly Merchant Trade Vessels (soft blue dots)
  for (const tr of state.traders) {
    if (!tr.alive) continue;
    const dx = tr.x - p.x;
    const dz = tr.z - p.z;
    const d = Math.hypot(dx, dz);
    if (d > radarRange) continue;
    const rx = cx + dx * scale;
    const ry = cy + dz * scale;
    radarCtx.fillStyle = '#7cd8ff';
    radarCtx.beginPath();
    radarCtx.arc(rx, ry, 2.4, 0, Math.PI * 2);
    radarCtx.fill();
  }

  // Forts on radar: RED = Hostile Pirate Fort, GOLD = Ready to Garrison, GREEN = Friendly Garrisoned Outpost!
  for (const fort of state.forts) {
    const dx = fort.x - p.x;
    const dz = fort.z - p.z;
    const d = Math.hypot(dx, dz);
    if (d > radarRange) continue;
    const rx = cx + dx * scale;
    const ry = cy + dz * scale;
    radarCtx.fillStyle =
      fort.status === 'friendly'
        ? '#34d96e'
        : (fort.status === 'capturable' ? '#ffd84d' : '#ff3b30');
    radarCtx.strokeStyle = fort.status === 'friendly' ? '#ffffff' : '#1b1111';
    radarCtx.lineWidth = 1.4;
    radarCtx.fillRect(rx - 4, ry - 4, 8, 8);
    radarCtx.strokeRect(rx - 4, ry - 4, 8, 8);
  }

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

  // Castaway Crew Rescue Rafts (bright green blips, clamped to radar rim!)
  for (const r of state.rescueRafts) {
    let dx = r.x - p.x;
    let dz = r.z - p.z;
    const d = Math.hypot(dx, dz);
    if (d > radarRange - 7) {
      dx = (dx / d) * (radarRange - 7);
      dz = (dz / d) * (radarRange - 7);
    }
    const rx = cx + dx * scale;
    const ry = cy + dz * scale;
    radarCtx.fillStyle = '#58eb85';
    radarCtx.strokeStyle = '#ffffff';
    radarCtx.lineWidth = 1.2;
    radarCtx.beginPath();
    radarCtx.arc(rx, ry, 3.8, 0, Math.PI * 2);
    radarCtx.fill();
    radarCtx.stroke();
  }

  // Naval Recon Patrol Buoys (bright cyan diamond blips, clamped to radar rim!)
  for (const b of state.reconBuoys) {
    let dx = b.x - p.x;
    let dz = b.z - p.z;
    const d = Math.hypot(dx, dz);
    if (d > radarRange - 7) {
      dx = (dx / d) * (radarRange - 7);
      dz = (dz / d) * (radarRange - 7);
    }
    const rx = cx + dx * scale;
    const ry = cy + dz * scale;
    radarCtx.fillStyle = '#62e5ff';
    radarCtx.strokeStyle = '#fff5c2';
    radarCtx.lineWidth = 1.2;
    radarCtx.fillRect(rx - 3, ry - 3, 6, 6);
    radarCtx.strokeRect(rx - 3, ry - 3, 6, 6);
  }

  // Escort ships (cyan dots)
  for (const esc of state.escorts) {
    if (!esc.alive) continue;
    const rx = cx + (esc.x - p.x) * scale;
    const ry = cy + (esc.z - p.z) * scale;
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
    const portHasRewards = state.unclaimedBounties > 0 || isActiveContractReadyToClaim();
    radarCtx.fillStyle = portHasRewards ? '#ffe066' : '#8be2ff';
    radarCtx.strokeStyle = '#142636';
    radarCtx.lineWidth = 1.2;
    radarCtx.beginPath();
    radarCtx.arc(rx, ry, portHasRewards ? 4.4 : 3.6, 0, Math.PI * 2);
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

function updatePirateForts(dt) {
  const p = state.player;
  for (let i = 0; i < state.forts.length; i++) {
    const f = state.forts[i];
    f.fireCooldown = Math.max(0, f.fireCooldown - dt);

    // 1. Defeated Pirate Fort waiting for crew garrison!
    if (f.status === 'capturable') {
      if (f.captureRing) {
        const pulse = 1.0 + Math.sin(state.time * 4.2 + i) * 0.06;
        f.captureRing.scale.set(pulse, pulse, 1);
      }
      if (p && p.alive && !state.docked) {
        const dist = Math.hypot(p.x - f.x, p.z - f.z);
        if (dist < f.radius + p.radius + 9.5) {
          // Garrison crew dropped off -> Fort flips to Friendly!
          f.status = 'friendly';
          f.hp = f.maxHp;
          if (f.captureRing) f.captureRing.visible = false;
          // Hide black pirate flag on the cove mesh & hoist our faction ensign!
          if (f.mesh) {
            f.mesh.traverse((child) => {
              if (!child.isMesh) return;
              const mats = Array.isArray(child.material) ? child.material : [child.material];
              if (mats.some((m) => m && m.name && (m.name.includes('Black_Flag') || m.name.includes('Skull_White')))) {
                child.visible = false;
              }
            });
          }
          if (f.friendlyFlag) {
            f.friendlyFlag.material.map = getFactionFlagTexture(state.faction);
            f.friendlyFlag.material.needsUpdate = true;
            f.friendlyFlag.visible = true;
          }
          f.hpBar.fill.material = getHpBarFillMat(0x34d96e);
          f.hpBar.group.visible = true;

          // Reward + partial hull repair from the new friendly garrison
          state.stats.fortsCaptured += 1;
          state.gold += 150;
          state.xp += 35;
          p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.25));
          saveCareer();
          sfx.playFanfare();
          spawnParticles(f.x, 8.5, f.z, 18, 0x58eb85, 3, 8, 0.55, 1.1, 2.5, 0.5, 1.0);
          spawnDamagePopup(f.x, 11.5, f.z, 'GARRISONED!', 'heal');
          showToast(`🏰 ${f.name} CAPTURED! FRIENDLY GARRISON DEFENDING THE SEAS! (+150 🪙)`, 3600);
        }
      }
      continue;
    }

    // Billboard HP bar
    f.hpBar.group.quaternion.copy(camera.quaternion);
    f.hpBar.fill.scale.x = Math.max(0.001, f.hp / f.maxHp);

    // 2. Hostile Pirate Fort: fires at player when close
    if (f.status === 'hostile' && f.alive) {
      if (p && p.alive && !state.docked) {
        const dx = p.x - f.x;
        const dz = p.z - f.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 58 && f.fireCooldown <= 0) {
          f.fireCooldown = 3.1;
          const nx = dx / dist;
          const nz = dz / dist;
          const idx = acquireProjectileSlot();
          const b = projectilePool[idx];
          b.team = 'pirate';
          b.x = f.x + nx * 6;
          b.y = 6.2;
          b.z = f.z + nz * 6;
          b.vx = nx * 36;
          b.vy = 5.0;
          b.vz = nz * 36;
          b.dmg = 14;
          b.isChainShot = false;
          b.life = 1.9;
          spawnParticles(b.x, b.y, b.z, 4, 0xffc864, 2, 5, 0.3, 0.6, 1.5, 0.6, 1.2);
          sfx.playCannon(true);
          markCombatActivity(6.5);
        }
      }
    }

    // 3. Friendly Garrisoned Fort: flutters faction flag & fires at nearby Pirates!
    if (f.status === 'friendly') {
      if (f.friendlyFlag) {
        f.friendlyFlag.rotation.y += Math.sin(state.time * 4.5 + i) * 0.006;
      }
      if (f.fireCooldown <= 0) {
        let bestPir = null;
        let bestDist = 74;
        for (let k = 0; k < state.pirates.length; k++) {
          const pir = state.pirates[k];
          if (!pir.alive) continue;
          const d = Math.hypot(pir.x - f.x, pir.z - f.z);
          if (d < bestDist) {
            bestDist = d;
            bestPir = pir;
          }
        }
        if (bestPir) {
          f.fireCooldown = 2.4;
          const nx = (bestPir.x - f.x) / bestDist;
          const nz = (bestPir.z - f.z) / bestDist;
          const idx = acquireProjectileSlot();
          const b = projectilePool[idx];
          b.team = 'ally';
          b.x = f.x + nx * 6;
          b.y = 6.2;
          b.z = f.z + nz * 6;
          b.vx = nx * 39;
          b.vy = 5.2;
          b.vz = nz * 39;
          b.dmg = 22;
          b.isChainShot = false;
          b.life = 2.0;
          spawnParticles(b.x, b.y, b.z, 4, 0xffe28a, 2, 5, 0.3, 0.6, 1.5, 0.6, 1.2);
          if (p && Math.hypot(p.x - f.x, p.z - f.z) < 110) sfx.playCannon(true);
        }
      }
    }
  }
}

const skyDay = new THREE.Color(0x3ba2bd);
const skySunset = new THREE.Color(0xd47a4a);
const skyNight = new THREE.Color(0x0d2138);
const skySquall = new THREE.Color(0x1f495e);

const fogDay = new THREE.Color(0x4eb3cc);
const fogSunset = new THREE.Color(0xd88856);
const fogNight = new THREE.Color(0x132b44);
const fogSquall = new THREE.Color(0x28566b);

const sunDayCol = new THREE.Color(0xfff4d6);
const sunSunsetCol = new THREE.Color(0xff9c4a);
const moonCol = new THREE.Color(0x9ec8ff);

const hemiSkyDay = new THREE.Color(0xdff7ff);
const hemiSkyNight = new THREE.Color(0x38618c);
const hemiGndDay = new THREE.Color(0x1b5e74);
const hemiGndNight = new THREE.Color(0x0b2236);

const _tmpSky = new THREE.Color();
const _tmpFog = new THREE.Color();
const _tmpSun = new THREE.Color();

function updateWeather(dt) {
  // 1. Advance Day / Sunset / Moonlit Night / Dawn cycle
  state.dayTime = (state.dayTime + dt / DAY_CYCLE_SECONDS) % 1.0;
  const t = state.dayTime;

  // Compute dusk/dawn warmth & nightFactor (0 = full day, 1 = full moonlit night)
  let night = 0;
  let dusk = 0;
  if (t >= 0.42 && t < 0.56) {
    // Golden Sunset
    const u = (t - 0.42) / 0.14;
    dusk = Math.sin(u * Math.PI);
    night = THREE.MathUtils.smoothstep(u, 0.35, 1.0);
  } else if (t >= 0.56 && t < 0.88) {
    // Moonlit Night
    night = 1.0;
  } else if (t >= 0.88) {
    // Rose-Gold Dawn
    const u = (t - 0.88) / 0.12;
    dusk = Math.sin(u * Math.PI) * 0.85;
    night = 1.0 - THREE.MathUtils.smoothstep(u, 0.0, 0.75);
  }
  state.nightFactor = night;

  // Update time-of-day badge & Wait-for-Dawn dock button
  const badgeIcon = night > 0.55 ? '🌙' : (dusk > 0.35 ? '🌅' : '☀');
  if (timeBadgeEl && timeBadgeEl.textContent !== badgeIcon) {
    timeBadgeEl.textContent = badgeIcon;
  }
  if (dawnBtn) {
    dawnBtn.classList.toggle('hidden', !(state.docked && night > 0.35));
  }

  // 2. Tropical Squall timer
  const sq = state.squall;
  sq.timer -= dt;
  if (sq.timer <= 0) {
    sq.active = !sq.active;
    sq.timer = sq.active ? 22 : 68;
    rainOverlayEl.classList.toggle('hidden', !sq.active);
    if (sq.active && state.running) {
      showToast('🌩 TROPICAL SQUALL! HIGH WINDS & CHOPPY SEAS', 2600);
    } else if (!sq.active && state.running) {
      showToast('☀ SKIES CLEARING OVER THE CARIBBEAN', 2000);
    }
  }
  sq.intensity = THREE.MathUtils.lerp(sq.intensity, sq.active ? 1 : 0, Math.min(1, dt * 0.8));

  // 3. Blend Sky, Fog, Sun/Moon, Hemisphere, Lighthouse & Ship Lanterns
  _tmpSky.copy(skyDay).lerp(skyNight, night).lerp(skySunset, dusk * 0.75).lerp(skySquall, sq.intensity * 0.65);
  _tmpFog.copy(fogDay).lerp(fogNight, night).lerp(fogSunset, dusk * 0.72).lerp(fogSquall, sq.intensity * 0.65);
  scene.background.copy(_tmpSky);
  scene.fog.color.copy(_tmpFog);
  // Reduced atmospheric visibility at night & during squalls!
  scene.fog.near = THREE.MathUtils.lerp(150, 82, Math.max(night * 0.85, sq.intensity * 0.55));
  scene.fog.far = THREE.MathUtils.lerp(340, 200, Math.max(night * 0.85, sq.intensity * 0.55));

  _tmpSun.copy(sunDayCol).lerp(moonCol, night).lerp(sunSunsetCol, dusk * 0.85);
  sunLight.color.copy(_tmpSun);
  const baseSunI = THREE.MathUtils.lerp(1.85, 0.72, night);
  sunLight.intensity = THREE.MathUtils.lerp(baseSunI, baseSunI * 0.62, sq.intensity);
  hemiLight.color.copy(hemiSkyDay).lerp(hemiSkyNight, night);
  hemiLight.groundColor.copy(hemiGndDay).lerp(hemiGndNight, night);
  hemiLight.intensity = THREE.MathUtils.lerp(0.95, 0.58, night);

  // Port Royal Lighthouse sweeps much brighter at dusk & night!
  lighthouseBeamMat.opacity = THREE.MathUtils.lerp(0.08, 0.28, Math.max(night, dusk * 0.6));
  harborLanternGlowMat.opacity = THREE.MathUtils.lerp(0.24, 0.68, night);

  // Glow all ship brass stern lanterns & player deck lantern light at night
  const lGlow = Math.max(night, dusk * 0.55);
  const updateLantern = (ship) => {
    if (!ship || !ship.lanternMat) return;
    ship.lanternMat.opacity = 0.25 + lGlow * 0.75;
    ship.lanternHaloMat.opacity = lGlow * 0.58;
    if (ship.lanternLight) {
      ship.lanternLight.intensity = lGlow * 2.4;
    }
  };
  updateLantern(state.player);
  updateLantern(state.merchant);
  for (let i = 0; i < state.escorts.length; i++) updateLantern(state.escorts[i]);
  for (let i = 0; i < state.pirates.length; i++) updateLantern(state.pirates[i]);

  sfx.setSquallLevel(sq.intensity);
}

// ============================================================================
// CARIBBEAN WILDLIFE: CIRCLING SEABIRDS, LEAPING DOLPHINS & SURFACING WHALES
// ============================================================================
const wildlife = {
  birds: [],
  dolphins: [],
  whales: [],
};

function initWildlife() {
  // 1. Low-poly white circling gulls above islands & Port Royal
  const wingGeo = new THREE.BoxGeometry(0.95, 0.08, 0.28);
  wingGeo.translate(0.45, 0, 0);
  const birdMat = new THREE.MeshStandardMaterial({ color: 0xf4f7fa, flatShading: true, roughness: 0.85 });
  const anchors = [
    { x: 0, z: 62 },
    { x: -76, z: -22 },
    { x: 80, z: -14 },
    { x: -18, z: -98 },
    { x: 18, z: -195 },
    { x: -145, z: 64 },
  ];
  for (let i = 0; i < 14; i++) {
    const a = anchors[i % anchors.length];
    const grp = new THREE.Group();
    const lw = new THREE.Mesh(wingGeo, birdMat);
    const rw = new THREE.Mesh(wingGeo, birdMat);
    rw.scale.x = -1;
    grp.add(lw, rw);
    scene.add(grp);
    wildlife.birds.push({
      group: grp,
      lw,
      rw,
      cx: a.x,
      cz: a.z,
      radius: 16 + (i % 4) * 6,
      height: 15 + (i % 5) * 3.2,
      speed: (0.28 + (i % 3) * 0.08) * (i % 2 === 0 ? 1 : -1),
      phase: i * 1.37,
    });
  }

  // 2. Low-poly silver-blue leaping dolphins
  const dolBodyGeo = new THREE.ConeGeometry(0.36, 2.3, 5);
  dolBodyGeo.rotateX(-Math.PI / 2);
  const dolMat = new THREE.MeshStandardMaterial({ color: 0x5c89a6, flatShading: true, roughness: 0.45 });
  for (let i = 0; i < 6; i++) {
    const mesh = new THREE.Mesh(dolBodyGeo, dolMat);
    scene.add(mesh);
    wildlife.dolphins.push({
      mesh,
      cx: (i < 3 ? -38 : 52),
      cz: (i < 3 ? -48 : -64),
      radius: 26 + (i % 3) * 5,
      speed: 0.34,
      phase: (i % 3) * 0.45 + (i >= 3 ? 2.4 : 0),
      jumpPhase: i * 1.1,
      wasAbove: false,
    });
  }

  // 3. Low-poly majestic surfacing whales in outer waters
  const whaleGeo = new THREE.BoxGeometry(3.2, 2.2, 9.5);
  const whaleTailGeo = new THREE.BoxGeometry(4.2, 0.35, 2.4);
  const whaleMat = new THREE.MeshStandardMaterial({ color: 0x2a455e, flatShading: true, roughness: 0.65 });
  const whaleSpots = [
    { cx: -115, cz: -45, r: 48 },
    { cx: 135, cz: -145, r: 54 },
  ];
  whaleSpots.forEach((ws, idx) => {
    const grp = new THREE.Group();
    const body = new THREE.Mesh(whaleGeo, whaleMat);
    const tail = new THREE.Mesh(whaleTailGeo, whaleMat);
    tail.position.set(0, 0.2, 5.4);
    grp.add(body, tail);
    scene.add(grp);
    wildlife.whales.push({
      group: grp,
      cx: ws.cx,
      cz: ws.cz,
      radius: ws.r,
      phase: idx * 3.1,
      spoutCooldown: 4 + idx * 5,
    });
  });
}

function updateWildlife(dt) {
  const t = state.time;

  // Seabirds circling & flapping
  for (let i = 0; i < wildlife.birds.length; i++) {
    const b = wildlife.birds[i];
    const ang = t * b.speed + b.phase;
    const x = b.cx + Math.cos(ang) * b.radius;
    const z = b.cz + Math.sin(ang) * b.radius;
    b.group.position.set(x, b.height + Math.sin(t * 1.6 + b.phase) * 1.1, z);
    b.group.rotation.y = -ang + (b.speed > 0 ? 0 : Math.PI);
    const flap = Math.sin(t * 7.5 + b.phase * 2) * 0.42;
    b.lw.rotation.z = flap;
    b.rw.rotation.z = -flap;
  }

  // Leaping dolphins arcing out of the waves
  for (let i = 0; i < wildlife.dolphins.length; i++) {
    const d = wildlife.dolphins[i];
    const ang = t * d.speed + d.phase;
    const x = d.cx + Math.cos(ang) * d.radius;
    const z = d.cz + Math.sin(ang) * d.radius;
    const jumpCycle = Math.sin(t * 2.4 + d.jumpPhase);
    const y = jumpCycle > 0.15 ? (jumpCycle - 0.15) * 3.2 - 0.35 : -1.6;
    const above = y > 0.05;
    if (above && !d.wasAbove) {
      spawnParticles(x, 0.3, z, 3, 0xeaf9ff, 1.2, 3.0, 0.25, 0.45, -10, 0.22, 0.42);
    }
    d.wasAbove = above;
    d.mesh.position.set(x, y, z);
    d.mesh.rotation.y = -ang;
    d.mesh.rotation.x = -Math.cos(t * 2.4 + d.jumpPhase) * 0.55;
  }

  // Surfacing whales with periodic water spouts!
  for (let i = 0; i < wildlife.whales.length; i++) {
    const w = wildlife.whales[i];
    const ang = t * 0.065 + w.phase;
    const x = w.cx + Math.cos(ang) * w.radius;
    const z = w.cz + Math.sin(ang) * w.radius;
    const surfaceWave = Math.sin(t * 0.32 + w.phase);
    const y = surfaceWave > 0.2 ? (surfaceWave - 0.2) * 1.75 - 0.6 : -2.6;
    w.group.position.set(x, y, z);
    w.group.rotation.y = -ang;
    w.group.rotation.x = -Math.cos(t * 0.32 + w.phase) * 0.14;

    w.spoutCooldown -= dt;
    if (y > 0.25 && w.spoutCooldown <= 0) {
      w.spoutCooldown = 9.0;
      spawnParticles(x, y + 1.4, z, 8, 0xeaf9ff, 1.5, 4.5, 0.6, 1.1, -6, 0.45, 0.9);
    }
  }
}

const _collisionShips = [];

function resolveShipCollisions(dt) {
  _collisionShips.length = 0;
  if (state.player && state.player.alive && !state.docked) _collisionShips.push(state.player);
  for (let i = 0; i < state.escorts.length; i++) {
    if (state.escorts[i].alive) _collisionShips.push(state.escorts[i]);
  }
  if (state.merchant && state.merchant.alive) _collisionShips.push(state.merchant);
  for (let i = 0; i < state.pirates.length; i++) {
    if (state.pirates[i].alive) _collisionShips.push(state.pirates[i]);
  }

  const n = _collisionShips.length;
  for (let i = 0; i < n; i++) {
    const a = _collisionShips[i];
    for (let j = i + 1; j < n; j++) {
      const b = _collisionShips[j];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const minDist = (a.radius + b.radius) * 0.78;
      const distSq = dx * dx + dz * dz;
      if (distSq >= minDist * minDist) continue;

      const dist = Math.sqrt(distSq) || 0.001;
      const nx = dx / dist;
      const nz = dz / dist;
      const overlap = minDist - dist;

      // Mass-weighted separation (larger warships push smaller sloops aside!)
      const massA = a.radius * a.radius;
      const massB = b.radius * b.radius;
      const totalMass = massA + massB;
      const ratioA = massB / totalMass;
      const ratioB = massA / totalMass;

      a.x -= nx * overlap * ratioA;
      a.z -= nz * overlap * ratioA;
      b.x += nx * overlap * ratioB;
      b.z += nz * overlap * ratioB;

      a.root.position.x = a.x;
      a.root.position.z = a.z;
      b.root.position.x = b.x;
      b.root.position.z = b.z;

      // Relative velocity along collision normal
      const vax = -Math.sin(a.yaw) * a.speed;
      const vaz = -Math.cos(a.yaw) * a.speed;
      const vbx = -Math.sin(b.yaw) * b.speed;
      const vbz = -Math.cos(b.yaw) * b.speed;
      const relImpact = (vax - vbx) * nx + (vaz - vbz) * nz;

      // Slightly dampen speeds on scrape/impact so ships grind realistically
      if (relImpact > 1.5) {
        a.speed *= 0.86;
        b.speed *= 0.86;
      }

      // Hostile ramming damage (friendly ships gently bump with zero damage)
      const isHostile = (a.team === 'pirate') !== (b.team === 'pirate');
      if (isHostile && relImpact > 3.5 && a.ramCooldown <= 0 && b.ramCooldown <= 0) {
        a.ramCooldown = 0.8;
        b.ramCooldown = 0.8;

        const hitX = (a.x + b.x) * 0.5;
        const hitZ = (a.z + b.z) * 0.5;

        // Bow alignment bonus: ship striking with its bow deals heavy ramming damage & takes less recoil
        const aBowAlign = Math.max(0, (-Math.sin(a.yaw)) * nx + (-Math.cos(a.yaw)) * nz);
        const bBowAlign = Math.max(0, (-Math.sin(b.yaw)) * (-nx) + (-Math.cos(b.yaw)) * (-nz));

        const speedFactor = THREE.MathUtils.clamp(relImpact / 12, 0.5, 1.8);
        const dmgToB = Math.round((14 + aBowAlign * 22) * (massA / massB) ** 0.45 * speedFactor);
        const dmgToA = Math.round((14 + bBowAlign * 22) * (massB / massA) ** 0.45 * speedFactor);

        // Fire Ship detonation on ram!
        if (a.isFireShip || b.isFireShip) {
          const fireShip = a.isFireShip ? a : b;
          const victim = a.isFireShip ? b : a;
          spawnParticles(fireShip.x, 3.0, fireShip.z, 24, 0xff6a1a, 4, 12, 0.5, 1.1, 2, 0.8, 1.8);
          damageShip(victim, 45, hitX, 2.2, hitZ);
          spawnDamagePopup(victim.x, 8.5, victim.z, 'FIRE SHIP!', 'crit');
          damageShip(fireShip, fireShip.maxHp + 10, fireShip.x, 2.0, fireShip.z);
          continue;
        }

        // Foam spray + heavy ramming timber crunch SFX
        spawnParticles(hitX, 1.4, hitZ, 8, 0xeaf9ff, 2.5, 6.5, 0.35, 0.65, -10, 0.45, 0.85);
        sfx.playRam();
        if (a.team === 'player' || b.team === 'player') {
          markCombatActivity(7.5);
        }

        if (dmgToB >= 6) {
          damageShip(b, dmgToB, hitX, 1.8, hitZ);
          if (aBowAlign > 0.72 && a.team === 'player') {
            spawnDamagePopup(b.x, 7.6, b.z, `RAM!`, 'crit');
          }
        }
        if (dmgToA >= 6) {
          damageShip(a, dmgToA, hitX, 1.8, hitZ);
          if (bBowAlign > 0.72 && b.team === 'player') {
            spawnDamagePopup(a.x, 7.6, a.z, `RAM!`, 'crit');
          }
        }
      }
    }
  }
}

function initAmbientTraders() {
  state.traders.forEach((tr) => scene.remove(tr.root));
  state.traders = [];
  if (!assets.merchantShip || state.towns.length === 0) return;

  const stops = [
    { x: 0, z: 36 },
    ...state.towns.map((t) => ({ x: t.x, z: t.z + t.radius + 14 })),
  ];
  for (let i = 0; i < 2; i++) {
    const startStop = stops[i % stops.length];
    const tr = createShip({
      team: 'merchant',
      modelTemplate: assets.merchantShip,
      x: startStop.x + (i === 0 ? -18 : 18),
      z: startStop.z - 14,
      yaw: 0,
      maxHp: 110,
      maxSpeed: 6.4,
      turnRate: 0.85,
      scale: 0.88,
      radius: 4.4,
      wakeOffset: 4.8,
      beamOffset: 2.0,
    });
    tr.isAmbientTrader = true;
    tr.routeStops = stops;
    tr.stopIdx = (i + 1) % stops.length;
    state.traders.push(tr);
  }
}

function updateTownsAndTraders(dt) {
  // 1. Ambient Merchant Traders cruising trade routes between Port Royal & Coastal Towns
  for (let i = 0; i < state.traders.length; i++) {
    const tr = state.traders[i];
    if (!tr.alive) {
      stepShip(tr, dt, 0, 0);
      continue;
    }
    const dest = tr.routeStops[tr.stopIdx];
    let tx = dest.x;
    let tz = dest.z;
    if (Math.hypot(dest.x - tr.x, dest.z - tr.z) < 22) {
      tr.stopIdx = (tr.stopIdx + 1) % tr.routeStops.length;
    }
    for (const isl of state.islands) {
      if (isl.isHarborPart) continue;
      const ix = tr.x - isl.x;
      const iz = tr.z - isl.z;
      const id = Math.hypot(ix, iz);
      if (id < isl.radius + 16 && id > 0.1) {
        tx += (ix / id) * 30;
        tz += (iz / id) * 30;
      }
    }
    const turn = steerTowardPoint(tr, tx, tz);
    stepShip(tr, dt, turn, 1.0);
  }

  // 2. Periodic Pirate Raids on Coastal Towns!
  if (state.towns.length > 0 && !state.docked) {
    const anyRaid = state.towns.some((t) => t.underAttack);
    if (!anyRaid) {
      state.townRaidTimer -= dt;
      if (state.townRaidTimer <= 0) {
        state.townRaidTimer = 48;
        const town = state.towns[Math.floor(Math.random() * state.towns.length)];
        const ang = Math.random() * Math.PI * 2;
        const rx = town.x + Math.cos(ang) * (town.radius + 26);
        const rz = town.z + Math.sin(ang) * (town.radius + 26);
        const raider = createShip({
          team: 'pirate',
          modelTemplate: assets.pirateSloop,
          x: rx,
          z: rz,
          yaw: 0,
          maxHp: 85,
          maxSpeed: 9.8,
          turnRate: 1.05,
          scale: 0.98,
        });
        raider.patrolCenterX = town.x;
        raider.patrolCenterZ = town.z;
        raider.patrolRadius = town.radius + 22;
        raider.raidingTown = town;
        state.pirates.push(raider);
        town.underAttack = true;
        town.raider = raider;
        showToast(`🔥 PIRATES RAIDING ${town.name}! DEFEND THE TOWN!`, 3400);
      }
    }
  }

  // Visual distress smoke rising from any town currently under pirate attack
  for (let i = 0; i < state.towns.length; i++) {
    const town = state.towns[i];
    if (town.underAttack) {
      if (!town.raider || !town.raider.alive) {
        town.underAttack = false;
        town.raider = null;
        continue;
      }
      town.smokeTimer -= dt;
      if (town.smokeTimer <= 0) {
        town.smokeTimer = 0.55;
        spawnParticles(town.x, 4.5, town.z, 2, 0x3b3d42, 0.8, 2.0, 0.8, 1.4, 3.0, 0.6, 1.2);
      }
    }
  }
}

function animate(ts) {
  requestAnimationFrame(animate);
  if (resetClockOnNextFrame) {
    lastTs = ts;
    resetClockOnNextFrame = false;
  }
  const rawDt = (ts - lastTs) / 1000;
  lastTs = ts;
  const dt = rawDt > 0 ? Math.min(0.05, rawDt) : 0;

  if (state.paused) {
    if (!document.hidden) {
      renderer.render(scene, camera);
    }
    return;
  }

  state.time += dt;

  // Gently shift wind direction every ~28s
  state.windChangeTimer -= dt;
  if (state.windChangeTimer <= 0) {
    state.windAngle = normalizeAngle(state.windAngle + (Math.random() - 0.5) * 1.4);
    state.windChangeTimer = 28;
  }

  // Skill timers
  if (state.running && !state.shopOpen) {
    for (let i = 0; i < SKILL_KEYS.length; i++) {
      const sk = state.skills[SKILL_KEYS[i]];
      if (sk.cd > 0) sk.cd = Math.max(0, sk.cd - dt);
      if (sk.active > 0) sk.active = Math.max(0, sk.active - dt);
    }
  }

  updateOcean(state.time);
  updateWeather(dt);
  updateMusicState(state.running && !state.shopOpen ? dt : 0);

  if (state.running && !state.shopOpen) {
    updatePlayer(dt);
    updateEscorts(dt);
    updateMerchant(dt);
    updatePirates(dt);
    resolveShipCollisions(dt);
    updatePirateForts(dt);
    updateTownsAndTraders(dt);
    updateHarborDock(dt);
    updateShoreFoam(state.time);
    updateWildlife(dt);
    updateMissionObjects(dt);
    updateSalvageCrates(dt);
    updatePendingShots(dt);
    updateProjectiles(dt);
    updateParticlesAndWakes(dt);
    updateCamera(dt);
    updateEdgeIndicators();
    updateHUD();
    radarAccum += dt;
    if (radarAccum >= RADAR_UPDATE_INTERVAL) {
      radarAccum = 0;
      drawRadar();
    }
  }

  if (!document.hidden) {
    renderer.render(scene, camera);
  }
}

// ============================================================================
// BOOTSTRAP
// ============================================================================
async function init() {
  showToast('LOADING 3D FLEET...', 5000);
  try {
    const base = import.meta.env.BASE_URL;
    const [navalSloop, navalBrig, navalFrigate, shipOfTheLine, pirateSloop, pirateBrig, pirateGalleon, merchantShip, island, coastalTown, crescentBay, reefCluster, pirateCove, volcanicAtoll, portRoyal] = await Promise.all([
      loadGLB(`${base}models/naval_sloop.glb`),
      loadGLB(`${base}models/naval_brig.glb`),
      loadGLB(`${base}models/naval_frigate.glb`),
      loadGLB(`${base}models/ship_of_the_line.glb`),
      loadGLB(`${base}models/pirate_sloop.glb`),
      loadGLB(`${base}models/pirate_brig.glb`),
      loadGLB(`${base}models/pirate_galleon.glb`),
      loadGLB(`${base}models/merchant_ship.glb`, 'ship'),
      loadGLB(`${base}models/tropical_island.glb`, 'island'),
      loadGLB(`${base}models/coastal_town_island.glb`, 'island'),
      loadGLB(`${base}models/crescent_bay_island.glb`, 'island'),
      loadGLB(`${base}models/reef_cluster.glb`, 'island'),
      loadGLB(`${base}models/pirate_cove_island.glb`, 'island'),
      loadGLB(`${base}models/volcanic_atoll.glb`, 'island'),
      loadGLB(`${base}models/port_royal_harbor.glb`, 'harbor'),
    ]);
    assets.navalSloop = navalSloop;
    assets.navalBrig = navalBrig;
    assets.navalFrigate = navalFrigate;
    assets.shipOfTheLine = shipOfTheLine;
    assets.pirateSloop = pirateSloop;
    assets.pirateBrig = pirateBrig;
    assets.pirateGalleon = pirateGalleon;
    assets.merchantShip = merchantShip;
    assets.island = island;
    assets.coastalTown = coastalTown;
    assets.crescentBay = crescentBay;
    assets.reefCluster = reefCluster;
    assets.pirateCove = pirateCove;
    assets.volcanicAtoll = volcanicAtoll;
    assets.portRoyal = portRoyal;

    loadCareer();
    syncSettingsUI();
    factionBritishBtn.classList.toggle('active', state.faction !== 'spanish');
    factionSpanishBtn.classList.toggle('active', state.faction === 'spanish');
    buildIslands();
    initWildlife();
    initAmbientTraders();
    startWave(state.wave, { reason: 'init' });
    spawnActiveContractObjectives();
    state.running = false; // Wait cleanly on the Title & Faction Select screen until player clicks SET SAIL!
    if (state.stats.piratesSunk > 0 || state.gold > 0 || state.rankIdx > 0) {
      titleStartBtn.textContent = `CONTINUE (${SHIP_CLASSES[state.rankIdx].rank})`;
    }
    updateMusicState(0);
    if (document.hidden) {
      sfx.setHidden(true);
      pauseGame('hidden');
    }
    requestAnimationFrame(animate);
  } catch (err) {
    console.error('Failed to load GLB models:', err);
    showToast('ERROR LOADING MODELS (CHECK CONSOLE)', 10000);
  }
}

init();
