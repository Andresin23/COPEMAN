/* ==========================================================================
   js/game.js
   Motor 3D completo de COPETRAN MAN (Three.js Top-Down, IA BFS, 4 habilidades,
   5 ciudades colombianas, Garaje de buses y guardado en localStorage)
   ========================================================================== */

(() => {
  "use strict";

  if (typeof window.THREE === "undefined") {
    const b = document.getElementById("offline-banner");
    if (b) b.hidden = false;
    return;
  }

  const { LEVELS, SKINS, Audio, Models } = window.COPETRAN_MAN;
  const CELL_SIZE = 2.0;
  const SAVE_KEY = "copetran_man_web_save_v1";

  const DIRS = [
    { dr: -1, dc: 0 }, // Norte (-Z)
    { dr: 0, dc: 1 },  // Este (+X)
    { dr: 1, dc: 0 },  // Sur (+Z)
    { dr: 0, dc: -1 }  // Oeste (-X)
  ];

  const ABILITY_META = {
    nitro:       { cost: 25, duration: 4.5, label: "🔥 Nitro activado (+55% velocidad)" },
    freeRoute:   { cost: 30, duration: 5.0, label: "🛡️ Ruta Libre: ¡atraviesa barreras de obra!" },
    routeChange: { cost: 35, duration: 5.5, label: "🌀 Cambio de Ruta: ¡enemigos desorientados!" },
    superDriver: { cost: 50, duration: 6.5, label: "⭐ Súper Conductor: ¡captura a los rivales!" }
  };

  // --------------------------------------------------------------------------
  // 1. PERSISTENCIA EN LOCALSTORAGE
  // --------------------------------------------------------------------------
  function defaultSave() {
    return {
      highestLevel: 0,
      coins: 0,
      highScore: 0,
      selectedSkin: "classic",
      unlockedSkins: ["classic"],
      stars: [0, 0, 0, 0, 0],
      soundEnabled: true
    };
  }

  let save = loadSave();

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultSave();
      const parsed = JSON.parse(raw);
      return {
        ...defaultSave(),
        ...parsed,
        unlockedSkins: Array.isArray(parsed.unlockedSkins) ? parsed.unlockedSkins : ["classic"],
        stars: Array.isArray(parsed.stars) && parsed.stars.length === 5 ? parsed.stars : [0, 0, 0, 0, 0]
      };
    } catch {
      return defaultSave();
    }
  }

  function persistSave() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* ignore */ }
  }

  function getSelectedSkin() {
    return SKINS.find((s) => s.id === save.selectedSkin) || SKINS[0];
  }

  // --------------------------------------------------------------------------
  // 2. REFERENCIAS DOM
  // --------------------------------------------------------------------------
  const dom = {
    canvas: document.getElementById("game-canvas"),
    mainMenu: document.getElementById("main-menu"),
    menuCoins: document.getElementById("menu-coins"),
    menuHighscore: document.getElementById("menu-highscore"),
    tabHome: document.getElementById("tab-home"),
    tabLevels: document.getElementById("tab-levels"),
    tabGarage: document.getElementById("tab-garage"),
    tabSettings: document.getElementById("tab-settings"),
    homeBusCanvas: document.getElementById("home-bus-canvas"),
    homeBusName: document.getElementById("home-bus-name"),
    homeBusChassis: document.getElementById("home-bus-chassis"),
    homeBusBonus: document.getElementById("home-bus-bonus"),
    levelsGrid: document.getElementById("levels-grid"),
    garageGrid: document.getElementById("garage-grid"),
    btnPlayNow: document.getElementById("btn-play-now"),
    btnOpenLevels: document.getElementById("btn-open-levels"),
    btnOpenGarage: document.getElementById("btn-open-garage"),
    btnOpenSettings: document.getElementById("btn-open-settings"),
    btnToggleSound: document.getElementById("btn-toggle-sound"),
    btnUnlockAll: document.getElementById("btn-unlock-all"),
    btnResetSave: document.getElementById("btn-reset-save"),

    hud: document.getElementById("gameplay-hud"),
    hudCity: document.getElementById("hud-city"),
    hudScore: document.getElementById("hud-score"),
    hudTickets: document.getElementById("hud-tickets"),
    hudLives: document.getElementById("hud-lives"),
    hudTimer: document.getElementById("hud-timer"),
    hudBanner: document.getElementById("hud-banner"),
    hudFuelPct: document.getElementById("hud-fuel-pct"),
    hudFuelFill: document.getElementById("hud-fuel-fill"),
    btnPause: document.getElementById("btn-pause"),
    abilityBtns: Array.from(document.querySelectorAll(".ab-btn[data-ability]")),

    overlayPause: document.getElementById("overlay-pause"),
    overlayVictory: document.getElementById("overlay-victory"),
    overlayDefeat: document.getElementById("overlay-defeat"),
    victoryStars: document.getElementById("victory-stars"),
    victoryStats: document.getElementById("victory-stats"),
    defeatStats: document.getElementById("defeat-stats"),
    btnResume: document.getElementById("btn-resume"),
    btnRestartPause: document.getElementById("btn-restart-pause"),
    btnMenuPause: document.getElementById("btn-menu-pause"),
    btnNextLevel: document.getElementById("btn-next-level"),
    btnReplayVictory: document.getElementById("btn-replay-victory"),
    btnMenuVictory: document.getElementById("btn-menu-victory"),
    btnRetryDefeat: document.getElementById("btn-retry-defeat"),
    btnMenuDefeat: document.getElementById("btn-menu-defeat"),
    toastContainer: document.getElementById("toast-container")
  };

  function showToast(msg) {
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    dom.toastContainer.appendChild(el);
    while (dom.toastContainer.children.length > 3) dom.toastContainer.firstElementChild.remove();
    window.setTimeout(() => el.remove(), 2900);
  }

  // --------------------------------------------------------------------------
  // 3. ESCENA THREE.JS 3D CARICATURESCA TOP-DOWN
  // --------------------------------------------------------------------------
  const scene = new THREE.Scene();
  const renderer = new THREE.WebGLRenderer({ canvas: dom.canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;

  const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.5, 180);

  const hemi = new THREE.HemisphereLight(0xeef8ff, 0x5c7c48, 0.85);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff8e6, 1.15);
  sun.position.set(18, 36, 16);
  sun.castShadow = true;
  sun.shadow.mapSize.width = 2048;
  sun.shadow.mapSize.height = 2048;
  sun.shadow.camera.left = -28;
  sun.shadow.camera.right = 28;
  sun.shadow.camera.top = 28;
  sun.shadow.camera.bottom = -28;
  scene.add(sun);

  const worldRoot = new THREE.Group();
  const actorsRoot = new THREE.Group();
  const fxRoot = new THREE.Group();
  scene.add(worldRoot, actorsRoot, fxRoot);

  // --------------------------------------------------------------------------
  // 3B. SHOWROOM 3D COMPARTIDO (VISTA PREVIA 3D EN GARAJE Y MENÚ INICIO)
  // --------------------------------------------------------------------------
  const PREVIEW_W = 480;
  const PREVIEW_H = 250;
  const previewRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  previewRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  previewRenderer.setSize(PREVIEW_W, PREVIEW_H, false);
  previewRenderer.outputEncoding = THREE.sRGBEncoding;

  const previewCamera = new THREE.PerspectiveCamera(35, PREVIEW_W / PREVIEW_H, 0.2, 30);
  const BASE_CAM_POS = new THREE.Vector3(2.72, 1.64, 2.92);
  previewCamera.position.copy(BASE_CAM_POS);
  previewCamera.lookAt(0, 0.66, 0);

  const previewScenes = new Map();
  let garagePreviewSlots = [];

  function getOrCreatePreviewEntry(skin) {
    if (previewScenes.has(skin.id)) return previewScenes.get(skin.id);

    const pScene = new THREE.Scene();
    const pHemi = new THREE.HemisphereLight(0xf8fafc, 0x1e293b, 1.12);
    pScene.add(pHemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.32);
    keyLight.position.set(4.5, 6.5, 5.5);
    pScene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.82);
    rimLight.position.set(-5, 3.2, -4);
    pScene.add(rimLight);

    const turntable = new THREE.Group();
    const pedestal = Models.createShowroomPedestal();
    const busRig = Models.createPlayerBus(skin);
    turntable.add(pedestal);
    turntable.add(busRig.root);
    turntable.rotation.y = -0.58;
    pScene.add(turntable);

    const entry = {
      skin,
      scene: pScene,
      turntable,
      busRig,
      angle: -0.58,
      zoom: 1.0,
      isDragging: false,
      blinkClock: Math.random() * 3
    };
    previewScenes.set(skin.id, entry);
    return entry;
  }

  function attachInteractiveTurntable(canvasEl, getEntryFn) {
    let dragging = false;
    let lastX = 0;

    canvasEl.addEventListener("pointerdown", (e) => {
      const entry = getEntryFn();
      if (!entry) return;
      dragging = true;
      entry.isDragging = true;
      lastX = e.clientX;
      canvasEl.setPointerCapture(e.pointerId);
    });

    canvasEl.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const entry = getEntryFn();
      if (!entry) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      entry.angle += dx * 0.014;
    });

    const stopDrag = () => {
      dragging = false;
      const entry = getEntryFn();
      if (entry) entry.isDragging = false;
    };
    canvasEl.addEventListener("pointerup", stopDrag);
    canvasEl.addEventListener("pointercancel", stopDrag);

    canvasEl.addEventListener("wheel", (e) => {
      const entry = getEntryFn();
      if (!entry) return;
      e.preventDefault();
      e.stopPropagation();
      entry.zoom = Math.max(0.72, Math.min(1.32, entry.zoom + (e.deltaY > 0 ? 0.07 : -0.07)));
    }, { passive: false });
  }

  function renderPreviewSlot(canvasEl, entry, dt) {
    if (!canvasEl || !entry) return;
    if (!entry.isDragging) {
      entry.angle += dt * 0.58;
    }
    entry.turntable.rotation.y = entry.angle;

    previewCamera.position.copy(BASE_CAM_POS).multiplyScalar(entry.zoom);
    previewCamera.lookAt(0, 0.66, 0);

    // Animación viva del bus 3D en el escaparate (ruedas, motor suave y parpadeo)
    entry.busRig.wheels.forEach((w) => { w.rotation.x += 3.2 * dt; });
    entry.busRig.body.position.y = Math.abs(Math.sin(animClock * 5.5)) * 0.016;

    entry.blinkClock -= dt;
    let eyeSy = 1.12;
    if (entry.blinkClock <= 0) {
      eyeSy = 0.14;
      if (entry.blinkClock <= -0.12) entry.blinkClock = 2.6 + Math.random() * 2.2;
    }
    entry.busRig.leftEye.scale.y = eyeSy;
    entry.busRig.rightEye.scale.y = eyeSy;

    previewRenderer.render(entry.scene, previewCamera);

    const ctx2d = canvasEl.getContext("2d");
    ctx2d.clearRect(0, 0, canvasEl.width, canvasEl.height);
    ctx2d.drawImage(previewRenderer.domElement, 0, 0, canvasEl.width, canvasEl.height);
  }

  // Partículas 3D ligeras
  const particles = [];
  const particleGeo = new THREE.SphereGeometry(0.14, 7, 7);

  function spawnBurst(pos, colorHex, count = 12, speed = 4.5) {
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(particleGeo, new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.95 }));
      m.position.copy(pos);
      fxRoot.add(m);
      const a = Math.random() * Math.PI * 2;
      const spd = speed * (0.4 + Math.random() * 0.7);
      particles.push({
        mesh: m,
        vx: Math.cos(a) * spd,
        vy: 1.8 + Math.random() * 2.8,
        vz: Math.sin(a) * spd,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.25
      });
    }
  }

  // --------------------------------------------------------------------------
  // 4. ESTADO DE PARTIDA Y LABERINTO LÓGICO (CON BFS)
  // --------------------------------------------------------------------------
  let mode = "menu"; // menu | playing | paused | victory | defeat
  let currentLevelIdx = 0;
  let currentLevel = LEVELS[0];
  let gridW = 0, gridH = 0;
  let rawGrid = [];
  let playerSpawn = { r: 1, c: 1 };
  let terminalCell = { r: 1, c: 1 };
  let enemySpawns = [];
  let patrolWaypoints = [];
  let collectibles = [];
  let obstacles3D = [];
  let terminal3D = null;

  let score = 0;
  let coinsRun = 0;
  let lives = 3;
  let ticketsCollected = 0;
  let totalTickets = 0;
  let terminalOpen = false;
  let elapsedSec = 0;
  let captureCombo = 0;
  let animClock = 0;

  let abilities = {
    fuel: 45,
    nitro: 0,
    freeRoute: 0,
    routeChange: 0,
    superDriver: 0
  };

  let player = null;
  let enemies = [];
  let queuedDir = null;

  function gridToWorld(r, c, y = 0) {
    const x = (c - (gridW - 1) * 0.5) * CELL_SIZE;
    const z = (r - (gridH - 1) * 0.5) * CELL_SIZE;
    return new THREE.Vector3(x, y, z);
  }

  function isInside(r, c) {
    return r >= 0 && r < gridH && c >= 0 && c < gridW;
  }

  function isWalkable(r, c, canPassObstacles = false) {
    if (!isInside(r, c)) return false;
    const ch = rawGrid[r][c];
    if (ch === "#") return false;
    if (ch === "O") return canPassObstacles;
    return true;
  }

  function clampWalkable(r, c) {
    r = Math.max(1, Math.min(gridH - 2, Math.round(r)));
    c = Math.max(1, Math.min(gridW - 2, Math.round(c)));
    if (isWalkable(r, c, false)) return { r, c };
    for (let rad = 1; rad <= 4; rad++) {
      for (let dr = -rad; dr <= rad; dr++) {
        for (let dc = -rad; dc <= rad; dc++) {
          if (isWalkable(r + dr, c + dc, false)) return { r: r + dr, c: c + dc };
        }
      }
    }
    return { ...playerSpawn };
  }

  // Navegación BFS que evita paredes y movimientos imposibles
  function getBestNextDir(start, goal, currentDir) {
    const target = clampWalkable(goal.r, goal.c);
    if (start.r === target.r && start.c === target.c) return currentDir;

    const validImmediate = DIRS.filter((d) => isWalkable(start.r + d.dr, start.c + d.dc, false));
    if (validImmediate.length === 0) return { dr: 0, dc: 0 };

    const revDr = -currentDir.dr;
    const revDc = -currentDir.dc;
    const queue = [];
    const visited = new Set([`${start.r},${start.c}`]);
    const firstStep = new Map();

    validImmediate.forEach((d) => {
      if (validImmediate.length > 1 && d.dr === revDr && d.dc === revDc) return;
      const nr = start.r + d.dr, nc = start.c + d.dc;
      const key = `${nr},${nc}`;
      visited.add(key);
      firstStep.set(key, d);
      queue.push({ r: nr, c: nc });
    });

    if (queue.length === 0) return validImmediate[0];

    let closestKey = `${queue[0].r},${queue[0].c}`;
    let closestDist = Infinity;

    while (queue.length > 0) {
      const cur = queue.shift();
      const key = `${cur.r},${cur.c}`;
      if (cur.r === target.r && cur.c === target.c) return firstStep.get(key);

      const dist = Math.hypot(cur.r - target.r, cur.c - target.c);
      if (dist < closestDist) { closestDist = dist; closestKey = key; }

      for (let i = 0; i < DIRS.length; i++) {
        const d = DIRS[i];
        const nr = cur.r + d.dr, nc = cur.c + d.dc;
        const nKey = `${nr},${nc}`;
        if (visited.has(nKey) || !isWalkable(nr, nc, false)) continue;
        visited.add(nKey);
        firstStep.set(nKey, firstStep.get(key));
        queue.push({ r: nr, c: nc });
      }
    }

    return firstStep.get(closestKey) || validImmediate[0];
  }

  // --------------------------------------------------------------------------
  // 5. CONSTRUCCIÓN 3D DE NIVELES, JUGADOR Y ENEMIGOS
  // --------------------------------------------------------------------------
  function clearGroup(g) {
    while (g.children.length > 0) g.remove(g.children[0]);
  }

  function buildLevel3D(level) {
    clearGroup(worldRoot);
    clearGroup(actorsRoot);
    collectibles = [];
    obstacles3D = [];
    enemySpawns = [];
    patrolWaypoints = [];
    totalTickets = 0;
    terminal3D = null;

    currentLevel = level;
    rawGrid = level.rows;
    gridH = rawGrid.length;
    gridW = rawGrid[0].length;

    scene.background = new THREE.Color(level.colors.sky);

    const roadMat = Models.mat(level.colors.road, 0.85, 0.05);
    const sideMat = Models.mat(level.colors.sidewalk, 0.8, 0.05);
    const wallMainMat = Models.mat(level.colors.wallMain, 0.45, 0.08);
    const wallAccentMat = Models.mat(level.colors.wallAccent, 0.45, 0.08);
    const surroundMat = Models.mat(level.colors.surround, 0.9, 0.02);
    const dashMat = Models.mat(0xffd54f, 0.5, 0.05);

    // Entorno colorido (parques verdes o mar Caribe)
    const outer = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), surroundMat);
    outer.rotation.x = -Math.PI / 2;
    outer.position.y = -0.35;
    outer.receiveShadow = true;
    worldRoot.add(outer);

    // Base de calzada
    Models.addBox(worldRoot, gridW * CELL_SIZE + 0.6, 0.3, gridH * CELL_SIZE + 0.6, roadMat, 0, -0.15, 0);

    for (let r = 0; r < gridH; r++) {
      for (let c = 0; c < gridW; c++) {
        const ch = rawGrid[r][c];
        const pos = gridToWorld(r, c, 0);

        if (ch === "#") {
          Models.addBox(worldRoot, CELL_SIZE * 0.98, 0.2, CELL_SIZE * 0.98, sideMat, pos.x, 0.1, pos.z);
          const useAccent = (r * 7 + c * 13) % 3 === 0;
          const h = 1.15 + ((r * 5 + c * 3) % 3) * 0.32;
          Models.addBox(worldRoot, CELL_SIZE * 0.85, h, CELL_SIZE * 0.85, useAccent ? wallAccentMat : wallMainMat, pos.x, 0.2 + h * 0.5, pos.z);
          Models.addBox(worldRoot, CELL_SIZE * 0.91, 0.16, CELL_SIZE * 0.91, useAccent ? wallMainMat : wallAccentMat, pos.x, 0.2 + h + 0.08, pos.z);
        } else {
          if ((r + c) % 2 === 0) {
            Models.addBox(worldRoot, 0.30, 0.03, 0.30, dashMat, pos.x, 0.015, pos.z);
          }

          if (ch === "P") playerSpawn = { r, c };
          else if (ch === "E") enemySpawns.push({ r, c });
          else if (ch === "T") {
            terminalCell = { r, c };
            terminal3D = Models.createTerminalGoal();
            terminal3D.group.position.copy(pos);
            worldRoot.add(terminal3D.group);
          } else if (ch === "O") {
            const obs = Models.createPassableObstacle();
            obs.position.copy(pos);
            worldRoot.add(obs);
            obstacles3D.push(obs);
          } else if (ch === "." || ch === "C" || ch === "F" || ch === "S") {
            const mapType = { ".": "ticket", C: "coin", F: "fuel", S: "super" }[ch];
            const mesh = Models.createCollectible(mapType);
            mesh.position.set(pos.x, 0.56, pos.z);
            worldRoot.add(mesh);
            collectibles.push({
              type: mapType,
              r,
              c,
              mesh,
              baseY: 0.56,
              phase: r * 0.7 + c * 1.1,
              collected: false
            });
            if (mapType === "ticket") totalTickets++;
            if (mapType === "super" || mapType === "fuel") patrolWaypoints.push({ r, c });
          }
        }
      }
    }

    if (enemySpawns.length === 0) enemySpawns.push({ r: Math.floor(gridH / 2), c: Math.floor(gridW / 2) });
    if (patrolWaypoints.length === 0) patrolWaypoints.push(terminalCell, playerSpawn);

    // Encuadre de cámara Top-Down ligeramente inclinada
    const maxSpan = Math.max(gridW, gridH) * CELL_SIZE;
    camera.position.set(0, maxSpan * 0.90 + 3.5, maxSpan * 0.28);
    camera.lookAt(0, 0, 0.4);
  }

  function spawnPlayer() {
    const skin = getSelectedSkin();
    const rig = Models.createPlayerBus(skin);
    const startPos = gridToWorld(playerSpawn.r, playerSpawn.c, 0);
    rig.root.position.copy(startPos);
    rig.root.rotation.y = Math.PI / 2;
    actorsRoot.add(rig.root);

    player = {
      rig,
      r: playerSpawn.r,
      c: playerSpawn.c,
      targetR: playerSpawn.r,
      targetC: playerSpawn.c,
      dir: { dr: 0, dc: 1 },
      moving: false,
      invuln: 0,
      turnTilt: 0,
      blinkTimer: 2.5,
      baseSpeed: currentLevel.playerSpeed * (1 + skin.speedBonus)
    };
  }

  function spawnEnemies() {
    enemies = [];
    currentLevel.enemies.forEach((archetype, i) => {
      const sp = enemySpawns[i % enemySpawns.length];
      const rig = Models.createEnemyVehicle(archetype);
      const pos = gridToWorld(sp.r, sp.c, 0);
      rig.root.position.copy(pos);
      actorsRoot.add(rig.root);

      enemies.push({
        archetype,
        rig,
        spawn: { ...sp },
        r: sp.r,
        c: sp.c,
        targetR: sp.r,
        targetC: sp.c,
        dir: { dr: -1, dc: 0 },
        moving: false,
        patrolIdx: i % patrolWaypoints.length,
        respawnTimer: 0
      });
    });
  }

  // --------------------------------------------------------------------------
  // 6. FLUJO DE PARTIDA (INICIO, HABILIDADES, COLISIONES, VICTORIA, DERROTA)
  // --------------------------------------------------------------------------
  function startLevel(levelIdx) {
    currentLevelIdx = Math.max(0, Math.min(LEVELS.length - 1, levelIdx));
    score = 0;
    coinsRun = 0;
    lives = 3;
    ticketsCollected = 0;
    terminalOpen = false;
    elapsedSec = 0;
    captureCombo = 0;
    queuedDir = null;
    abilities = { fuel: 45, nitro: 0, freeRoute: 0, routeChange: 0, superDriver: 0 };

    buildLevel3D(LEVELS[currentLevelIdx]);
    spawnPlayer();
    spawnEnemies();

    dom.mainMenu.hidden = true;
    dom.overlayPause.hidden = true;
    dom.overlayVictory.hidden = true;
    dom.overlayDefeat.hidden = true;
    dom.hud.hidden = false;
    dom.hudCity.textContent = `N${currentLevelIdx + 1} · ${currentLevel.city.toUpperCase()}`;

    mode = "playing";
    updateHUD();
    showToast(`🚌 ¡Rumbo a la terminal de ${currentLevel.city}!`);
  }

  function activateAbility(key) {
    if (mode !== "playing") return;
    const meta = ABILITY_META[key];
    if (!meta || abilities.fuel < meta.cost) return;

    abilities.fuel -= meta.cost;
    abilities[key] = Math.max(abilities[key], meta.duration);
    Audio.ability();
    showToast(meta.label);

    if (key === "routeChange") spawnBurst(player.rig.root.position.clone().add(new THREE.Vector3(0, 0.8, 0)), 0xa855f7, 18, 5);
    if (key === "nitro") spawnBurst(player.rig.root.position.clone().add(new THREE.Vector3(0, 0.5, 0)), 0xf97316, 14, 5);
    updateHUD();
  }

  function updatePlayer(dt) {
    if (!player) return;

    if (mode === "victory") {
      player.rig.root.rotation.y += 4.6 * dt;
      player.rig.body.position.y = Math.abs(Math.sin(animClock * 7.5)) * 0.85;
      return;
    }
    if (mode === "defeat") {
      player.rig.root.rotation.y += 7.0 * dt;
      const s = Math.max(0.28, player.rig.root.scale.x - dt * 0.55);
      player.rig.root.scale.setScalar(s);
      return;
    }

    if (player.invuln > 0) {
      player.invuln -= dt;
      player.rig.body.visible = Math.sin(animClock * 26) > -0.2 || player.invuln <= 0;
    } else {
      player.rig.body.visible = true;
    }

    const canPassObs = abilities.freeRoute > 0;

    // Giro en U instantáneo en medio de un pasillo
    if (player.moving && queuedDir && queuedDir.dr === -player.dir.dr && queuedDir.dc === -player.dir.dc) {
      const tr = player.r, tc = player.c;
      player.r = player.targetR;
      player.c = player.targetC;
      player.targetR = tr;
      player.targetC = tc;
      player.dir = { ...queuedDir };
      player.turnTilt = 0.28;
    }

    const tryStart = (d) => {
      if (!d) return false;
      if (!isWalkable(player.r + d.dr, player.c + d.dc, canPassObs)) return false;
      if (d.dr !== player.dir.dr || d.dc !== player.dir.dc) {
        player.turnTilt = (d.dc * player.dir.dr - d.dr * player.dir.dc) > 0 ? 0.26 : -0.26;
      }
      player.dir = { ...d };
      player.targetR = player.r + d.dr;
      player.targetC = player.c + d.dc;
      player.moving = true;
      return true;
    };

    if (!player.moving) {
      if (!tryStart(queuedDir)) tryStart(player.dir);
    }

    if (player.moving) {
      const spd = player.baseSpeed * (abilities.nitro > 0 ? 1.55 : 1.0);
      const targetPos = gridToWorld(player.targetR, player.targetC, 0);
      const curPos = player.rig.root.position;
      const dx = targetPos.x - curPos.x;
      const dz = targetPos.z - curPos.z;
      const dist = Math.hypot(dx, dz);
      const step = spd * dt;

      if (dist <= step + 0.001) {
        curPos.copy(targetPos);
        player.r = player.targetR;
        player.c = player.targetC;
        player.moving = false;
        if (!tryStart(queuedDir)) tryStart(player.dir);
      } else {
        curPos.x += (dx / dist) * step;
        curPos.z += (dz / dist) * step;
      }

      const targetYaw = Math.atan2(player.dir.dc, player.dir.dr);
      let diff = targetYaw - player.rig.root.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      player.rig.root.rotation.y += diff * Math.min(1, dt * 16);
    }

    // Animaciones caricaturescas del bus y sus ojos expresivos
    const bob = Math.abs(Math.sin(animClock * (player.moving ? 15 : 5))) * (player.moving ? 0.055 : 0.02);
    player.turnTilt += (0 - player.turnTilt) * Math.min(1, dt * 9);
    player.rig.body.position.y = bob;
    player.rig.body.rotation.z = player.turnTilt;

    if (player.moving) {
      const spin = 9 * dt * (abilities.nitro > 0 ? 1.6 : 1);
      player.rig.wheels.forEach((w) => { w.rotation.x += spin; });
    }

    // Parpadeo y mirada de ojos en el parabrisas
    player.blinkTimer -= dt;
    let eyeSy = 1.12;
    if (player.blinkTimer <= 0) {
      eyeSy = 0.14;
      if (player.blinkTimer <= -0.12) player.blinkTimer = 2.4 + Math.random() * 2.2;
    }
    if (abilities.superDriver > 0) eyeSy *= 1.18;
    player.rig.leftEye.scale.y = eyeSy;
    player.rig.rightEye.scale.y = eyeSy;

    const lookX = Math.max(-0.04, Math.min(0.04, -player.turnTilt * 0.14));
    player.rig.leftPupil.position.x = lookX;
    player.rig.rightPupil.position.x = lookX;

    // Auras de habilidades
    player.rig.superAura.visible = abilities.superDriver > 0;
    player.rig.freeRouteShield.visible = abilities.freeRoute > 0;
    player.rig.nitroFlame.visible = abilities.nitro > 0;
    if (abilities.nitro > 0) {
      player.rig.nitroFlame.scale.z = 1.35 + Math.sin(animClock * 30) * 0.35;
    }
  }

  function updateEnemies(dt) {
    const isVuln = abilities.superDriver > 0;
    const isDisoriented = abilities.routeChange > 0;
    const truckRef = enemies.find((e) => e.archetype === "truck") || enemies[0];

    enemies.forEach((en, idx) => {
      if (en.respawnTimer > 0) {
        en.respawnTimer -= dt;
        en.rig.root.rotation.y += 5 * dt;
        if (en.respawnTimer <= 0) en.rig.root.scale.setScalar(1);
        return;
      }

      const flash = isVuln && abilities.superDriver < 2.0 && Math.sin(animClock * 18) > 0;
      en.rig.setVisualState(isVuln, flash);
      en.rig.dizzyHalo.visible = isDisoriented;
      if (isDisoriented) en.rig.dizzyHalo.rotation.y += 4.5 * dt;

      if (!en.moving) {
        let chosen;
        if (isDisoriented) {
          chosen = pickRandomDir(en);
        } else if (isVuln) {
          chosen = pickFleeDir(en, player);
        } else if (Math.random() > currentLevel.intelligence + 0.18) {
          chosen = pickRandomDir(en);
        } else {
          const target = computeEnemyTarget(en, truckRef);
          chosen = getBestNextDir({ r: en.r, c: en.c }, target, en.dir);
        }

        if (chosen && (chosen.dr !== 0 || chosen.dc !== 0) && isWalkable(en.r + chosen.dr, en.c + chosen.dc, false)) {
          en.dir = chosen;
          en.targetR = en.r + chosen.dr;
          en.targetC = en.c + chosen.dc;
          en.moving = true;
        }
      }

      if (en.moving) {
        let spd = currentLevel.enemySpeed;
        if (en.archetype === "taxi") spd *= 1.07;
        if (en.archetype === "cargo") spd *= 0.96;
        if (isVuln) spd *= 0.66;
        if (isDisoriented) spd *= 0.78;

        const targetPos = gridToWorld(en.targetR, en.targetC, 0);
        const curPos = en.rig.root.position;
        const dx = targetPos.x - curPos.x;
        const dz = targetPos.z - curPos.z;
        const dist = Math.hypot(dx, dz);
        const step = spd * dt;

        if (dist <= step + 0.001) {
          curPos.copy(targetPos);
          en.r = en.targetR;
          en.c = en.targetC;
          en.moving = false;
        } else {
          curPos.x += (dx / dist) * step;
          curPos.z += (dz / dist) * step;
        }

        const targetYaw = Math.atan2(en.dir.dc, en.dir.dr);
        let diff = targetYaw - en.rig.root.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        en.rig.root.rotation.y += diff * Math.min(1, dt * 13);
      }

      en.rig.body.position.y = Math.abs(Math.sin(animClock * 12 + idx)) * 0.045;
      en.rig.wheels.forEach((w) => { w.rotation.x += 7.5 * dt; });
    });
  }

  function computeEnemyTarget(en, truckRef) {
    if (en.archetype === "truck") {
      // 1. Camión: persigue directamente
      return { r: player.r, c: player.c };
    }
    if (en.archetype === "taxi") {
      // 2. Taxi: anticipa 4 casillas delante
      return { r: player.r + player.dir.dr * 4, c: player.c + player.dir.dc * 4 };
    }
    if (en.archetype === "rivalBus") {
      // 3. Bus rival: patrulla zonas y persigue al acercarse
      if (Math.hypot(en.r - player.r, en.c - player.c) <= 4.8) return { r: player.r, c: player.c };
      let wp = patrolWaypoints[en.patrolIdx % patrolWaypoints.length];
      if (en.r === wp.r && en.c === wp.c) {
        en.patrolIdx = (en.patrolIdx + 1) % patrolWaypoints.length;
        wp = patrolWaypoints[en.patrolIdx];
      }
      return wp;
    }
    // 4. Vehículo de carga: flanqueo / ruta alternativa
    const aheadR = player.r + player.dir.dr * 2;
    const aheadC = player.c + player.dir.dc * 2;
    const pivR = truckRef ? truckRef.r : en.spawn.r;
    const pivC = truckRef ? truckRef.c : en.spawn.c;
    return { r: aheadR + (aheadR - pivR), c: aheadC + (aheadC - pivC) };
  }

  function pickRandomDir(en) {
    const valid = DIRS.filter((d) => isWalkable(en.r + d.dr, en.c + d.dc, false));
    const noRev = valid.filter((d) => !(d.dr === -en.dir.dr && d.dc === -en.dir.dc));
    const pool = noRev.length > 0 ? noRev : valid;
    return pool.length > 0 ? pool[Math.floor(Math.random() * pool.length)] : { dr: 0, dc: 0 };
  }

  function pickFleeDir(en, threat) {
    let best = { dr: 0, dc: 0 }, bestScore = -999;
    DIRS.forEach((d) => {
      const nr = en.r + d.dr, nc = en.c + d.dc;
      if (!isWalkable(nr, nc, false)) return;
      let sc = Math.hypot(nr - threat.r, nc - threat.c);
      if (d.dr === -en.dir.dr && d.dc === -en.dir.dc) sc -= 0.7;
      if (sc > bestScore) { bestScore = sc; best = d; }
    });
    return best;
  }

  function checkGameplayCollisions() {
    const pPos = player.rig.root.position;

    // 1. Coleccionables
    for (let i = 0; i < collectibles.length; i++) {
      const item = collectibles[i];
      if (item.collected) continue;
      const dx = item.mesh.position.x - pPos.x;
      const dz = item.mesh.position.z - pPos.z;
      if (dx * dx + dz * dz <= 1.05 * 1.05) {
        item.collected = true;
        item.mesh.visible = false;

        if (item.type === "ticket") {
          ticketsCollected++;
          score += 100;
          Audio.ticket();
          spawnBurst(item.mesh.position, 0xffd54f, 10);
          if (!terminalOpen && ticketsCollected >= totalTickets) {
            terminalOpen = true;
            if (terminal3D) terminal3D.setOpen(true);
            Audio.terminalOpen();
            showToast("🏁 ¡Todos los tiquetes recogidos! ¡Dirígete a la Terminal verde!");
          }
        } else if (item.type === "coin") {
          coinsRun += 25;
          score += 50;
          Audio.coin();
          spawnBurst(item.mesh.position, 0xfbbf24, 12);
        } else if (item.type === "fuel") {
          abilities.fuel = Math.min(100, abilities.fuel + 35);
          score += 40;
          Audio.fuel();
          spawnBurst(item.mesh.position, 0xf97316, 12);
        } else {
          score += 250;
          abilities.superDriver = Math.max(abilities.superDriver, 7.0);
          Audio.superTicket();
          spawnBurst(item.mesh.position, 0x38bdf8, 18, 5.2);
          showToast("⭐ ¡Súper Tiquete! Captura a los enemigos durante 7s");
        }
      }
    }

    // 2. Enemigos
    for (let i = 0; i < enemies.length; i++) {
      const en = enemies[i];
      if (en.respawnTimer > 0) continue;
      const dx = en.rig.root.position.x - pPos.x;
      const dz = en.rig.root.position.z - pPos.z;
      if (dx * dx + dz * dz <= 1.12 * 1.12) {
        if (abilities.superDriver > 0) {
          captureCombo++;
          const pts = 300 * captureCombo;
          score += pts;
          coinsRun += 20;
          Audio.capture();
          spawnBurst(en.rig.root.position.clone().add(new THREE.Vector3(0, 0.7, 0)), 0x38bdf8, 18, 5.5);
          en.respawnTimer = 3.5;
          en.r = en.spawn.r;
          en.c = en.spawn.c;
          en.targetR = en.spawn.r;
          en.targetC = en.spawn.c;
          en.moving = false;
          en.rig.root.position.copy(gridToWorld(en.spawn.r, en.spawn.c, 0));
          en.rig.root.scale.setScalar(0.35);
          showToast(`💥 ¡Enemigo capturado! +${pts} pts (x${captureCombo})`);
        } else if (player.invuln <= 0) {
          handlePlayerHit();
          return;
        }
      }
    }

    // 3. Meta: Terminal abierta
    if (terminalOpen && player.r === terminalCell.r && player.c === terminalCell.c) {
      handleVictory();
    }
  }

  function handlePlayerHit() {
    lives--;
    Audio.hit();
    spawnBurst(player.rig.root.position.clone().add(new THREE.Vector3(0, 0.7, 0)), 0xef4444, 20, 5);

    if (lives <= 0) {
      mode = "defeat";
      Audio.defeat();
      dom.hud.hidden = true;
      dom.defeatStats.innerHTML = `
        <div>Ciudad: <strong>${currentLevel.city}</strong></div>
        <div>Puntuación: <strong>${score.toLocaleString("en-US")} pts</strong></div>
        <div>Tiquetes recogidos: <strong>${ticketsCollected} / ${totalTickets}</strong></div>
      `;
      dom.overlayDefeat.hidden = false;
      return;
    }

    // Reaparecer en inicio con breve invulnerabilidad
    player.r = playerSpawn.r;
    player.c = playerSpawn.c;
    player.targetR = playerSpawn.r;
    player.targetC = playerSpawn.c;
    player.moving = false;
    player.invuln = 2.4;
    player.rig.root.position.copy(gridToWorld(playerSpawn.r, playerSpawn.c, 0));
    queuedDir = null;

    enemies.forEach((en) => {
      en.r = en.spawn.r;
      en.c = en.spawn.c;
      en.targetR = en.spawn.r;
      en.targetC = en.spawn.c;
      en.moving = false;
      en.rig.root.position.copy(gridToWorld(en.spawn.r, en.spawn.c, 0));
    });
    showToast(`❤️ ¡Cuidado! Te quedan ${lives} vidas.`);
  }

  function handleVictory() {
    mode = "victory";
    Audio.victory();
    spawnBurst(player.rig.root.position.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xffca28, 28, 6.5);
    spawnBurst(player.rig.root.position.clone().add(new THREE.Vector3(0, 1.0, 0)), 0x38bdf8, 24, 6.0);

    const timeBonus = Math.max(0, Math.round((currentLevel.targetTime - elapsedSec) * 10));
    const lifeBonus = lives * 300;
    score += timeBonus + lifeBonus;

    let stars = 1;
    if (lives >= 2) stars = 2;
    if (lives === 3 && elapsedSec <= currentLevel.targetTime) stars = 3;

    const totalCoins = coinsRun + 50 + stars * 30;
    save.coins += totalCoins;
    if (score > save.highScore) save.highScore = score;
    save.stars[currentLevelIdx] = Math.max(save.stars[currentLevelIdx], stars);
    if (currentLevelIdx + 1 > save.highestLevel && currentLevelIdx + 1 < LEVELS.length) {
      save.highestLevel = currentLevelIdx + 1;
    }
    persistSave();

    const mins = Math.floor(elapsedSec / 60);
    const secs = Math.floor(elapsedSec % 60);
    dom.victoryStars.textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
    dom.victoryStats.innerHTML = `
      <div>Ciudad completada: <strong>${currentLevel.city}</strong></div>
      <div>Puntuación final: <strong>${score.toLocaleString("en-US")} pts</strong></div>
      <div>Monedas ganadas: <strong>+${totalCoins} 🪙</strong></div>
      <div>Tiempo: <strong>${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}</strong></div>
    `;
    dom.btnNextLevel.hidden = currentLevelIdx + 1 >= LEVELS.length;
    dom.hud.hidden = true;
    dom.overlayVictory.hidden = false;
  }

  // --------------------------------------------------------------------------
  // 7. INTERFAZ MENÚS, GARAJE Y HUD
  // --------------------------------------------------------------------------
  function refreshMenuUI() {
    dom.menuCoins.textContent = `🪙 ${save.coins.toLocaleString("en-US")} Monedas`;
    dom.menuHighscore.textContent = `🏆 Récord: ${save.highScore.toLocaleString("en-US")}`;
    dom.btnToggleSound.textContent = save.soundEnabled ? "🔊 Sonido: Activado" : "🔇 Sonido: Silenciado";

    // Niveles
    dom.levelsGrid.innerHTML = "";
    LEVELS.forEach((lvl, i) => {
      const unlocked = i <= save.highestLevel;
      const stars = save.stars[i] || 0;
      const card = document.createElement("div");
      card.className = `city-card${unlocked ? "" : " is-locked"}`;
      card.innerHTML = `
        <div class="card-banner" style="background:${lvl.colors.wallMain}"></div>
        <div class="card-content">
          <h3>${i + 1}. ${lvl.city}</h3>
          <p class="card-sub">${lvl.subtitle}</p>
          <div class="card-meta">Enemigos: ${lvl.enemies.length}</div>
          <div class="card-stars">${unlocked ? "★".repeat(stars) + "☆".repeat(3 - stars) : "🔒"}</div>
          <button type="button" class="btn-arcade ${unlocked ? "btn-green" : "btn-slate"} btn-sm" ${unlocked ? "" : "disabled"}>
            ${unlocked ? "▶ Jugar" : "Bloqueado"}
          </button>
        </div>
      `;
      if (unlocked) {
        card.querySelector("button").addEventListener("click", () => startLevel(i));
      }
      dom.levelsGrid.appendChild(card);
    });

    // Actualizar escaparate 3D del bus equipado en Inicio
    const equippedSkin = getSelectedSkin();
    if (dom.homeBusName) dom.homeBusName.textContent = equippedSkin.name;
    if (dom.homeBusChassis) dom.homeBusChassis.textContent = `${equippedSkin.chassis} · Flota #${equippedSkin.fleetNumber}`;
    if (dom.homeBusBonus) {
      dom.homeBusBonus.textContent = equippedSkin.speedBonus > 0
        ? `+${Math.round(equippedSkin.speedBonus * 100)}% Vel.`
        : "Estándar";
    }

    // Garaje 3D con vista previa interactiva en tiempo real para cada bus Copetran
    dom.garageGrid.innerHTML = "";
    garagePreviewSlots = [];

    SKINS.forEach((skin) => {
      const unlocked = save.unlockedSkins.includes(skin.id);
      const equipped = equippedSkin.id === skin.id;
      const bonusLabel = skin.speedBonus > 0 ? `+${Math.round(skin.speedBonus * 100)}% Vel.` : "Base";

      const card = document.createElement("div");
      card.className = `skin-card${equipped ? " is-equipped" : ""}`;
      card.innerHTML = `
        <div class="card-content">
          <div class="skin-viewport-box">
            <div class="skin-badges-overlay">
              <span class="fleet-tag">${skin.badge} · #${skin.fleetNumber}</span>
              <span class="spec-pill">${bonusLabel}</span>
            </div>
            <canvas class="bus-3d-canvas" width="${PREVIEW_W}" height="${PREVIEW_H}" title="Arrastra para girar el modelo 3D"></canvas>
          </div>
          <div class="chassis-row">
            <span class="chassis-label">${skin.chassis} · Placa ${skin.plate}</span>
            <span class="drag-hint">↻ 360° / Zoom</span>
          </div>
          <h3>${skin.name}</h3>
          <p class="card-sub">${skin.subtitle}</p>
          <button type="button" class="btn-arcade ${equipped ? "btn-green" : (unlocked ? "btn-blue" : "btn-amber")} btn-sm">
            ${equipped ? "✓ Equipado" : (unlocked ? "Equipar Bus 3D" : `Comprar (${skin.cost} 🪙)`)}
          </button>
        </div>
      `;

      const canvasEl = card.querySelector("canvas");
      const entry = getOrCreatePreviewEntry(skin);
      attachInteractiveTurntable(canvasEl, () => entry);
      garagePreviewSlots.push({ canvas: canvasEl, entry });

      card.querySelector("button").addEventListener("click", () => {
        if (unlocked) {
          save.selectedSkin = skin.id;
          persistSave();
          refreshMenuUI();
          showToast(`🚌 Bus 3D equipado: ${skin.name}`);
        } else if (save.coins >= skin.cost) {
          save.coins -= skin.cost;
          save.unlockedSkins.push(skin.id);
          save.selectedSkin = skin.id;
          persistSave();
          Audio.victory();
          refreshMenuUI();
          showToast(`🎉 ¡${skin.name} comprado y equipado en 3D!`);
        } else {
          Audio.hit();
          showToast(`Necesitas ${skin.cost} monedas para comprar ${skin.name}.`);
        }
      });
      dom.garageGrid.appendChild(card);
    });
  }

  function showMenuTab(tabName) {
    dom.tabHome.hidden = tabName !== "home";
    dom.tabLevels.hidden = tabName !== "levels";
    dom.tabGarage.hidden = tabName !== "garage";
    dom.tabSettings.hidden = tabName !== "settings";
    refreshMenuUI();
  }

  function returnToMenu() {
    mode = "menu";
    dom.hud.hidden = true;
    dom.overlayPause.hidden = true;
    dom.overlayVictory.hidden = true;
    dom.overlayDefeat.hidden = true;
    dom.mainMenu.hidden = false;
    showMenuTab("home");
    buildLevel3D(LEVELS[save.highestLevel] || LEVELS[0]);
  }

  function updateHUD() {
    dom.hudScore.textContent = score.toLocaleString("en-US");
    dom.hudTickets.textContent = terminalOpen ? "¡VE A LA TERMINAL!" : `${ticketsCollected} / ${totalTickets}`;
    dom.hudTickets.style.color = terminalOpen ? "#4ADE80" : "";
    dom.hudLives.textContent = "♥".repeat(Math.max(0, lives));

    const mins = Math.floor(elapsedSec / 60);
    const secs = Math.floor(elapsedSec % 60);
    dom.hudTimer.textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

    dom.hudFuelPct.textContent = `${Math.round(abilities.fuel)}%`;
    dom.hudFuelFill.style.width = `${abilities.fuel}%`;

    dom.abilityBtns.forEach((btn) => {
      const k = btn.dataset.ability;
      btn.disabled = abilities.fuel < ABILITY_META[k].cost;
      btn.classList.toggle("is-active", abilities[k] > 0);
    });

    if (abilities.superDriver > 0) {
      dom.hudBanner.hidden = false;
      dom.hudBanner.textContent = `⭐ SÚPER CONDUCTOR (${abilities.superDriver.toFixed(1)}s) · ¡CAPTURA ENEMIGOS!`;
    } else if (terminalOpen) {
      dom.hudBanner.hidden = false;
      dom.hudBanner.textContent = "🏁 ¡TERMINAL ABIERTA! CONDUCE HACIA LA LUZ VERDE PARA GANAR";
    } else if (abilities.freeRoute > 0) {
      dom.hudBanner.hidden = false;
      dom.hudBanner.textContent = `🛡️ RUTA LIBRE (${abilities.freeRoute.toFixed(1)}s) · ATRAVIESA OBRAS`;
    } else if (abilities.routeChange > 0) {
      dom.hudBanner.hidden = false;
      dom.hudBanner.textContent = `🌀 CAMBIO DE RUTA (${abilities.routeChange.toFixed(1)}s) · ENEMIGOS DESORIENTADOS`;
    } else {
      dom.hudBanner.hidden = true;
    }
  }

  // --------------------------------------------------------------------------
  // 8. EVENTOS DE TECLADO, SWIPE Y BOTONES
  // --------------------------------------------------------------------------
  function bindEvents() {
    dom.btnPlayNow.addEventListener("click", () => startLevel(save.highestLevel));
    dom.btnOpenLevels.addEventListener("click", () => showMenuTab("levels"));
    dom.btnOpenGarage.addEventListener("click", () => showMenuTab("garage"));
    dom.btnOpenSettings.addEventListener("click", () => showMenuTab("settings"));
    document.querySelectorAll("[data-back-home]").forEach((b) => b.addEventListener("click", () => showMenuTab("home")));

    dom.btnToggleSound.addEventListener("click", () => {
      save.soundEnabled = !save.soundEnabled;
      Audio.setEnabled(save.soundEnabled);
      persistSave();
      refreshMenuUI();
    });

    dom.btnUnlockAll.addEventListener("click", () => {
      save.highestLevel = LEVELS.length - 1;
      save.coins += 3000;
      persistSave();
      refreshMenuUI();
      showToast("🔓 ¡5 ciudades desbloqueadas y +3,000 monedas para probar toda la flota 3D!");
    });

    dom.btnResetSave.addEventListener("click", () => {
      save = defaultSave();
      Audio.setEnabled(true);
      persistSave();
      refreshMenuUI();
      showToast("Progreso reiniciado.");
    });

    dom.abilityBtns.forEach((btn) => {
      btn.addEventListener("click", () => activateAbility(btn.dataset.ability));
    });

    const togglePause = () => {
      if (mode === "playing") {
        mode = "paused";
        dom.overlayPause.hidden = false;
      } else if (mode === "paused") {
        mode = "playing";
        dom.overlayPause.hidden = true;
      }
    };

    dom.btnPause.addEventListener("click", togglePause);
    dom.btnResume.addEventListener("click", togglePause);
    dom.btnRestartPause.addEventListener("click", () => startLevel(currentLevelIdx));
    dom.btnMenuPause.addEventListener("click", returnToMenu);
    dom.btnNextLevel.addEventListener("click", () => startLevel(currentLevelIdx + 1));
    dom.btnReplayVictory.addEventListener("click", () => startLevel(currentLevelIdx));
    dom.btnMenuVictory.addEventListener("click", returnToMenu);
    dom.btnRetryDefeat.addEventListener("click", () => startLevel(currentLevelIdx));
    dom.btnMenuDefeat.addEventListener("click", returnToMenu);

    window.addEventListener("keydown", (e) => {
      if (e.code === "Escape" || e.code === "KeyP") {
        if (mode === "playing" || mode === "paused") togglePause();
        return;
      }
      if (mode !== "playing") return;

      if (e.code === "ArrowUp" || e.code === "KeyW") { e.preventDefault(); queuedDir = DIRS[0]; }
      else if (e.code === "ArrowRight" || e.code === "KeyD") { e.preventDefault(); queuedDir = DIRS[1]; }
      else if (e.code === "ArrowDown" || e.code === "KeyS") { e.preventDefault(); queuedDir = DIRS[2]; }
      else if (e.code === "ArrowLeft" || e.code === "KeyA") { e.preventDefault(); queuedDir = DIRS[3]; }
      else if (e.key === "1") activateAbility("nitro");
      else if (e.key === "2") activateAbility("freeRoute");
      else if (e.key === "3") activateAbility("routeChange");
      else if (e.key === "4") activateAbility("superDriver");
    });

    // Soporte táctil Swipe opcional
    let touchStart = null;
    dom.canvas.addEventListener("touchstart", (e) => {
      if (e.touches.length > 0) touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }, { passive: true });
    dom.canvas.addEventListener("touchmove", (e) => {
      if (!touchStart || mode !== "playing" || e.touches.length === 0) return;
      const dx = e.touches[0].clientX - touchStart.x;
      const dy = e.touches[0].clientY - touchStart.y;
      if (Math.hypot(dx, dy) >= 28) {
        if (Math.abs(dx) > Math.abs(dy)) queuedDir = dx > 0 ? DIRS[1] : DIRS[3];
        else queuedDir = dy > 0 ? DIRS[2] : DIRS[0];
        touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    }, { passive: true });

    window.addEventListener("resize", () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  // --------------------------------------------------------------------------
  // 9. BUCLE PRINCIPAL (60 FPS)
  // --------------------------------------------------------------------------
  let lastNow = performance.now();

  function tick(now) {
    const dt = Math.min((now - lastNow) / 1000, 0.05);
    lastNow = now;
    animClock += dt;

    // Animar coleccionables flotantes
    for (let i = 0; i < collectibles.length; i++) {
      const it = collectibles[i];
      if (it.collected) continue;
      it.mesh.position.y = it.baseY + Math.sin(animClock * 3.2 + it.phase) * 0.11;
      it.mesh.rotation.y += (it.type === "super" ? 2.4 : 1.5) * dt;
    }

    // Animar partículas 3D
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        fxRoot.remove(p.mesh);
        particles.splice(i, 1);
      } else {
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        p.vy -= 7.5 * dt;
        const k = 1 - p.life / p.maxLife;
        p.mesh.scale.setScalar(k);
        p.mesh.material.opacity = k;
      }
    }

    if (mode === "menu") {
      if (!dom.tabHome.hidden && dom.homeBusCanvas) {
        const entry = getOrCreatePreviewEntry(getSelectedSkin());
        renderPreviewSlot(dom.homeBusCanvas, entry, dt);
      } else if (!dom.tabGarage.hidden) {
        for (let i = 0; i < garagePreviewSlots.length; i++) {
          renderPreviewSlot(garagePreviewSlots[i].canvas, garagePreviewSlots[i].entry, dt);
        }
      }
    } else if (mode === "playing") {
      elapsedSec += dt;
      if (abilities.nitro > 0) abilities.nitro = Math.max(0, abilities.nitro - dt);
      if (abilities.freeRoute > 0) abilities.freeRoute = Math.max(0, abilities.freeRoute - dt);
      if (abilities.routeChange > 0) abilities.routeChange = Math.max(0, abilities.routeChange - dt);
      if (abilities.superDriver > 0) abilities.superDriver = Math.max(0, abilities.superDriver - dt);
      else captureCombo = 0;

      // Encoger barreras visualmente cuando Ruta Libre está activa
      const obsSy = abilities.freeRoute > 0 ? 0.22 : 1.0;
      obstacles3D.forEach((o) => { o.scale.y += (obsSy - o.scale.y) * Math.min(1, dt * 10); });

      updatePlayer(dt);
      updateEnemies(dt);
      checkGameplayCollisions();
      updateHUD();
    } else if (mode === "victory" || mode === "defeat") {
      updatePlayer(dt);
    }

    renderer.render(scene, camera);
    window.requestAnimationFrame(tick);
  }

  // Inicialización
  if (dom.homeBusCanvas) {
    attachInteractiveTurntable(dom.homeBusCanvas, () => getOrCreatePreviewEntry(getSelectedSkin()));
  }
  Audio.setEnabled(save.soundEnabled);
  bindEvents();
  returnToMenu();
  window.requestAnimationFrame(tick);
})();
