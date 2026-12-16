// Luthier Astrolabe - Core Canvas Layout, Game Loop, Player, Collisions, Alignment, Triangulation & Thermal Cycles

const LOGICAL_WIDTH = 960;
const LOGICAL_HEIGHT = 640;
const WALL_MARGIN = 24;

const ALIGNMENT_TOLERANCE = {
  easy: 8,
  normal: 5,
  hard: 3
};

const REFERENCE_STARS = [
  { x: 390, y: 230, name: 'Polaris' },
  { x: 480, y: 260, name: 'Vega' },
  { x: 560, y: 240, name: 'Capella' },
  { x: 430, y: 290, name: 'Deneb' },
  { x: 530, y: 285, name: 'Altair' },
  { x: 460, y: 335, name: 'Schedar' },
  { x: 505, y: 315, name: 'Rigel' },
  { x: 410, y: 365, name: 'Sirius' },
  { x: 550, y: 360, name: 'Aldebaran' }
];

const canvas = document.getElementById('game-canvas');
const ctx = canvas ? canvas.getContext('2d') : null;
const dialCanvas = document.getElementById('dial-canvas');
const dialCtx = dialCanvas ? dialCanvas.getContext('2d') : null;

const keys = {};

const player = {
  x: LOGICAL_WIDTH / 2,
  y: LOGICAL_HEIGHT / 2 + 80,
  halfW: 13,
  halfH: 14,
  speed: 210,
  facingX: 0,
  facingY: 1,
  isMoving: false,
  walkTime: 0
};

const WORKSHOP_COLLIDERS = [
  { id: 'shelf-left', type: 'shelf', x: 60, y: 28, w: 220, h: 44, label: 'Timber Shelf' },
  { id: 'shelf-right', type: 'shelf', x: 680, y: 28, w: 220, h: 44, label: 'Brass Shelf' },
  { id: 'bench-tl', type: 'bench', x: 130, y: 140, w: 160, h: 64, label: 'Bench NW' },
  { id: 'bench-tr', type: 'bench', x: 670, y: 140, w: 160, h: 64, label: 'Bench NE' },
  { id: 'bench-bl', type: 'bench', x: 130, y: 440, w: 160, h: 64, label: 'Bench SW' },
  { id: 'bench-br', type: 'bench', x: 670, y: 440, w: 160, h: 64, label: 'Bench SE' },
  { id: 'inst-left', type: 'instrument', x: 36, y: 260, w: 44, h: 120, label: 'Bass Rack' },
  { id: 'inst-right', type: 'instrument', x: 880, y: 260, w: 44, h: 120, label: 'Harp Stand' }
];

const astrolabeRigs = [
  {
    id: 'RIG-NW',
    name: 'North-West Soundboard Rig',
    x: 210,
    y: 172,
    interactionRadius: 72,
    thermalSensitivity: 0.85,
    currentAltitude: 18,
    displayAltitude: 18,
    targetAltitude: 45,
    currentBearing: 90,
    displayBearing: 90,
    targetBearing: 108,
    confirmedBearing: null,
    stringTension: 'Nominal',
    aligned: false,
    triangulated: false
  },
  {
    id: 'RIG-NE',
    name: 'North-East Soundboard Rig',
    x: 750,
    y: 172,
    interactionRadius: 72,
    thermalSensitivity: 1.1,
    currentAltitude: 32,
    displayAltitude: 32,
    targetAltitude: 160,
    currentBearing: 210,
    displayBearing: 210,
    targetBearing: 252,
    confirmedBearing: null,
    stringTension: 'Tense',
    aligned: false,
    triangulated: false
  },
  {
    id: 'RIG-SW',
    name: 'South-West Soundboard Rig',
    x: 210,
    y: 472,
    interactionRadius: 72,
    thermalSensitivity: 0.95,
    currentAltitude: 12,
    displayAltitude: 12,
    targetAltitude: 300,
    currentBearing: 40,
    displayBearing: 40,
    targetBearing: 52,
    confirmedBearing: null,
    stringTension: 'Nominal',
    aligned: false,
    triangulated: false
  },
  {
    id: 'RIG-SE',
    name: 'South-East Soundboard Rig',
    x: 750,
    y: 472,
    interactionRadius: 72,
    thermalSensitivity: 1.25,
    currentAltitude: 50,
    displayAltitude: 50,
    targetAltitude: 225,
    currentBearing: 300,
    displayBearing: 300,
    targetBearing: 308,
    confirmedBearing: null,
    stringTension: 'Dissonant',
    aligned: false,
    triangulated: false
  }
];

const TENSION_RELEASE_POINTS = [
  { id: 'rel-north', x: 480, y: 92, radius: 52, label: 'Tuning Pegs N' },
  { id: 'rel-south', x: 480, y: 552, radius: 52, label: 'Tuning Pegs S' }
];

const SAVE_KEY = 'g1651_luthier_astrolabe_save';
const PREFS_KEY = 'g1651_luthier_astrolabe_prefs';

const BACKGROUND_PATHS = {
  menu: 'assets/backgrounds/main-menu.jpg',
  1: 'assets/backgrounds/level-1.jpg',
  2: 'assets/backgrounds/level-2.jpg',
  3: 'assets/backgrounds/level-3.jpg',
  4: 'assets/backgrounds/level-4.jpg',
  5: 'assets/backgrounds/level-5.jpg'
};
const backgroundImages = {};

function preloadBackgrounds() {
  for (const [key, src] of Object.entries(BACKGROUND_PATHS)) {
    const img = new Image();
    img.src = src;
    img.onload = () => {
      backgroundImages[key] = img;
    };
  }
}

const audioState = {
  ctx: null,
  masterGain: null,
  sfxGain: null,
  ambientGain: null,
  ambientOsc: null,
  muted: false,
  masterVol: 0.8,
  sfxVol: 0.8,
  ambientVol: 0.5,
  reducedMotion: false,
  lastStepTime: 0,
  lastClickTime: 0
};

const particles = [];
const dustParticles = Array.from({ length: 28 }, () => ({
  x: Math.random() * LOGICAL_WIDTH,
  y: Math.random() * LOGICAL_HEIGHT,
  r: 1 + Math.random() * 1.5,
  vy: -6 - Math.random() * 8,
  alpha: 0.15 + Math.random() * 0.25
}));

const gameState = {
  gameId: 'G1651',
  title: 'Luthier Astrolabe',
  screen: 'MENU',
  previousScreen: 'MENU',
  difficulty: 'hard',
  currentLevel: 1,
  totalLevels: typeof LEVELS !== 'undefined' ? LEVELS.length : 5,
  paused: false,
  gameOver: false,
  score: 0,
  dawnDuration: 120,
  dawnRemaining: 120,
  showCollisionDebug: false,
  nearbyRig: null,
  activeRig: null,
  nearbyReleasePoint: null,
  stringTension: 0,
  barriersActive: false,
  releaseCooldownRemaining: 0,
  tensionFeedback: '',
  tensionFeedbackTimer: 0,
  triangulatedPoint: null,
  triangulationComplete: false,
  constellationPulse: 0,
  thermalPhase: 'Expansion',
  thermalTimer: 0,
  ambientTemp: 20,
  thermalWarning: '',
  thermalWarningTimer: 0,
  feedbackMessage: '',
  feedbackType: '',
  elapsedTime: 0,
  lastTimestamp: 0,
  animationFrameId: null
};

function validateLevelsConfig() {
  if (typeof LEVELS === 'undefined' || !Array.isArray(LEVELS) || LEVELS.length !== 5) {
    return false;
  }
  return LEVELS.every((lvl) =>
    lvl &&
    typeof lvl.id === 'number' &&
    typeof lvl.dawnDuration === 'number' && lvl.dawnDuration > 0 &&
    typeof lvl.toleranceDeg === 'number' && lvl.toleranceDeg > 0 &&
    typeof lvl.requiredBearings === 'number' && lvl.requiredBearings >= 2 &&
    Array.isArray(lvl.rigs) && lvl.rigs.length >= lvl.requiredBearings &&
    lvl.thermal && typeof lvl.thermal.cycleDuration === 'number'
  );
}

function getCurrentLevelConfig() {
  if (typeof LEVELS !== 'undefined' && LEVELS[gameState.currentLevel - 1]) {
    return LEVELS[gameState.currentLevel - 1];
  }
  return {
    id: 1,
    targetStar: { x: 480, y: 260, name: 'Vega', constellation: 'Lyra' },
    tolerance: 28,
    thermal: { minTemp: 16, maxTemp: 28, cycleDuration: 18, driftRate: 0.35 }
  };
}

function normalizeAngle(deg) {
  return ((deg % 360) + 360) % 360;
}

function shortestAngleDistance(a, b) {
  return Math.abs(((a - b + 540) % 360) - 180);
}

function getAlignmentAccuracy(rig) {
  const dist = shortestAngleDistance(rig.currentAltitude, rig.targetAltitude);
  return Math.max(0, Math.round((1 - dist / 180) * 100));
}

function getBearingAccuracy(rig) {
  const dist = shortestAngleDistance(rig.currentBearing, rig.targetBearing);
  return Math.max(0, Math.round((1 - dist / 180) * 100));
}

function setRigFeedback(message, type = '') {
  gameState.feedbackMessage = message;
  gameState.feedbackType = type;
  const el = document.getElementById('rig-feedback');
  if (el) {
    el.textContent = message;
    el.className = 'rig-feedback' + (type ? ` ${type}` : '');
  }
}

function updateHudThermal() {
  const thermalCfg = getCurrentLevelConfig().thermal;
  const remaining = Math.max(0, Math.ceil(thermalCfg.cycleDuration - gameState.thermalTimer));
  const hudThermal = document.getElementById('hud-thermal');
  if (hudThermal) {
    hudThermal.textContent = `${gameState.thermalPhase} ${gameState.ambientTemp.toFixed(1)}°C (${remaining}s)`;
  }
}

function formatTimeMMSS(seconds) {
  const clamped = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function updateHudDawn() {
  const hudDawn = document.getElementById('hud-dawn');
  if (!hudDawn) return;
  hudDawn.textContent = formatTimeMMSS(gameState.dawnRemaining);
  hudDawn.classList.remove('warn', 'critical');
  if (gameState.dawnRemaining <= 10) {
    hudDawn.classList.add('critical');
  } else if (gameState.dawnRemaining <= 30) {
    hudDawn.classList.add('warn');
  }
}

function updateHudTension() {
  const fill = document.getElementById('hud-tension-fill');
  const val = document.getElementById('hud-tension-val');
  const pct = Math.round(gameState.stringTension);
  if (fill) {
    fill.style.width = `${pct}%`;
    fill.style.background = gameState.barriersActive
      ? '#ef4444'
      : pct >= 55
        ? '#f97316'
        : '#5ec8f2';
  }
  if (val) {
    val.textContent = gameState.releaseCooldownRemaining > 0
      ? `${pct}% (CD ${gameState.releaseCooldownRemaining.toFixed(0)}s)`
      : `${pct}%`;
  }
}

function updateHudScore() {
  const el = document.getElementById('hud-score');
  if (el) {
    el.textContent = String(gameState.score);
  }
}

function updateHudBearings() {
  const req = getCurrentLevelConfig().requiredBearings ?? 2;
  const calibrated = astrolabeRigs.filter((r) => r.aligned).length;
  const bearings = astrolabeRigs.filter((r) => r.triangulated).length;
  const pct = gameState.triangulationComplete
    ? 100
    : Math.min(90, Math.round((bearings / req) * 80 + (calibrated / req) * 10));
  const hudBearings = document.getElementById('hud-bearings');
  if (hudBearings) {
    hudBearings.textContent = `${bearings} / ${req} (${pct}%)`;
  }
}

function updateRigPanelUI(rig) {
  if (!rig) return;
  document.getElementById('rig-panel-title').textContent = rig.name;
  document.getElementById('rig-panel-id').textContent = rig.id;
  document.getElementById('rig-altitude').textContent = `${Math.round(rig.currentAltitude)}° / ${rig.targetAltitude}°`;
  const altOff = Math.round(shortestAngleDistance(rig.currentAltitude, rig.targetAltitude));
  const bearOff = Math.round(shortestAngleDistance(rig.currentBearing, rig.targetBearing));
  document.getElementById('rig-accuracy').textContent = rig.aligned
    ? `Bearing ${getBearingAccuracy(rig)}% (${bearOff}° off)`
    : `${getAlignmentAccuracy(rig)}% (${altOff}° off)`;
  document.getElementById('rig-bearing').textContent = `${Math.round(rig.currentBearing)}° / ${rig.targetBearing}°`;
  document.getElementById('rig-aligned').textContent = rig.triangulated
    ? 'Bearing Locked'
    : rig.aligned
      ? 'Altitude Aligned'
      : 'Unaligned';
}

function openRigPanel(rig) {
  if (!rig) return;
  gameState.activeRig = rig;
  player.isMoving = false;

  const panel = document.getElementById('rig-panel');
  if (!panel) return;

  updateRigPanelUI(rig);
  if (rig.triangulated) {
    setRigFeedback('Star Bearing Confirmed', 'success');
  } else if (rig.aligned) {
    setRigFeedback('Altitude Aligned — Use Z/X for Bearing, Space to Confirm', 'success');
  } else {
    setRigFeedback('Use Q/R for Altitude, Space to Confirm', '');
  }

  panel.classList.remove('hidden');
}

function closeRigPanel() {
  gameState.activeRig = null;
  const panel = document.getElementById('rig-panel');
  if (panel) {
    panel.classList.add('hidden');
  }
}

function intersectRays(p1, deg1, p2, deg2) {
  const rad1 = ((deg1 - 90) * Math.PI) / 180;
  const rad2 = ((deg2 - 90) * Math.PI) / 180;
  const dx1 = Math.cos(rad1);
  const dy1 = Math.sin(rad1);
  const dx2 = Math.cos(rad2);
  const dy2 = Math.sin(rad2);

  const det = dx1 * dy2 - dy1 * dx2;
  if (Math.abs(det) < 1e-4) {
    return null;
  }

  const rx = p2.x - p1.x;
  const ry = p2.y - p1.y;
  const t = (rx * dy2 - ry * dx2) / det;
  const u = (rx * dy1 - ry * dx1) / det;

  if (t < 0 || u < 0) {
    return null;
  }

  return {
    x: p1.x + t * dx1,
    y: p1.y + t * dy1
  };
}

function evaluateTriangulation() {
  const levelCfg = getCurrentLevelConfig();
  const req = levelCfg.requiredBearings ?? 2;
  const calibrated = astrolabeRigs.filter((r) => r.triangulated && r.confirmedBearing !== null);
  if (calibrated.length < req) {
    gameState.triangulationComplete = false;
    gameState.triangulatedPoint = null;
    updateHudBearings();
    return;
  }

  const target = levelCfg.targetStar;
  const tolerance = levelCfg.tolerance ?? 25;

  for (let i = 0; i < calibrated.length; i++) {
    for (let j = i + 1; j < calibrated.length; j++) {
      const hit = intersectRays(
        calibrated[i],
        calibrated[i].confirmedBearing,
        calibrated[j],
        calibrated[j].confirmedBearing
      );
      if (hit) {
        const dist = Math.hypot(hit.x - target.x, hit.y - target.y);
        if (dist <= tolerance) {
          gameState.triangulatedPoint = hit;
          gameState.triangulationComplete = true;
          updateHudBearings();
          return;
        }
      }
    }
  }

  gameState.triangulationComplete = false;
  gameState.triangulatedPoint = null;
  updateHudBearings();
}

function getTutorialMessage() {
  if (gameState.currentLevel !== 1 || gameState.triangulationComplete || gameState.gameOver) {
    return '';
  }
  const calibratedCount = astrolabeRigs.filter((r) => r.triangulated).length;
  if (gameState.activeRig) {
    if (!gameState.activeRig.aligned) {
      return 'Tutorial: Use Q / R to align the Altitude Ring, then press Space to confirm.';
    }
    if (!gameState.activeRig.triangulated) {
      return 'Tutorial: Use Z / X to set the Star Bearing, then press Space to confirm.';
    }
    return 'Tutorial: Rig calibrated! Press Esc to close and move to the next rig.';
  }
  if (calibratedCount === 0) {
    if (gameState.nearbyRig) {
      return 'Tutorial: Press E to interact with the highlighted astrolabe rig.';
    }
    return 'Welcome! Move with WASD or Arrow Keys to the highlighted astrolabe rig.';
  }
  if (calibratedCount === 1) {
    return 'Tutorial: Great! Move to the second rig. Watch for slow thermal drift!';
  }
  return '';
}

function clampUnit(val, fallback) {
  return typeof val === 'number' && Number.isFinite(val)
    ? Math.max(0, Math.min(1, val))
    : fallback;
}

function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return;
    const p = JSON.parse(raw);
    if (!p || typeof p !== 'object') return;
    audioState.masterVol = clampUnit(p.masterVol, audioState.masterVol);
    audioState.sfxVol = clampUnit(p.sfxVol, audioState.sfxVol);
    audioState.ambientVol = clampUnit(p.ambientVol, audioState.ambientVol);
    if (typeof p.muted === 'boolean') audioState.muted = p.muted;
    if (typeof p.reducedMotion === 'boolean') audioState.reducedMotion = p.reducedMotion;
  } catch {
    // Ignore storage errors
  }
}

function savePrefs() {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify({
      masterVol: audioState.masterVol,
      sfxVol: audioState.sfxVol,
      ambientVol: audioState.ambientVol,
      muted: audioState.muted,
      reducedMotion: audioState.reducedMotion
    }));
  } catch {
    // Ignore storage errors
  }
}

function ensureAudioContext() {
  if (!audioState.ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    audioState.ctx = new AudioCtx();
    audioState.masterGain = audioState.ctx.createGain();
    audioState.sfxGain = audioState.ctx.createGain();
    audioState.ambientGain = audioState.ctx.createGain();

    audioState.sfxGain.connect(audioState.masterGain);
    audioState.ambientGain.connect(audioState.masterGain);
    audioState.masterGain.connect(audioState.ctx.destination);

    const osc = audioState.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 110;
    osc.connect(audioState.ambientGain);
    osc.start();
    audioState.ambientOsc = osc;
  }
  if (audioState.ctx.state === 'suspended') {
    audioState.ctx.resume().catch(() => {});
  }
  applyAudioVolumes();
  return audioState.ctx;
}

function applyAudioVolumes() {
  if (!audioState.masterGain) return;
  const master = audioState.muted ? 0 : audioState.masterVol;
  audioState.masterGain.gain.value = master;
  audioState.sfxGain.gain.value = audioState.sfxVol;
  audioState.ambientGain.gain.value = gameState.screen === 'PLAYING' ? audioState.ambientVol * 0.08 : 0;
}

function playTone(freq, duration, type = 'triangle', gainVal = 0.12) {
  const ctxAudio = ensureAudioContext();
  if (!ctxAudio || audioState.muted) return;
  const now = ctxAudio.currentTime;
  const osc = ctxAudio.createOscillator();
  const g = ctxAudio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  g.gain.setValueAtTime(gainVal, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(g);
  g.connect(audioState.sfxGain);
  osc.start(now);
  osc.stop(now + duration);
}

function playFootstep() {
  const now = performance.now();
  if (now - audioState.lastStepTime < 260) return;
  audioState.lastStepTime = now;
  playTone(130, 0.05, 'sine', 0.05);
}

function playRingClick() {
  const now = performance.now();
  if (now - audioState.lastClickTime < 60) return;
  audioState.lastClickTime = now;
  playTone(620, 0.04, 'triangle', 0.07);
}

function playAlignSuccess() {
  playTone(523.25, 0.18, 'sine', 0.12);
  setTimeout(() => playTone(659.25, 0.22, 'sine', 0.12), 90);
}

function playBearingSuccess() {
  playTone(659.25, 0.18, 'triangle', 0.12);
  setTimeout(() => playTone(783.99, 0.25, 'triangle', 0.12), 90);
}

function playErrorDissonant() {
  playTone(155, 0.2, 'sawtooth', 0.08);
}

function spawnParticles(x, y, color, count = 14) {
  if (audioState.reducedMotion) return;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
    const speed = 35 + Math.random() * 65;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.7 + Math.random() * 0.4,
      maxLife: 1.0,
      color,
      r: 2 + Math.random() * 2
    });
  }
}

function getDefaultProgress() {
  return { unlockedLevel: 1, completedLevels: {}, bestScores: {}, bestTimes: {} };
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return getDefaultProgress();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return getDefaultProgress();

    const maxLvl = gameState.totalLevels || 5;
    const rawLevel = parsed.unlockedLevel;
    const unlockedLevel = (typeof rawLevel === 'number' && Number.isFinite(rawLevel))
      ? Math.max(1, Math.min(maxLvl, Math.floor(rawLevel)))
      : 1;

    const isPlainObj = (o) => Boolean(o && typeof o === 'object' && !Array.isArray(o));

    return {
      unlockedLevel,
      completedLevels: isPlainObj(parsed.completedLevels) ? parsed.completedLevels : {},
      bestScores: isPlainObj(parsed.bestScores) ? parsed.bestScores : {},
      bestTimes: isPlainObj(parsed.bestTimes) ? parsed.bestTimes : {}
    };
  } catch {
    return getDefaultProgress();
  }
}

function saveProgress(progress) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage errors if localStorage is unavailable
  }
}

function recordLevelCompletion(levelId, score, timeRemaining) {
  const prog = loadProgress();
  prog.completedLevels[levelId] = true;
  if (!prog.bestScores[levelId] || score > prog.bestScores[levelId]) {
    prog.bestScores[levelId] = score;
  }
  if (!prog.bestTimes[levelId] || timeRemaining > prog.bestTimes[levelId]) {
    prog.bestTimes[levelId] = Math.round(timeRemaining);
  }
  if (levelId >= prog.unlockedLevel && levelId < gameState.totalLevels) {
    prog.unlockedLevel = levelId + 1;
  }
  saveProgress(prog);
}

const SCREEN_IDS = {
  MENU: 'menu-screen',
  LEVEL_SELECT: 'level-select-screen',
  HOW_TO_PLAY: 'how-to-play-screen',
  CONTROLS: 'controls-screen',
  SETTINGS: 'settings-screen',
  PAUSED: 'pause-screen',
  GAME_OVER: 'game-over-screen',
  FINAL_VICTORY: 'final-victory-screen',
  LEVEL_COMPLETE: 'level-complete-panel'
};

function showScreen(screenName) {
  gameState.previousScreen = gameState.screen;
  gameState.screen = screenName;
  gameState.paused = screenName !== 'PLAYING';

  for (const key in SCREEN_IDS) {
    const el = document.getElementById(SCREEN_IDS[key]);
    if (el) {
      el.classList.toggle('hidden', key !== screenName);
    }
  }

  if (screenName === 'LEVEL_SELECT') {
    renderLevelSelectCards();
  }
  applyAudioVolumes();
}

function renderLevelSelectCards() {
  const grid = document.getElementById('level-grid');
  if (!grid || typeof LEVELS === 'undefined') return;
  const prog = loadProgress();
  grid.innerHTML = '';

  for (const lvl of LEVELS) {
    const unlocked = lvl.id <= prog.unlockedLevel;
    const completed = Boolean(prog.completedLevels[lvl.id]);
    const best = prog.bestScores[lvl.id] ?? 0;
    const bestTime = prog.bestTimes[lvl.id];
    const timeLabel = typeof bestTime === 'number' ? ` · ${formatTimeMMSS(bestTime)}` : '';

    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'level-card' + (unlocked ? '' : ' locked');
    card.disabled = !unlocked;
    card.innerHTML = `
      <strong>${unlocked ? '' : '🔒 '}${lvl.name}</strong>
      <span class="hud-subvalue">Difficulty: ${lvl.difficulty || 'Normal'}</span>
      <span class="hud-subvalue">${completed ? `Completed · Best: ${best}${timeLabel}` : unlocked ? 'Unlocked' : 'Locked'}</span>
    `;
    if (unlocked) {
      card.addEventListener('click', () => {
        loadLevel(lvl.id);
        showScreen('PLAYING');
      });
    }
    grid.appendChild(card);
  }
}

function showLevelCompletePanel() {
  const avgAcc = Math.round(
    astrolabeRigs.reduce((sum, r) => sum + getAlignmentAccuracy(r), 0) / Math.max(1, astrolabeRigs.length)
  );
  if (gameState.currentLevel >= gameState.totalLevels) {
    recordLevelCompletion(gameState.currentLevel, gameState.score, gameState.dawnRemaining);
    const finalScoreEl = document.getElementById('final-victory-score');
    const finalTimeEl = document.getElementById('final-victory-time');
    const finalAccEl = document.getElementById('final-victory-accuracy');
    if (finalScoreEl) finalScoreEl.textContent = String(gameState.score);
    if (finalTimeEl) finalTimeEl.textContent = formatTimeMMSS(gameState.dawnRemaining);
    if (finalAccEl) finalAccEl.textContent = `${avgAcc}%`;
    showScreen('FINAL_VICTORY');
    return;
  }

  recordLevelCompletion(gameState.currentLevel, gameState.score, gameState.dawnRemaining);
  const panel = document.getElementById('level-complete-panel');
  if (!panel) return;
  const cfg = getCurrentLevelConfig();
  document.getElementById('complete-title').textContent = `${cfg.name} Completed`;
  document.getElementById('complete-score').textContent = String(gameState.score);
  document.getElementById('complete-time').textContent = formatTimeMMSS(gameState.dawnRemaining);
  document.getElementById('complete-accuracy').textContent = `${avgAcc}%`;
  const bearingsEl = document.getElementById('complete-bearings');
  if (bearingsEl) {
    const locked = astrolabeRigs.filter((r) => r.triangulated).length;
    bearingsEl.textContent = `${locked} / ${cfg.requiredBearings ?? locked}`;
  }

  const nextBtn = document.getElementById('btn-next-level');
  if (nextBtn) {
    const nextCfg = typeof LEVELS !== 'undefined' ? LEVELS[gameState.currentLevel] : null;
    nextBtn.disabled = !(nextCfg && nextCfg.implemented);
  }
  showScreen('LEVEL_COMPLETE');
}

function confirmAltitudeAlignment(rig) {
  if (!rig || rig.aligned) return;

  const cfg = getCurrentLevelConfig();
  const tolerance = cfg.toleranceDeg ?? ALIGNMENT_TOLERANCE[gameState.difficulty] ?? 3;
  const dist = shortestAngleDistance(rig.currentAltitude, rig.targetAltitude);

  if (dist <= tolerance) {
    rig.currentAltitude = rig.targetAltitude;
    rig.aligned = true;
    gameState.score += 100;
    updateHudScore();
    updateRigPanelUI(rig);
    playAlignSuccess();
    spawnParticles(rig.x, rig.y, '#d4af37', 16);
    setRigFeedback('Altitude Ring Aligned — Now Set Bearing (Z/X)', 'success');
  } else {
    playErrorDissonant();
    gameState.stringTension = Math.min(100, gameState.stringTension + 10);
    setRigFeedback(`Misaligned (${Math.round(dist)}° off) — Tension +10`, 'error');
  }
}

function confirmStarBearing(rig) {
  if (!rig || !rig.aligned || rig.triangulated) return;

  const cfg = getCurrentLevelConfig();
  const tolerance = cfg.toleranceDeg ?? ALIGNMENT_TOLERANCE[gameState.difficulty] ?? 3;
  const dist = shortestAngleDistance(rig.currentBearing, rig.targetBearing);

  if (dist <= tolerance) {
    rig.currentBearing = rig.targetBearing;
    rig.confirmedBearing = rig.targetBearing;
    rig.triangulated = true;
    gameState.score += 150;
    updateHudScore();
    updateRigPanelUI(rig);
    playBearingSuccess();
    spawnParticles(rig.x, rig.y, '#5ec8f2', 18);
    evaluateTriangulation();
    if (gameState.triangulationComplete) {
      gameState.score += Math.round(gameState.dawnRemaining * 5);
      updateHudScore();
      setRigFeedback('Constellation Triangulated!', 'success');
      closeRigPanel();
      showLevelCompletePanel();
    } else {
      setRigFeedback('Bearing Confirmed — Calibrate Another Rig', 'success');
    }
  } else {
    playErrorDissonant();
    gameState.stringTension = Math.min(100, gameState.stringTension + 12);
    setRigFeedback(`Bearing Off (${Math.round(dist)}°) — Tension +12`, 'error');
  }
}

function updateThermalCycle(dt) {
  const thermalCfg = getCurrentLevelConfig().thermal;
  gameState.thermalTimer += dt;

  if (gameState.thermalTimer >= thermalCfg.cycleDuration) {
    gameState.thermalTimer -= thermalCfg.cycleDuration;
    gameState.thermalPhase = gameState.thermalPhase === 'Expansion' ? 'Contraction' : 'Expansion';
  }

  const progress = gameState.thermalTimer / thermalCfg.cycleDuration;
  const direction = gameState.thermalPhase === 'Expansion' ? 1 : -1;

  if (gameState.thermalPhase === 'Expansion') {
    gameState.ambientTemp = thermalCfg.minTemp + (thermalCfg.maxTemp - thermalCfg.minTemp) * progress;
  } else {
    gameState.ambientTemp = thermalCfg.maxTemp - (thermalCfg.maxTemp - thermalCfg.minTemp) * progress;
  }

  const tolerance = ALIGNMENT_TOLERANCE[gameState.difficulty] ?? 3;
  let invalidated = false;

  for (const rig of astrolabeRigs) {
    let zoneMult = 1;
    if (rig.thermalZone === 'heated' && gameState.thermalPhase === 'Expansion') {
      zoneMult = 1.35;
    } else if (rig.thermalZone === 'cold' && gameState.thermalPhase === 'Contraction') {
      zoneMult = 1.35;
    }
    const drift = direction * thermalCfg.driftRate * rig.thermalSensitivity * zoneMult * dt;
    rig.currentAltitude = normalizeAngle(rig.currentAltitude + drift);
    rig.currentBearing = normalizeAngle(rig.currentBearing + drift);

    if (rig.aligned) {
      const altDist = shortestAngleDistance(rig.currentAltitude, rig.targetAltitude);
      if (altDist > tolerance) {
        rig.aligned = false;
        if (rig.triangulated) {
          rig.triangulated = false;
          rig.confirmedBearing = null;
          invalidated = true;
        }
        gameState.thermalWarning = `${rig.id} drifted out of tolerance — Recalibrate!`;
        gameState.thermalWarningTimer = 4;
      }
    }
  }

  if (invalidated) {
    evaluateTriangulation();
  }

  if (gameState.activeRig) {
    updateRigPanelUI(gameState.activeRig);
  }

  if (gameState.thermalWarningTimer > 0) {
    gameState.thermalWarningTimer = Math.max(0, gameState.thermalWarningTimer - dt);
    if (gameState.thermalWarningTimer === 0) {
      gameState.thermalWarning = '';
    }
  }

  updateHudThermal();
}

function updateStringTension(dt) {
  const tensionCfg = getCurrentLevelConfig().tension;
  if (!tensionCfg) return;

  gameState.stringTension = Math.min(100, gameState.stringTension + tensionCfg.growthRate * dt);

  if (gameState.releaseCooldownRemaining > 0) {
    gameState.releaseCooldownRemaining = Math.max(0, gameState.releaseCooldownRemaining - dt);
  }

  if (gameState.tensionFeedbackTimer > 0) {
    gameState.tensionFeedbackTimer = Math.max(0, gameState.tensionFeedbackTimer - dt);
    if (gameState.tensionFeedbackTimer === 0) {
      gameState.tensionFeedback = '';
    }
  }

  if (tensionCfg.barriersEnabled) {
    if (!gameState.barriersActive && gameState.stringTension >= tensionCfg.activateThreshold) {
      gameState.barriersActive = true;
    } else if (gameState.barriersActive && gameState.stringTension <= tensionCfg.releaseThreshold) {
      gameState.barriersActive = false;
    }
  } else {
    gameState.barriersActive = false;
  }

  let closestRel = null;
  let closestDist = Infinity;
  for (const pt of TENSION_RELEASE_POINTS) {
    const dist = Math.hypot(player.x - pt.x, player.y - pt.y);
    if (dist <= pt.radius && dist < closestDist) {
      closestRel = pt;
      closestDist = dist;
    }
  }
  gameState.nearbyReleasePoint = closestRel;
}

function triggerTensionRelease() {
  if (!gameState.nearbyReleasePoint || gameState.releaseCooldownRemaining > 0) {
    return;
  }
  const tensionCfg = getCurrentLevelConfig().tension;
  gameState.stringTension = Math.max(0, gameState.stringTension - tensionCfg.releaseAmount);
  gameState.releaseCooldownRemaining = tensionCfg.releaseCooldown;
  playTone(392, 0.25, 'sine', 0.12);
  spawnParticles(player.x, player.y, '#6ee7b7', 14);
  gameState.tensionFeedback = 'String Tension Released!';
  gameState.tensionFeedbackTimer = 2.5;
}

function setupInput() {
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    if (e.code === 'KeyM' && !e.repeat) {
      audioState.muted = !audioState.muted;
      const muteBtn = document.getElementById('btn-mute-toggle');
      if (muteBtn) muteBtn.textContent = audioState.muted ? 'Unmute Audio' : 'Mute Audio';
      applyAudioVolumes();
      savePrefs();
      return;
    }
    if (e.code === 'KeyP' && !e.repeat) {
      if (gameState.screen === 'PLAYING') {
        showScreen('PAUSED');
      } else if (gameState.screen === 'PAUSED') {
        showScreen('PLAYING');
      }
      return;
    }
    if (e.code === 'Escape' && !e.repeat) {
      if (['LEVEL_SELECT', 'HOW_TO_PLAY', 'SETTINGS'].includes(gameState.screen)) {
        showScreen('MENU');
        return;
      }
      if (gameState.screen === 'CONTROLS') {
        showScreen(gameState.previousScreen === 'PAUSED' ? 'PAUSED' : 'MENU');
        return;
      }
    }
    if (gameState.screen !== 'PLAYING') {
      return;
    }
    if (e.code === 'KeyH' && !e.repeat) {
      gameState.showCollisionDebug = !gameState.showCollisionDebug;
    }
    if (e.code === 'KeyF' && !e.repeat && !gameState.activeRig) {
      triggerTensionRelease();
    }
    if (e.code === 'KeyE' && !e.repeat) {
      if (!gameState.activeRig && gameState.nearbyRig) {
        openRigPanel(gameState.nearbyRig);
      }
    }
    if (e.code === 'Escape' && !e.repeat) {
      if (gameState.activeRig) {
        closeRigPanel();
      }
    }
    if (gameState.activeRig) {
      const rig = gameState.activeRig;
      const step = e.shiftKey ? 1 : 6;

      if (!rig.aligned) {
        if (e.code === 'KeyQ') {
          rig.currentAltitude = normalizeAngle(rig.currentAltitude - step);
          playRingClick();
          updateRigPanelUI(rig);
        } else if (e.code === 'KeyR') {
          rig.currentAltitude = normalizeAngle(rig.currentAltitude + step);
          playRingClick();
          updateRigPanelUI(rig);
        } else if (e.code === 'Space' && !e.repeat) {
          confirmAltitudeAlignment(rig);
        }
      } else if (!rig.triangulated) {
        if (e.code === 'KeyZ') {
          rig.currentBearing = normalizeAngle(rig.currentBearing - step);
          playRingClick();
          updateRigPanelUI(rig);
        } else if (e.code === 'KeyX') {
          rig.currentBearing = normalizeAngle(rig.currentBearing + step);
          playRingClick();
          updateRigPanelUI(rig);
        } else if (e.code === 'Space' && !e.repeat) {
          confirmStarBearing(rig);
        }
      }
    }
    keys[e.code] = true;
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  window.addEventListener('blur', () => {
    for (const code in keys) {
      keys[code] = false;
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && gameState.screen === 'PLAYING') {
      showScreen('PAUSED');
    }
  });

  const closeBtn = document.getElementById('btn-close-rig');
  if (closeBtn) {
    closeBtn.addEventListener('click', closeRigPanel);
  }

  const pauseBtn = document.getElementById('btn-pause');
  if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      if (gameState.screen === 'PLAYING') showScreen('PAUSED');
      else if (gameState.screen === 'PAUSED') showScreen('PLAYING');
    });
  }

  const bindClick = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', fn);
  };

  bindClick('btn-play', () => { gameState.score = 0; updateHudScore(); loadLevel(1); showScreen('PLAYING'); });
  bindClick('btn-continue', () => { loadLevel(loadProgress().unlockedLevel || 1); showScreen('PLAYING'); });
  bindClick('btn-level-select', () => showScreen('LEVEL_SELECT'));
  bindClick('btn-how-to-play', () => showScreen('HOW_TO_PLAY'));
  bindClick('btn-controls', () => showScreen('CONTROLS'));
  bindClick('btn-settings', () => showScreen('SETTINGS'));
  bindClick('btn-levels-back', () => showScreen('MENU'));
  bindClick('btn-howto-back', () => showScreen('MENU'));
  bindClick('btn-controls-back', () => showScreen(gameState.previousScreen === 'PAUSED' ? 'PAUSED' : 'MENU'));
  bindClick('btn-settings-back', () => showScreen('MENU'));
  bindClick('btn-reset-progress', () => {
    if (window.confirm('Reset all saved progress, unlocked levels, and best scores?')) {
      saveProgress(getDefaultProgress());
    }
  });
  bindClick('btn-resume', () => showScreen('PLAYING'));
  bindClick('btn-pause-restart', () => {
    if (window.confirm('Restart the current level? Current level progress will be lost.')) {
      resetLevel();
      showScreen('PLAYING');
    }
  });
  bindClick('btn-pause-controls', () => showScreen('CONTROLS'));
  bindClick('btn-pause-menu', () => showScreen('MENU'));
  bindClick('btn-gameover-restart', () => { resetLevel(); showScreen('PLAYING'); });
  bindClick('btn-gameover-menu', () => showScreen('MENU'));
  bindClick('btn-complete-menu', () => showScreen('MENU'));
  bindClick('btn-play-again', () => { gameState.score = 0; updateHudScore(); loadLevel(1); showScreen('PLAYING'); });
  bindClick('btn-victory-menu', () => showScreen('MENU'));

  const resetBtn = document.getElementById('btn-reset');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (window.confirm('Restart the current level? Current level progress will be lost.')) {
        resetLevel();
        showScreen('PLAYING');
      }
    });
  }

  const replayBtn = document.getElementById('btn-replay-level');
  if (replayBtn) {
    replayBtn.addEventListener('click', () => { resetLevel(); showScreen('PLAYING'); });
  }

  const nextBtn = document.getElementById('btn-next-level');
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (gameState.currentLevel < gameState.totalLevels) {
        loadLevel(gameState.currentLevel + 1);
        showScreen('PLAYING');
      }
    });
  }

  const masterSlider = document.getElementById('setting-master-vol');
  const sfxSlider = document.getElementById('setting-sfx-vol');
  const ambSlider = document.getElementById('setting-ambient-vol');
  const muteBtn = document.getElementById('btn-mute-toggle');
  const motionCheck = document.getElementById('setting-reduced-motion');

  if (masterSlider) {
    masterSlider.value = String(Math.round(audioState.masterVol * 100));
    masterSlider.addEventListener('input', () => {
      audioState.masterVol = Number(masterSlider.value) / 100;
      applyAudioVolumes();
      savePrefs();
    });
  }
  if (sfxSlider) {
    sfxSlider.value = String(Math.round(audioState.sfxVol * 100));
    sfxSlider.addEventListener('input', () => {
      audioState.sfxVol = Number(sfxSlider.value) / 100;
      applyAudioVolumes();
      savePrefs();
    });
  }
  if (ambSlider) {
    ambSlider.value = String(Math.round(audioState.ambientVol * 100));
    ambSlider.addEventListener('input', () => {
      audioState.ambientVol = Number(ambSlider.value) / 100;
      applyAudioVolumes();
      savePrefs();
    });
  }
  if (muteBtn) {
    muteBtn.textContent = audioState.muted ? 'Unmute Audio' : 'Mute Audio';
    muteBtn.addEventListener('click', () => {
      audioState.muted = !audioState.muted;
      muteBtn.textContent = audioState.muted ? 'Unmute Audio' : 'Mute Audio';
      applyAudioVolumes();
      savePrefs();
    });
  }
  if (motionCheck) {
    motionCheck.checked = audioState.reducedMotion;
    motionCheck.addEventListener('change', () => {
      audioState.reducedMotion = motionCheck.checked;
      savePrefs();
    });
  }
}

function loadLevel(levelNumber) {
  gameState.currentLevel = levelNumber;
  const cfg = getCurrentLevelConfig();
  if (cfg.rigs && cfg.rigs.length > 0) {
    astrolabeRigs.length = 0;
    for (const r of cfg.rigs) {
      astrolabeRigs.push({
        ...r,
        displayAltitude: r.currentAltitude,
        displayBearing: r.currentBearing,
        confirmedBearing: null,
        aligned: false,
        triangulated: false
      });
    }
  }
  const hudLevel = document.getElementById('hud-level');
  if (hudLevel) {
    hudLevel.textContent = `${cfg.name}`;
  }
  resetLevel();
}

function resetLevel() {
  const cfg = getCurrentLevelConfig();
  gameState.dawnDuration = cfg.dawnDuration ?? 120;
  gameState.dawnRemaining = gameState.dawnDuration;
  gameState.gameOver = false;
  gameState.paused = false;
  gameState.triangulationComplete = false;
  gameState.triangulatedPoint = null;
  gameState.stringTension = 0;
  gameState.barriersActive = false;
  gameState.releaseCooldownRemaining = 0;
  gameState.thermalTimer = 0;
  gameState.thermalPhase = 'Expansion';
  gameState.thermalWarning = '';
  closeRigPanel();

  const completePanel = document.getElementById('level-complete-panel');
  if (completePanel) completePanel.classList.add('hidden');

  player.x = LOGICAL_WIDTH / 2;
  player.y = LOGICAL_HEIGHT / 2 + 80;

  if (cfg.rigs && cfg.rigs.length > 0) {
    astrolabeRigs.forEach((rig, idx) => {
      const src = cfg.rigs[idx];
      if (src) {
        rig.currentAltitude = src.currentAltitude;
        rig.displayAltitude = src.currentAltitude;
        rig.currentBearing = src.currentBearing;
        rig.displayBearing = src.currentBearing;
      }
      rig.aligned = false;
      rig.triangulated = false;
      rig.confirmedBearing = null;
    });
  } else {
    for (const rig of astrolabeRigs) {
      rig.aligned = false;
      rig.triangulated = false;
      rig.confirmedBearing = null;
    }
  }

  const pauseBtn = document.getElementById('btn-pause');
  if (pauseBtn) pauseBtn.textContent = 'Pause';

  updateHudDawn();
  updateHudBearings();
  updateHudTension();
  updateHudThermal();
}

function initGame() {
  if (!canvas || !ctx) {
    console.error('Canvas 2D context could not be initialized.');
    return;
  }

  canvas.width = LOGICAL_WIDTH;
  canvas.height = LOGICAL_HEIGHT;

  loadPrefs();
  preloadBackgrounds();
  loadLevel(1);
  updateHudScore();
  setupInput();
  showScreen('MENU');

  gameState.lastTimestamp = performance.now();
  gameState.animationFrameId = requestAnimationFrame(gameLoop);
}

function gameLoop(timestamp) {
  const rawDelta = (timestamp - gameState.lastTimestamp) / 1000;
  const deltaTime = Math.min(rawDelta, 0.1);
  gameState.lastTimestamp = timestamp;

  update(deltaTime);
  render();

  gameState.animationFrameId = requestAnimationFrame(gameLoop);
}

function getPlayerBounds(x = player.x, y = player.y) {
  return {
    x: x - player.halfW,
    y: y - player.halfH,
    w: player.halfW * 2,
    h: player.halfH * 2
  };
}

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

function clampPlayerToWorkshop() {
  const minX = WALL_MARGIN + player.halfW;
  const maxX = LOGICAL_WIDTH - WALL_MARGIN - player.halfW;
  const minY = WALL_MARGIN + player.halfH;
  const maxY = LOGICAL_HEIGHT - WALL_MARGIN - player.halfH;

  player.x = Math.max(minX, Math.min(maxX, player.x));
  player.y = Math.max(minY, Math.min(maxY, player.y));
}

function getActiveColliders() {
  const tensionCfg = getCurrentLevelConfig().tension;
  if (gameState.barriersActive && tensionCfg && tensionCfg.barriers.length > 0) {
    return WORKSHOP_COLLIDERS.concat(tensionCfg.barriers);
  }
  return WORKSHOP_COLLIDERS;
}

function movePlayerWithCollisions(moveX, moveY) {
  if (moveX === 0 && moveY === 0) return;
  const maxStep = 8;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(moveX), Math.abs(moveY)) / maxStep));
  const stepX = moveX / steps;
  const stepY = moveY / steps;
  const colliders = getActiveColliders();

  for (let i = 0; i < steps; i++) {
    if (stepX !== 0) {
      player.x += stepX;
      clampPlayerToWorkshop();
      const bounds = getPlayerBounds();
      for (const col of colliders) {
        if (rectsOverlap(bounds, col)) {
          if (stepX > 0) {
            player.x = col.x - player.halfW;
          } else {
            player.x = col.x + col.w + player.halfW;
          }
          bounds.x = player.x - player.halfW;
        }
      }
    }

    if (stepY !== 0) {
      player.y += stepY;
      clampPlayerToWorkshop();
      const bounds = getPlayerBounds();
      for (const col of colliders) {
        if (rectsOverlap(bounds, col)) {
          if (stepY > 0) {
            player.y = col.y - player.halfH;
          } else {
            player.y = col.y + col.h + player.halfH;
          }
          bounds.y = player.y - player.halfH;
        }
      }
    }
  }
}

function updateNearbyRig() {
  let closest = null;
  let closestDist = Infinity;

  for (const rig of astrolabeRigs) {
    const dist = Math.hypot(player.x - rig.x, player.y - rig.y);
    if (dist <= rig.interactionRadius && dist < closestDist) {
      closest = rig;
      closestDist = dist;
    }
  }

  gameState.nearbyRig = closest;
}

function updatePlayer(dt) {
  if (gameState.activeRig) {
    player.isMoving = false;
    return;
  }

  let dx = 0;
  let dy = 0;

  if (keys['KeyW'] || keys['ArrowUp']) dy -= 1;
  if (keys['KeyS'] || keys['ArrowDown']) dy += 1;
  if (keys['KeyA'] || keys['ArrowLeft']) dx -= 1;
  if (keys['KeyD'] || keys['ArrowRight']) dx += 1;

  if (dx !== 0 || dy !== 0) {
    const length = Math.hypot(dx, dy);
    dx /= length;
    dy /= length;

    movePlayerWithCollisions(dx * player.speed * dt, dy * player.speed * dt);
    player.facingX = dx;
    player.facingY = dy;
    player.isMoving = true;
    player.walkTime += dt * 10;
    playFootstep();
  } else {
    player.isMoving = false;
    player.walkTime = 0;
  }
}

function updateRigAnimations(dt) {
  for (const rig of astrolabeRigs) {
    const altDiff = ((rig.currentAltitude - rig.displayAltitude + 540) % 360) - 180;
    rig.displayAltitude = normalizeAngle(rig.displayAltitude + altDiff * Math.min(1, dt * 14));

    const bearDiff = ((rig.currentBearing - rig.displayBearing + 540) % 360) - 180;
    rig.displayBearing = normalizeAngle(rig.displayBearing + bearDiff * Math.min(1, dt * 14));
  }
}

function updateDawnCountdown(dt) {
  if (gameState.triangulationComplete || gameState.gameOver) {
    return;
  }
  gameState.dawnRemaining = Math.max(0, gameState.dawnRemaining - dt);
  if (gameState.dawnRemaining <= 0) {
    gameState.gameOver = true;
    closeRigPanel();
    showScreen('GAME_OVER');
  }
  updateHudDawn();
}

function update(dt) {
  if (gameState.screen !== 'PLAYING' || gameState.paused || gameState.gameOver) {
    return;
  }
  gameState.elapsedTime += dt;
  if (gameState.triangulationComplete) {
    gameState.constellationPulse += dt * 3;
  }
  updateDawnCountdown(dt);
  updateThermalCycle(dt);
  updateStringTension(dt);
  updateHudTension();
  updatePlayer(dt);
  updateNearbyRig();
  updateRigAnimations(dt);

  if (!audioState.reducedMotion) {
    for (const d of dustParticles) {
      d.y += d.vy * dt;
      if (d.y < 20) {
        d.y = LOGICAL_HEIGHT - 20;
        d.x = Math.random() * LOGICAL_WIDTH;
      }
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
      }
    }
  }
}

function renderStarChart() {
  const cx = LOGICAL_WIDTH / 2;
  const cy = LOGICAL_HEIGHT / 2;
  const levelCfg = getCurrentLevelConfig();
  const target = levelCfg.targetStar;

  ctx.save();
  ctx.translate(cx, cy);

  ctx.strokeStyle = 'rgba(94, 200, 242, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 140, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(197, 155, 56, 0.4)';
  ctx.beginPath();
  ctx.arc(0, 0, 105, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = 'rgba(94, 200, 242, 0.16)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < REFERENCE_STARS.length - 1; i++) {
    ctx.moveTo(REFERENCE_STARS[i].x, REFERENCE_STARS[i].y);
    ctx.lineTo(REFERENCE_STARS[i + 1].x, REFERENCE_STARS[i + 1].y);
  }
  ctx.stroke();

  for (const star of REFERENCE_STARS) {
    const isTarget = star.name === target.name;
    ctx.fillStyle = isTarget ? '#5ec8f2' : 'rgba(239, 229, 213, 0.65)';
    ctx.beginPath();
    ctx.arc(star.x, star.y, isTarget ? 4 : 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const rig of astrolabeRigs) {
    if (rig.triangulated && rig.confirmedBearing !== null) {
      const rad = ((rig.confirmedBearing - 90) * Math.PI) / 180;
      const endX = rig.x + Math.cos(rad) * 460;
      const endY = rig.y + Math.sin(rad) * 460;

      ctx.shadowColor = '#5ec8f2';
      ctx.shadowBlur = 10;
      ctx.strokeStyle = 'rgba(94, 200, 242, 0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(rig.x, rig.y);
      ctx.lineTo(endX, endY);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
  }

  if (gameState.triangulationComplete && gameState.triangulatedPoint) {
    const pulse = 1 + Math.sin(gameState.constellationPulse) * 0.25;
    const pt = gameState.triangulatedPoint;

    ctx.shadowColor = '#6ee7b7';
    ctx.shadowBlur = 20;
    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 16 * pulse, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#6ee7b7';
    ctx.font = '700 14px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${target.constellation}: ${target.name} Triangulated!`, cx, cy - 152);
    ctx.shadowBlur = 0;
  }

  ctx.restore();
}

function renderWorkshopObstacles() {
  for (const col of WORKSHOP_COLLIDERS) {
    ctx.save();
    if (col.type === 'bench') {
      ctx.fillStyle = '#3b2618';
      ctx.fillRect(col.x, col.y, col.w, col.h);
      ctx.strokeStyle = '#c59b38';
      ctx.lineWidth = 2;
      ctx.strokeRect(col.x, col.y, col.w, col.h);
    } else if (col.type === 'shelf') {
      ctx.fillStyle = '#2a1c14';
      ctx.fillRect(col.x, col.y, col.w, col.h);
      ctx.strokeStyle = '#a85d34';
      ctx.lineWidth = 2;
      ctx.strokeRect(col.x, col.y, col.w, col.h);
    } else if (col.type === 'instrument') {
      ctx.fillStyle = '#2f1f19';
      ctx.fillRect(col.x, col.y, col.w, col.h);
      ctx.strokeStyle = '#c59b38';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(col.x, col.y, col.w, col.h);

      ctx.strokeStyle = 'rgba(239, 229, 213, 0.35)';
      ctx.beginPath();
      ctx.moveTo(col.x + 14, col.y + 10);
      ctx.lineTo(col.x + 14, col.y + col.h - 10);
      ctx.moveTo(col.x + 22, col.y + 10);
      ctx.lineTo(col.x + 22, col.y + col.h - 10);
      ctx.moveTo(col.x + 30, col.y + 10);
      ctx.lineTo(col.x + 30, col.y + col.h - 10);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function renderAstrolabeRigs() {
  const stringPulse =
    (gameState.thermalPhase === 'Expansion' ? 1 : -1) *
    Math.sin(gameState.elapsedTime * 5) *
    1.2;

  for (const rig of astrolabeRigs) {
    const isHighlighted = gameState.activeRig === rig || gameState.nearbyRig === rig;

    ctx.save();
    ctx.translate(rig.x, rig.y);

    if (rig.triangulated) {
      ctx.shadowColor = '#10b981';
      ctx.shadowBlur = 16;
      ctx.strokeStyle = '#6ee7b7';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(-58, -26, 116, 52);
      ctx.shadowBlur = 0;
    } else if (isHighlighted) {
      ctx.shadowColor = '#5ec8f2';
      ctx.shadowBlur = 16;
      ctx.strokeStyle = '#5ec8f2';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(-58, -26, 116, 52);
      ctx.shadowBlur = 0;
    }

    ctx.fillStyle = '#5a351e';
    ctx.fillRect(-54, -22, 108, 44);
    ctx.strokeStyle = '#a85d34';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-54, -22, 108, 44);

    ctx.strokeStyle = 'rgba(197, 155, 56, 0.6)';
    ctx.lineWidth = 1;
    for (let fx = -42; fx <= 42; fx += 14) {
      ctx.beginPath();
      ctx.moveTo(fx, -20);
      ctx.lineTo(fx, 20);
      ctx.stroke();
    }

    // Animated strings reacting to thermal expansion/contraction
    ctx.strokeStyle = gameState.thermalPhase === 'Expansion'
      ? 'rgba(255, 167, 89, 0.65)'
      : 'rgba(94, 200, 242, 0.65)';
    ctx.lineWidth = 1;
    for (let sy = -12; sy <= 12; sy += 8) {
      ctx.beginPath();
      ctx.moveTo(-50, sy);
      ctx.quadraticCurveTo(0, sy + stringPulse, 50, sy);
      ctx.stroke();
    }

    ctx.strokeStyle = rig.aligned ? '#6ee7b7' : '#c59b38';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#5ec8f2';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = rig.triangulated ? '#6ee7b7' : '#5ec8f2';
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  if (gameState.nearbyRig && !gameState.activeRig) {
    const rig = gameState.nearbyRig;
    ctx.save();
    ctx.font = '600 13px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    const text = 'Press E to Interact';
    const textWidth = ctx.measureText(text).width;

    ctx.fillStyle = 'rgba(13, 10, 8, 0.88)';
    ctx.strokeStyle = '#c59b38';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(rig.x - textWidth / 2 - 10, rig.y - 54, textWidth + 20, 24, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#5ec8f2';
    ctx.fillText(text, rig.x, rig.y - 38);
    ctx.restore();
  }
}

function renderDial() {
  if (!dialCtx || !gameState.activeRig) return;

  const rig = gameState.activeRig;
  const cx = dialCanvas.width / 2;
  const cy = dialCanvas.height / 2;
  const outerR = 92;

  dialCtx.clearRect(0, 0, dialCanvas.width, dialCanvas.height);

  dialCtx.save();
  dialCtx.translate(cx, cy);

  if (rig.triangulated) {
    dialCtx.shadowColor = '#10b981';
    dialCtx.shadowBlur = 18;
  }

  dialCtx.strokeStyle = rig.aligned ? '#6ee7b7' : '#c59b38';
  dialCtx.lineWidth = 2;
  dialCtx.beginPath();
  dialCtx.arc(0, 0, outerR, 0, Math.PI * 2);
  dialCtx.stroke();
  dialCtx.shadowBlur = 0;

  for (let deg = 0; deg < 360; deg += 15) {
    const rad = ((deg - 90) * Math.PI) / 180;
    const isMajor = deg % 45 === 0;
    const inner = isMajor ? outerR - 11 : outerR - 6;

    dialCtx.strokeStyle = isMajor ? '#efe5d5' : 'rgba(197, 155, 56, 0.55)';
    dialCtx.lineWidth = isMajor ? 1.5 : 1;
    dialCtx.beginPath();
    dialCtx.moveTo(Math.cos(rad) * inner, Math.sin(rad) * inner);
    dialCtx.lineTo(Math.cos(rad) * outerR, Math.sin(rad) * outerR);
    dialCtx.stroke();

    if (deg % 90 === 0) {
      dialCtx.fillStyle = '#b09f89';
      dialCtx.font = '10px "Segoe UI", sans-serif';
      dialCtx.textAlign = 'center';
      dialCtx.textBaseline = 'middle';
      dialCtx.fillText(`${deg}°`, Math.cos(rad) * (outerR - 22), Math.sin(rad) * (outerR - 22));
    }
  }

  const altTargetRad = ((rig.targetAltitude - 90) * Math.PI) / 180;
  dialCtx.strokeStyle = 'rgba(94, 200, 242, 0.55)';
  dialCtx.lineWidth = 1.5;
  dialCtx.setLineDash([4, 4]);
  dialCtx.beginPath();
  dialCtx.moveTo(0, 0);
  dialCtx.lineTo(Math.cos(altTargetRad) * (outerR - 14), Math.sin(altTargetRad) * (outerR - 14));
  dialCtx.stroke();
  dialCtx.setLineDash([]);

  const altRad = ((rig.displayAltitude - 90) * Math.PI) / 180;
  dialCtx.strokeStyle = rig.aligned ? '#6ee7b7' : '#d4af37';
  dialCtx.lineWidth = 3;
  dialCtx.beginPath();
  dialCtx.moveTo(0, 0);
  dialCtx.lineTo(Math.cos(altRad) * (outerR - 18), Math.sin(altRad) * (outerR - 18));
  dialCtx.stroke();

  const bearRad = ((rig.displayBearing - 90) * Math.PI) / 180;
  dialCtx.strokeStyle = rig.triangulated ? '#6ee7b7' : '#5ec8f2';
  dialCtx.lineWidth = 2.5;
  dialCtx.beginPath();
  dialCtx.moveTo(0, 0);
  dialCtx.lineTo(Math.cos(bearRad) * (outerR - 26), Math.sin(bearRad) * (outerR - 26));
  dialCtx.stroke();

  dialCtx.fillStyle = rig.triangulated ? '#6ee7b7' : '#d4af37';
  dialCtx.beginPath();
  dialCtx.arc(0, 0, 6, 0, Math.PI * 2);
  dialCtx.fill();

  dialCtx.restore();
}

function renderPlayer() {
  const stride = player.isMoving ? Math.sin(player.walkTime) : 0;
  const bob = player.isMoving ? Math.abs(Math.cos(player.walkTime)) * 2.5 : 0;

  ctx.save();
  ctx.translate(player.x, player.y - bob);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 16 + bob, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2b1b12';
  ctx.beginPath();
  ctx.ellipse(-6, 12 + stride * 4, 4.5, 3, 0, 0, Math.PI * 2);
  ctx.ellipse(6, 12 - stride * 4, 4.5, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#253142';
  ctx.beginPath();
  ctx.roundRect(-13, -6, 26, 18, 6);
  ctx.fill();

  ctx.fillStyle = '#7a4928';
  ctx.beginPath();
  ctx.moveTo(-10, -4);
  ctx.lineTo(10, -4);
  ctx.lineTo(12, 13);
  ctx.lineTo(-12, 13);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#c59b38';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-7, 2, 14, 6);

  ctx.fillStyle = '#d9b596';
  ctx.beginPath();
  ctx.arc(-14, 2 - stride * 3.5, 3.5, 0, Math.PI * 2);
  ctx.arc(14, 2 + stride * 3.5, 3.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e5c1a1';
  ctx.beginPath();
  ctx.arc(0, -13, 9.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#3b2820';
  ctx.beginPath();
  ctx.arc(0, -15, 9.5, Math.PI, Math.PI * 2);
  ctx.fill();

  const eyeOffsetX = player.facingX * 3.2;
  const eyeOffsetY = player.facingY * 2.2;
  if (player.facingY >= -0.6) {
    ctx.fillStyle = '#14110f';
    ctx.beginPath();
    ctx.arc(-3 + eyeOffsetX, -12 + eyeOffsetY, 1.3, 0, Math.PI * 2);
    ctx.arc(3 + eyeOffsetX, -12 + eyeOffsetY, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function renderThermalOverlay() {
  const cfg = getCurrentLevelConfig();
  ctx.save();
  if (cfg.thermalZones) {
    // Heated furnace zone (left)
    const heatGrad = ctx.createLinearGradient(0, 0, LOGICAL_WIDTH * 0.45, 0);
    heatGrad.addColorStop(0, 'rgba(217, 102, 36, 0.16)');
    heatGrad.addColorStop(1, 'rgba(217, 102, 36, 0)');
    ctx.fillStyle = heatGrad;
    ctx.fillRect(0, 0, LOGICAL_WIDTH * 0.45, LOGICAL_HEIGHT);

    // Cold frost zone (right)
    const coldGrad = ctx.createLinearGradient(LOGICAL_WIDTH * 0.55, 0, LOGICAL_WIDTH, 0);
    coldGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
    coldGrad.addColorStop(1, 'rgba(56, 189, 248, 0.16)');
    ctx.fillStyle = coldGrad;
    ctx.fillRect(LOGICAL_WIDTH * 0.55, 0, LOGICAL_WIDTH * 0.45, LOGICAL_HEIGHT);
  }

  ctx.fillStyle = gameState.thermalPhase === 'Expansion'
    ? 'rgba(217, 102, 36, 0.08)'
    : 'rgba(56, 189, 248, 0.08)';
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  if (gameState.thermalWarning) {
    ctx.font = '600 13px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(239, 68, 68, 0.92)';
    ctx.fillText(gameState.thermalWarning, LOGICAL_WIDTH / 2, 46);
  }
  ctx.restore();
}

function renderCollisionDebug() {
  if (!gameState.showCollisionDebug) {
    return;
  }

  ctx.save();
  ctx.lineWidth = 1.5;

  ctx.strokeStyle = 'rgba(255, 193, 7, 0.7)';
  ctx.strokeRect(
    WALL_MARGIN,
    WALL_MARGIN,
    LOGICAL_WIDTH - WALL_MARGIN * 2,
    LOGICAL_HEIGHT - WALL_MARGIN * 2
  );

  ctx.strokeStyle = 'rgba(255, 82, 82, 0.9)';
  ctx.fillStyle = 'rgba(255, 82, 82, 0.16)';
  for (const col of WORKSHOP_COLLIDERS) {
    ctx.fillRect(col.x, col.y, col.w, col.h);
    ctx.strokeRect(col.x, col.y, col.w, col.h);
  }

  const pb = getPlayerBounds();
  ctx.strokeStyle = 'rgba(94, 200, 242, 0.95)';
  ctx.fillStyle = 'rgba(94, 200, 242, 0.22)';
  ctx.fillRect(pb.x, pb.y, pb.w, pb.h);
  ctx.strokeRect(pb.x, pb.y, pb.w, pb.h);

  ctx.restore();
}

function renderStringBarriersAndReleasePoints() {
  const tensionCfg = getCurrentLevelConfig().tension;

  // Release points
  for (const pt of TENSION_RELEASE_POINTS) {
    const isNear = gameState.nearbyReleasePoint === pt;
    ctx.save();
    ctx.strokeStyle = isNear ? '#6ee7b7' : '#c59b38';
    ctx.fillStyle = 'rgba(28, 20, 14, 0.85)';
    ctx.lineWidth = isNear ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isNear ? '#6ee7b7' : '#d4af37';
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (gameState.nearbyReleasePoint && !gameState.activeRig) {
    const pt = gameState.nearbyReleasePoint;
    ctx.save();
    ctx.font = '600 12px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    const label = gameState.releaseCooldownRemaining > 0
      ? `Cooldown: ${gameState.releaseCooldownRemaining.toFixed(1)}s`
      : 'Press F to Release Tension';
    ctx.fillStyle = gameState.releaseCooldownRemaining > 0 ? '#fca5a5' : '#6ee7b7';
    ctx.fillText(label, pt.x, pt.y - 22);
    ctx.restore();
  }

  // Acoustic string barriers
  if (tensionCfg && tensionCfg.barriersEnabled) {
    const isWarning = !gameState.barriersActive && gameState.stringTension >= tensionCfg.activateThreshold - 15;
    for (const bar of tensionCfg.barriers) {
      ctx.save();
      if (gameState.barriersActive) {
        const vib = Math.sin(gameState.elapsedTime * 45) * 2.5;
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 12;
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 3;
        ctx.beginPath();
        if (bar.w > bar.h) {
          ctx.moveTo(bar.x, bar.y + bar.h / 2);
          ctx.quadraticCurveTo(bar.x + bar.w / 2, bar.y + bar.h / 2 + vib, bar.x + bar.w, bar.y + bar.h / 2);
        } else {
          ctx.moveTo(bar.x + bar.w / 2, bar.y);
          ctx.quadraticCurveTo(bar.x + bar.w / 2 + vib, bar.y + bar.h / 2, bar.x + bar.w / 2, bar.y + bar.h);
        }
        ctx.stroke();
      } else {
        ctx.strokeStyle = isWarning ? 'rgba(249, 115, 22, 0.7)' : 'rgba(197, 155, 56, 0.25)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 6]);
        ctx.strokeRect(bar.x, bar.y, bar.w, bar.h);
      }
      ctx.restore();
    }
  }

  // String tension meter (top-left of canvas)
  ctx.save();
  ctx.fillStyle = 'rgba(13, 10, 8, 0.8)';
  ctx.strokeStyle = '#c59b38';
  ctx.lineWidth = 1.5;
  ctx.fillRect(32, 32, 160, 22);
  ctx.strokeRect(32, 32, 160, 22);

  const pct = Math.max(0, Math.min(1, gameState.stringTension / 100));
  ctx.fillStyle = gameState.barriersActive ? '#ef4444' : pct > 0.55 ? '#f97316' : '#5ec8f2';
  ctx.fillRect(35, 35, 154 * pct, 16);

  ctx.fillStyle = '#efe5d5';
  ctx.font = '600 11px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Tension: ${Math.round(gameState.stringTension)}%`, 112, 47);

  if (gameState.tensionFeedback) {
    ctx.fillStyle = '#6ee7b7';
    ctx.fillText(gameState.tensionFeedback, 112, 68);
  }
  ctx.restore();
}

function renderParticles() {
  if (audioState.reducedMotion) return;
  ctx.save();
  for (const d of dustParticles) {
    ctx.fillStyle = `rgba(239, 229, 213, ${d.alpha})`;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function render() {
  if (!ctx) {
    return;
  }

  const bgGradient = ctx.createRadialGradient(
    LOGICAL_WIDTH * 0.5,
    LOGICAL_HEIGHT * 0.45,
    40,
    LOGICAL_WIDTH * 0.5,
    LOGICAL_HEIGHT * 0.5,
    LOGICAL_WIDTH * 0.65
  );
  bgGradient.addColorStop(0, '#1d2436');
  bgGradient.addColorStop(0.6, '#131622');
  bgGradient.addColorStop(1, '#0c0b10');

  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  const bgKey = gameState.screen === 'MENU' ? 'menu' : gameState.currentLevel;
  const bgImg = backgroundImages[bgKey];
  if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
    const scale = Math.max(
      LOGICAL_WIDTH / bgImg.naturalWidth,
      LOGICAL_HEIGHT / bgImg.naturalHeight
    );
    const drawW = bgImg.naturalWidth * scale;
    const drawH = bgImg.naturalHeight * scale;
    const drawX = (LOGICAL_WIDTH - drawW) / 2;
    const drawY = (LOGICAL_HEIGHT - drawH) / 2;

    ctx.save();
    ctx.globalAlpha = 0.72;
    ctx.drawImage(bgImg, drawX, drawY, drawW, drawH);
    ctx.restore();
  }

  ctx.strokeStyle = 'rgba(197, 155, 56, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, LOGICAL_WIDTH - 36, LOGICAL_HEIGHT - 36);

  renderThermalOverlay();
  renderStarChart();
  renderWorkshopObstacles();
  renderStringBarriersAndReleasePoints();
  renderAstrolabeRigs();
  renderPlayer();
  renderParticles();
  renderCollisionDebug();
  renderDial();

  const tutMsg = getTutorialMessage();
  if (tutMsg) {
    ctx.save();
    ctx.fillStyle = 'rgba(13, 10, 8, 0.85)';
    ctx.strokeStyle = '#c59b38';
    ctx.lineWidth = 1.5;
    ctx.fillRect(140, LOGICAL_HEIGHT - 44, LOGICAL_WIDTH - 280, 28);
    ctx.strokeRect(140, LOGICAL_HEIGHT - 44, LOGICAL_WIDTH - 280, 28);
    ctx.fillStyle = '#5ec8f2';
    ctx.font = '600 12px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(tutMsg, LOGICAL_WIDTH / 2, LOGICAL_HEIGHT - 26);
    ctx.restore();
  }

  if (gameState.gameOver) {
    ctx.save();
    ctx.fillStyle = 'rgba(10, 8, 12, 0.82)';
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f97316';
    ctx.font = '700 32px "Segoe UI", sans-serif';
    ctx.fillText('Dawn Has Arrived', LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 - 16);
    ctx.fillStyle = '#efe5d5';
    ctx.font = '16px "Segoe UI", sans-serif';
    ctx.fillText('Triangulation failed before sunrise. Click Reset Bench to try again.', LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 + 18);
    ctx.restore();
  }
}

window.addEventListener('DOMContentLoaded', initGame);
