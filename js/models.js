/* ==========================================================================
   js/models.js
   Modelos 3D fieles a las carrocerías y cortes de pintura reales de Copetran:
   - Clásico Tradicional (Viaggio 4x2 tricolor con Galgo clásico)
   - Minipreferencial (Mercedes Sprinter Van blanca con ondas azules)
   - Preferencial de Lujo (Marcopolo Paradiso 1200 G7 blanco/ondas azules/rojo)
   - Copetran+ Preferencial Más (Marcopolo Paradiso 1200 G8 6x2 LED en C)
   - Súper Lujo Nocturno (Busscar Busstar DD 6x2 plata/azul noche/carmesí)
   - Copetran+ Doble Piso Más (Marcopolo Paradiso 1800 DD 8x2 4 ejes)
   ========================================================================== */

window.COPETRAN_MAN = window.COPETRAN_MAN || {};

window.COPETRAN_MAN.Models = (() => {
  "use strict";

  const textureCache = new Map();

  function mat(colorHex, roughness = 0.38, metalness = 0.12, emissiveHex = null, emissiveInt = 0) {
    const opts = { color: colorHex, roughness, metalness };
    if (emissiveHex !== null) {
      opts.emissive = new THREE.Color(emissiveHex);
      opts.emissiveIntensity = emissiveInt;
    }
    return new THREE.MeshStandardMaterial(opts);
  }

  function addBox(parent, w, h, d, material, x, y, z, rx = 0, ry = 0, rz = 0) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function addCyl(parent, rt, rb, h, segs, material, x, y, z, rx = 0, ry = 0, rz = 0) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), material);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function addSphere(parent, r, material, x, y, z, sx = 1, sy = 1, sz = 1) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), material);
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    m.castShadow = true;
    parent.add(m);
    return m;
  }

  // --------------------------------------------------------------------------
  // SILUETA VECTORIAL DEL GALGO DE COPETRAN EN PLENO GALOPE
  // --------------------------------------------------------------------------
  function drawRunningGreyhound(ctx, cx, cy, scale, color) {
    // Dibuja el galgo corriendo hacia la IZQUIERDA (frente del bus en coordenadas locales)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.fillStyle = color;

    ctx.beginPath();
    // Hocico afilado apuntando hacia adelante (-X)
    ctx.moveTo(-64, -10);
    ctx.lineTo(-50, -16);
    // Orejas aerodinámicas hacia atrás
    ctx.lineTo(-42, -23);
    ctx.lineTo(-44, -15);
    // Cuello estilizado y lomo arqueado
    ctx.quadraticCurveTo(-28, -12, -10, -15);
    ctx.quadraticCurveTo(14, -19, 34, -10);
    // Cola fina extendida
    ctx.quadraticCurveTo(54, -14, 66, -20);
    ctx.quadraticCurveTo(56, -8, 38, -4);
    // Patas traseras impulsándose hacia atrás
    ctx.lineTo(58, 12);
    ctx.lineTo(65, 20);
    ctx.lineTo(57, 20);
    ctx.lineTo(42, 7);
    ctx.lineTo(28, -1);
    // Cintura recogida típica del galgo y pecho profundo
    ctx.quadraticCurveTo(10, -6, -8, 3);
    ctx.quadraticCurveTo(-22, 8, -32, 3);
    // Patas delanteras extendidas al frente
    ctx.lineTo(-54, 16);
    ctx.lineTo(-64, 19);
    ctx.lineTo(-60, 13);
    ctx.lineTo(-40, -1);
    ctx.quadraticCurveTo(-48, -5, -64, -10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawPanoramicWindows(ctx, xStart, yTop, totalW, hWin, count, slantFront = false) {
    const gap = 8;
    const winW = (totalW - gap * (count - 1)) / count;

    // Marco negro corrido estilo Marcopolo / Busscar
    ctx.save();
    ctx.fillStyle = "#0B1120";
    ctx.beginPath();
    if (slantFront) {
      ctx.moveTo(xStart - 16, yTop + hWin + 12);
      ctx.lineTo(xStart + 10, yTop - 10);
      ctx.lineTo(xStart + totalW + 12, yTop - 10);
      ctx.lineTo(xStart + totalW + 12, yTop + hWin + 12);
    } else {
      ctx.moveTo(xStart - 10, yTop - 10);
      ctx.lineTo(xStart + totalW + 10, yTop - 10);
      ctx.lineTo(xStart + totalW + 10, yTop + hWin + 10);
      ctx.lineTo(xStart - 10, yTop + hWin + 10);
    }
    ctx.closePath();
    ctx.fill();

    for (let i = 0; i < count; i++) {
      const wx = xStart + i * (winW + gap);
      const grad = ctx.createLinearGradient(wx, yTop, wx, yTop + hWin);
      grad.addColorStop(0, "#1E3A5F");
      grad.addColorStop(0.35, "#0F2440");
      grad.addColorStop(1, "#060B14");
      ctx.fillStyle = grad;
      ctx.fillRect(wx, yTop, winW, hWin);

      // Cortina interior sutil azul/gris en el borde y brillo oblicuo del vidrio
      ctx.fillStyle = "rgba(148, 197, 255, 0.14)";
      ctx.fillRect(wx + winW - 14, yTop + 2, 11, hWin - 4);

      ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
      ctx.beginPath();
      ctx.moveTo(wx + 10, yTop);
      ctx.lineTo(wx + 34, yTop);
      ctx.lineTo(wx + 12, yTop + hWin);
      ctx.lineTo(wx, yTop + hWin);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // TEXTURA LATERAL HD (1024x512) CON LOS CORTES DE PINTURA REALES DE COPETRAN
  // --------------------------------------------------------------------------
  function getSideLiveryTexture(skin, frontOnLeft, isDoubleDecker) {
    const key = `copetran_hd_${skin.id}_${frontOnLeft ? "L" : "R"}`;
    if (textureCache.has(key)) return textureCache.get(key);

    const W = 1024;
    const H = 512;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    // 1. Color base del cascarón (blanco perlado o plata titanio VIP)
    ctx.fillStyle = skin.bodyBase || "#FFFFFF";
    ctx.fillRect(0, 0, W, H);

    // Dibujar geometría de franjas orientada de FRENTE (x=0) hacia ATRÁS (x=1024)
    ctx.save();
    if (!frontOnLeft) {
      ctx.translate(W, 0);
      ctx.scale(-1, 1);
    }

    const style = skin.liveryStyle || "modern_waves";

    if (style === "retro_tricolor") {
      // Corte histórico tradicional Copetran: faldón plateado + franjas rectas/diagonales azul rey, rojo y dorado
      const silverGrad = ctx.createLinearGradient(0, 355, 0, H);
      silverGrad.addColorStop(0, "#E2E8F0");
      silverGrad.addColorStop(0.5, "#CBD5E1");
      silverGrad.addColorStop(1, "#94A3B8");
      ctx.fillStyle = silverGrad;
      ctx.fillRect(0, 358, W, H - 358);

      // Franja Roja Clásica
      ctx.fillStyle = skin.secondary; // #D32F2F
      ctx.beginPath();
      ctx.moveTo(0, 274);
      ctx.lineTo(690, 274);
      ctx.lineTo(830, 195);
      ctx.lineTo(W, 195);
      ctx.lineTo(W, 244);
      ctx.lineTo(845, 244);
      ctx.lineTo(705, 316);
      ctx.lineTo(0, 316);
      ctx.closePath();
      ctx.fill();

      // Filete Dorado central
      ctx.fillStyle = skin.trim; // #FFCA28
      ctx.fillRect(0, 316, 712, 11);

      // Franja Azul Rey Clásica
      ctx.fillStyle = skin.primary; // #0B3D91
      ctx.beginPath();
      ctx.moveTo(0, 327);
      ctx.lineTo(715, 327);
      ctx.lineTo(860, 246);
      ctx.lineTo(W, 246);
      ctx.lineTo(W, 304);
      ctx.lineTo(875, 304);
      ctx.lineTo(735, 368);
      ctx.lineTo(0, 368);
      ctx.closePath();
      ctx.fill();

      drawRunningGreyhound(ctx, 835, 355, 1.35, "#0B3D91");
    } else if (style === "night_vip") {
      // Corte ejecutivo oscuro/plateado Súper Lujo Nocturno (Busstar DD)
      const darkGrad = ctx.createLinearGradient(0, 180, W, H);
      darkGrad.addColorStop(0, "#0F172A");
      darkGrad.addColorStop(0.6, "#1E293B");
      darkGrad.addColorStop(1, "#091020");
      ctx.fillStyle = darkGrad;
      ctx.fillRect(0, 235, W, H - 235);

      // Onda azul eléctrico
      ctx.fillStyle = skin.secondary;
      ctx.beginPath();
      ctx.moveTo(0, 355);
      ctx.bezierCurveTo(280, 345, 520, 210, W, 175);
      ctx.lineTo(W, 245);
      ctx.bezierCurveTo(540, 275, 300, 405, 0, 410);
      ctx.closePath();
      ctx.fill();

      // Cinta roja carmesí brillante
      ctx.fillStyle = skin.trim;
      ctx.beginPath();
      ctx.moveTo(0, 338);
      ctx.bezierCurveTo(280, 328, 515, 194, W, 155);
      ctx.lineTo(W, 177);
      ctx.bezierCurveTo(520, 214, 285, 348, 0, 356);
      ctx.closePath();
      ctx.fill();

      drawRunningGreyhound(ctx, 825, 345, 1.45, "#E2E8F0");
    } else if (style === "dd_flagship") {
      // Corte oficial moderno Doble Piso Más (Paradiso 1800 DD): blanco perlado, copete azul rey, grandes ondas azules/cian y filete rojo
      ctx.fillStyle = skin.primary; // Copete superior azul institucional
      ctx.fillRect(0, 0, W, 42);
      ctx.fillRect(0, 438, W, 74);  // Zócalo inferior azul rey

      // Gran onda envolvente Azul Rey de 2 pisos
      ctx.fillStyle = skin.primary;
      ctx.beginPath();
      ctx.moveTo(0, 395);
      ctx.bezierCurveTo(310, 395, 560, 260, 790, 118);
      ctx.lineTo(W, 118);
      ctx.lineTo(W, 285);
      ctx.bezierCurveTo(730, 330, 480, 445, 0, 445);
      ctx.closePath();
      ctx.fill();

      // Segunda onda dinámica Azul Cian
      ctx.fillStyle = skin.accent;
      ctx.beginPath();
      ctx.moveTo(140, 438);
      ctx.bezierCurveTo(450, 415, 680, 290, W, 225);
      ctx.lineTo(W, 288);
      ctx.bezierCurveTo(700, 345, 470, 448, 220, 452);
      ctx.closePath();
      ctx.fill();

      // Línea fina Roja corporativa de contraste
      ctx.fillStyle = skin.trim;
      ctx.beginPath();
      ctx.moveTo(0, 382);
      ctx.bezierCurveTo(305, 382, 552, 246, 782, 104);
      ctx.lineTo(W, 104);
      ctx.lineTo(W, 120);
      ctx.bezierCurveTo(790, 120, 560, 260, 0, 396);
      ctx.closePath();
      ctx.fill();

      drawRunningGreyhound(ctx, 845, 355, 1.55, "#FFFFFF");
    } else {
      // "modern_waves" y "g8_plus": Blanco limpio corporativo actual con ondas fluidas Azul Rey + Azul Cian + acento Rojo
      const isG8 = style === "g8_plus";

      // Onda principal Azul Rey profundo
      ctx.fillStyle = skin.primary;
      ctx.beginPath();
      ctx.moveTo(0, 382);
      ctx.bezierCurveTo(290, 380, 540, 255, 795, isG8 ? 115 : 145);
      ctx.lineTo(W, isG8 ? 115 : 145);
      ctx.lineTo(W, 330);
      ctx.bezierCurveTo(720, 365, 450, 455, 0, 462);
      ctx.closePath();
      ctx.fill();

      // Onda luminosa Azul Medio / Cian
      ctx.fillStyle = skin.accent;
      ctx.beginPath();
      ctx.moveTo(80, 448);
      ctx.bezierCurveTo(410, 430, 650, 305, W, 245);
      ctx.lineTo(W, 305);
      ctx.bezierCurveTo(670, 358, 430, 465, 160, 475);
      ctx.closePath();
      ctx.fill();

      // Acento Rojo fino aerodinámico
      ctx.fillStyle = skin.trim;
      ctx.beginPath();
      ctx.moveTo(0, 368);
      ctx.bezierCurveTo(285, 366, 535, 242, 788, isG8 ? 100 : 132);
      ctx.lineTo(W, isG8 ? 100 : 132);
      ctx.lineTo(W, isG8 ? 116 : 146);
      ctx.bezierCurveTo(795, isG8 ? 116 : 146, 540, 256, 0, 383);
      ctx.closePath();
      ctx.fill();

      // Zócalo inferior limpio
      ctx.fillStyle = skin.primary;
      ctx.fillRect(0, 456, W, 56);

      drawRunningGreyhound(ctx, 845, 372, 1.42, "#FFFFFF");
    }

    // Ventanales panorámicos según carrocería (1 piso, G8 con pilar inclinado, o Doble Piso)
    if (isDoubleDecker) {
      drawPanoramicWindows(ctx, 48, 36, 920, 102, 7, false);  // Segundo piso panorámico
      drawPanoramicWindows(ctx, 64, 174, 720, 88, 5, false);  // Primer piso VIP + cabina
    } else if (style === "g8_plus") {
      drawPanoramicWindows(ctx, 64, 52, 896, 154, 6, true);   // Pilar frontal inclinado Marcopolo G8
    } else {
      drawPanoramicWindows(ctx, 56, 54, 904, 150, 6, false);
    }

    // Líneas de maleteros / bodegas inferiores y rejillas del motor trasero
    ctx.strokeStyle = "rgba(15, 23, 42, 0.28)";
    ctx.lineWidth = 4;
    for (let bx = 175; bx <= 740; bx += 145) {
      ctx.strokeRect(bx, 390, 132, 98);
    }
    ctx.fillStyle = "rgba(15, 23, 42, 0.48)";
    for (let gy = 396; gy <= 472; gy += 14) {
      ctx.fillRect(905, gy, 76, 6);
    }

    ctx.restore();

    // Logotipo institucional COPETRAN / COPETRAN+ (siempre legible de izquierda a derecha)
    ctx.save();
    const isDarkBody = style === "night_vip";
    const isPlus = style === "g8_plus" || style === "dd_flagship";
    const logoY = isDoubleDecker ? 326 : 302;
    const logoX = frontOnLeft ? 105 : 225;

    ctx.font = "italic 900 66px 'Segoe UI', Arial, sans-serif";
    ctx.fillStyle = isDarkBody ? "rgba(0,0,0,0.65)" : "rgba(255,255,255,0.92)";
    ctx.fillText("COPETRAN", logoX + 3, logoY + 3);

    ctx.fillStyle = isDarkBody ? "#FFFFFF" : skin.primary;
    ctx.fillText("COPETRAN", logoX, logoY);

    if (isPlus) {
      ctx.fillStyle = "#E11D48";
      ctx.font = "900 68px 'Segoe UI', Arial, sans-serif";
      ctx.fillText("+", logoX + 362, logoY - 4);
    }

    // Subtítulo del servicio + íconos WiFi/GPS + número de flota
    ctx.font = "800 26px 'Segoe UI', Arial, sans-serif";
    ctx.fillStyle = isDarkBody ? "#38BDF8" : "#DC2626";
    ctx.fillText(skin.badge || "PREFERENCIAL", logoX + 4, logoY + 36);

    ctx.font = "900 30px 'Segoe UI', Arial, sans-serif";
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(`#${skin.fleetNumber || "6420"}`, frontOnLeft ? 82 : 815, 492);

    ctx.font = "700 20px 'Segoe UI', Arial, sans-serif";
    ctx.fillStyle = "rgba(255,255,255,0.88)";
    ctx.fillText("WiFi · GPS · A/C", frontOnLeft ? 235 : 595, 490);
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    textureCache.set(key, tex);
    return tex;
  }

  function getRouteSignTexture(routeText) {
    const key = `sign_hd_${routeText}`;
    if (textureCache.has(key)) return textureCache.get(key);

    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#060A12";
    ctx.fillRect(0, 0, 256, 64);
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 252, 60);

    ctx.fillStyle = "#38BDF8";
    ctx.font = "900 15px monospace, Arial";
    ctx.textAlign = "left";
    ctx.fillText("COPETRAN", 12, 21);

    ctx.fillStyle = "#FFCA28";
    ctx.font = "900 22px monospace, 'Segoe UI', Arial";
    ctx.fillText(routeText || "BUCARAMANGA", 12, 48);

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    textureCache.set(key, tex);
    return tex;
  }

  // Placa blanca colombiana de servicio público (ej. WLM-642 · COLOMBIA)
  function getColombianPlateTexture(plateCode) {
    const key = `plate_${plateCode}`;
    if (textureCache.has(key)) return textureCache.get(key);

    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(0, 0, 128, 64);
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 5;
    ctx.strokeRect(3, 3, 122, 58);

    ctx.fillStyle = "#0F172A";
    ctx.font = "900 26px monospace, Arial";
    ctx.textAlign = "center";
    ctx.fillText(plateCode || "SUC-241", 64, 34);

    ctx.font = "800 12px Arial";
    ctx.fillText("COLOMBIA", 64, 52);

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    textureCache.set(key, tex);
    return tex;
  }

  // Rueda 3D con neumático, rin cromado estilo Volvo/Scania, rayos y cubo azul/rojo
  function createDetailedWheel(tireMat, chromeMat, hubMat, radius = 0.185, width = 0.13) {
    const wheelGroup = new THREE.Group();
    addCyl(wheelGroup, radius, radius, width, 18, tireMat, 0, 0, 0, 0, 0, Math.PI / 2);
    addCyl(wheelGroup, radius * 0.66, radius * 0.66, width + 0.012, 16, chromeMat, 0, 0, 0, 0, 0, Math.PI / 2);
    addBox(wheelGroup, width + 0.018, radius * 1.06, radius * 0.20, chromeMat, 0, 0, 0);
    addBox(wheelGroup, width + 0.018, radius * 0.20, radius * 1.06, chromeMat, 0, 0, 0);
    addCyl(wheelGroup, radius * 0.26, radius * 0.26, width + 0.024, 12, hubMat, 0, 0, 0, 0, 0, Math.PI / 2);
    return wheelGroup;
  }

  // Espejos retrovisores aerodinámicos colgantes color carrocería (típicos Marcopolo G7/G8)
  function addCoachMirrors(body, housingMat, armMat, width, yTop, zFront) {
    [-1, 1].forEach((side) => {
      const arm = addCyl(body, 0.018, 0.018, 0.28, 8, armMat, side * (width * 0.47), yTop, zFront + 0.08, Math.PI / 3, 0, side * -0.36);
      arm.castShadow = false;
      addBox(body, 0.08, 0.22, 0.11, housingMat, side * (width * 0.56), yTop - 0.08, zFront + 0.18, 0.12, 0, 0);
    });
  }

  // --------------------------------------------------------------------------
  // CONSTRUCTOR DE LOS 6 MODELOS 3D AUTÉNTICOS DE COPETRAN
  // --------------------------------------------------------------------------
  function createPlayerBus(skin) {
    const type = skin.modelType || "paradiso_g7";
    const isDD = type === "paradiso_1800dd" || type === "busstar_dd";
    const isSprinter = type === "sprinter_van";
    const isG8 = type === "paradiso_g8";
    const isRetro = type === "classic_retro";
    const is3Axle = isG8 || type === "busstar_dd";
    const is4Axle = type === "paradiso_1800dd";

    const root = new THREE.Group();
    const body = new THREE.Group();
    root.add(body);

    const baseBodyMat = mat(skin.bodyBase || "#FFFFFF", 0.30, 0.08);
    const primaryMat = mat(skin.primary, 0.32, 0.16);
    const secondaryMat = mat(skin.secondary, 0.34, 0.14);
    const trimMat = mat(skin.trim || "#D32F2F", 0.30, 0.18);
    const chromeMat = mat(0xe2e8f0, 0.16, 0.88);
    const glassMat = mat(0x0b192c, 0.10, 0.62);
    const blackMaskMat = mat(0x0b1120, 0.28, 0.25);
    const tireMat = mat(0x16191e, 0.88, 0.05);
    const eyeWhiteMat = mat(0xffffff, 0.22, 0.02);
    const pupilMat = mat(0x060911, 0.15, 0.1);
    const headlightMat = mat(0xffffff, 0.15, 0.1, 0xfff7cc, 1.15);
    const ledCyanMat = mat(0xe0f2fe, 0.15, 0.1, 0x38bdf8, 1.25);
    const tailRedMat = mat(0xef4444, 0.2, 0.1, 0xff1744, 1.15);
    const amberMat = mat(0xfbbf24, 0.2, 0.1, 0xf59e0b, 0.95);

    const texRight = getSideLiveryTexture(skin, true, isDD);
    const texLeft = getSideLiveryTexture(skin, false, isDD);
    const sideMatRight = new THREE.MeshStandardMaterial({ map: texRight, roughness: 0.30, metalness: 0.08 });
    const sideMatLeft = new THREE.MeshStandardMaterial({ map: texLeft, roughness: 0.30, metalness: 0.08 });

    const roofMat = type === "paradiso_1800dd" ? primaryMat : baseBodyMat;
    const hullMaterials = [sideMatRight, sideMatLeft, roofMat, blackMaskMat, baseBodyMat, baseBodyMat];

    const busW = isSprinter ? 0.86 : 0.96;
    const busL = isSprinter ? 1.38 : ((is3Axle || is4Axle) ? 1.68 : 1.54);
    const busH = isDD ? 1.28 : (isSprinter ? 0.84 : 0.96);
    const hullCenterY = 0.24 + busH * 0.5;
    const halfL = busL * 0.5;
    const roofY = 0.24 + busH;

    // 1. Casco central con corte de pintura Copetran HD en ambos costados
    const hull = new THREE.Mesh(new THREE.BoxGeometry(busW, busH, busL), hullMaterials);
    hull.position.set(0, hullCenterY, -0.02);
    hull.castShadow = true;
    hull.receiveShadow = true;
    body.add(hull);

    // 2. Techo aerodinámico curvado y unidades de climatización Thermo King / Spheros
    addBox(body, busW * 0.90, 0.07, busL * 0.95, roofMat, 0, roofY + 0.035, -0.02);

    if (isDD) {
      addBox(body, 0.56, 0.09, 0.44, baseBodyMat, 0, roofY + 0.09, -0.10);
      addBox(body, 0.46, 0.03, 0.34, blackMaskMat, 0, roofY + 0.14, -0.10);
      // Alerón trasero superior Marcopolo DD / Busstar DD
      addBox(body, busW * 0.96, 0.10, 0.16, primaryMat, 0, roofY + 0.07, -halfL + 0.04);
    } else if (isSprinter) {
      addBox(body, 0.46, 0.09, 0.36, baseBodyMat, 0, roofY + 0.09, -0.16);
    } else {
      // Climatizador central de techo característico de Paradiso 1200
      addBox(body, 0.58, 0.11, 0.58, baseBodyMat, 0, roofY + 0.10, -0.08);
      addBox(body, 0.48, 0.03, 0.46, blackMaskMat, 0, roofY + 0.16, -0.08);
      if (isG8) {
        addBox(body, busW * 0.94, 0.08, 0.14, primaryMat, 0, roofY + 0.06, -halfL + 0.04);
      }
    }

    // 3. Esculpido Frontal específico por carrocería + Letrero LED + Placa Blanca Colombiana
    const frontZ = halfL - 0.02;
    const signTex = getRouteSignTexture(skin.routeSign);
    const signMat = new THREE.MeshStandardMaterial({
      map: signTex,
      roughness: 0.2,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: signTex,
      emissiveIntensity: 0.95
    });

    const plateTex = getColombianPlateTexture(skin.plate);
    const plateMat = new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.35 });

    let eyeY = 0.85;
    let eyeZ = frontZ + 0.07;
    let bumperZ = frontZ + 0.08;

    if (isSprinter) {
      // Mercedes Sprinter Van: capó inclinado prominente y parrilla negra con emblema cromado
      addBox(body, busW * 0.95, 0.34, 0.24, baseBodyMat, 0, 0.42, frontZ + 0.10);
      addBox(body, busW * 0.96, 0.16, 0.26, primaryMat, 0, 0.28, frontZ + 0.11);
      addBox(body, 0.50, 0.16, 0.05, blackMaskMat, 0, 0.45, frontZ + 0.22);
      addSphere(body, 0.045, chromeMat, 0, 0.45, frontZ + 0.245, 1, 1, 0.4);
      addBox(body, 0.16, 0.08, 0.05, headlightMat, -0.31, 0.46, frontZ + 0.22);
      addBox(body, 0.16, 0.08, 0.05, headlightMat, 0.31, 0.46, frontZ + 0.22);
      // Parabrisas inclinado + rutero superior
      addBox(body, busW * 0.86, 0.42, 0.07, glassMat, 0, 0.78, frontZ + 0.01, -0.22, 0, 0);
      addBox(body, 0.56, 0.13, 0.06, signMat, 0, 1.03, frontZ - 0.02);
      bumperZ = frontZ + 0.24;
      eyeY = 0.78;
      eyeZ = frontZ + 0.06;
    } else if (isDD) {
      // Paradiso 1800 DD / Busstar DD: frente imponente de 2 niveles con copete curvo y gran cristal panorámico arriba
      const noseColorMat = type === "busstar_dd" ? blackMaskMat : baseBodyMat;
      const browColorMat = type === "paradiso_1800dd" ? primaryMat : trimMat;

      // Frente inferior esculpido
      addBox(body, busW * 0.98, 0.42, 0.08, noseColorMat, 0, 0.45, frontZ + 0.02);
      addBox(body, busW, 0.17, 0.11, primaryMat, 0, 0.28, frontZ + 0.04);
      // Parabrisas conductor 1er piso
      addBox(body, busW * 0.90, 0.34, 0.07, glassMat, 0, 0.76, frontZ + 0.02);
      // Banda divisoria entre pisos con letrero electrónico LED
      addBox(body, busW * 0.96, 0.15, 0.09, blackMaskMat, 0, 0.98, frontZ + 0.03);
      addBox(body, 0.68, 0.13, 0.10, signMat, 0, 0.98, frontZ + 0.035);
      // Inmenso parabrisas panorámico envolvente del 2do piso
      addBox(body, busW * 0.92, 0.44, 0.08, glassMat, 0, 1.27, frontZ + 0.015, -0.09, 0, 0);
      if (type === "busstar_dd") {
        // Barra central divisoria estilo Busscar
        addBox(body, 0.05, 0.42, 0.09, chromeMat, 0, 1.27, frontZ + 0.02, -0.09, 0, 0);
      }
      // Copete aerodinámico superior redondeado
      addBox(body, busW * 0.90, 0.10, 0.18, browColorMat, 0, roofY + 0.03, frontZ - 0.04, 0.18, 0, 0);

      // Faros delanteros LED dobles
      addBox(body, 0.20, 0.08, 0.06, headlightMat, -0.32, 0.43, frontZ + 0.065, 0, 0, -0.15);
      addBox(body, 0.20, 0.08, 0.06, headlightMat, 0.32, 0.43, frontZ + 0.065, 0, 0, 0.15);
      addBox(body, 0.18, 0.035, 0.065, ledCyanMat, -0.32, 0.48, frontZ + 0.068, 0, 0, -0.15);
      addBox(body, 0.18, 0.035, 0.065, ledCyanMat, 0.32, 0.48, frontZ + 0.068, 0, 0, 0.15);
      addBox(body, 0.38, 0.08, 0.06, blackMaskMat, 0, 0.43, frontZ + 0.065);

      bumperZ = frontZ + 0.095;
      eyeY = 0.74;
      eyeZ = frontZ + 0.065;
    } else if (isRetro) {
      // Clásico Tradicional: parachoques cromado, persiana negra, doble faro redondo por lado y parabrisas dividido
      addBox(body, busW * 0.98, 0.40, 0.07, baseBodyMat, 0, 0.46, frontZ + 0.015);
      addBox(body, busW + 0.03, 0.15, 0.11, chromeMat, 0, 0.27, frontZ + 0.045);
      addBox(body, 0.44, 0.13, 0.05, blackMaskMat, 0, 0.43, frontZ + 0.05);
      // Faros redondos dobles clásicos
      [-0.36, -0.25, 0.25, 0.36].forEach((fx) => {
        addSphere(body, 0.052, headlightMat, fx, 0.43, frontZ + 0.055, 1, 1, 0.5);
      });
      // Parabrisas clásico con parante central y visera azul rey
      addBox(body, busW * 0.88, 0.44, 0.06, glassMat, 0, 0.86, frontZ + 0.01);
      addBox(body, 0.04, 0.44, 0.07, chromeMat, 0, 0.86, frontZ + 0.015);
      addBox(body, busW * 0.94, 0.15, 0.08, primaryMat, 0, 1.13, frontZ + 0.02);
      addBox(body, 0.62, 0.12, 0.09, signMat, 0, 1.13, frontZ + 0.025);
      bumperZ = frontZ + 0.10;
      eyeY = 0.85;
      eyeZ = frontZ + 0.055;
    } else {
      // Marcopolo Paradiso 1200 G7 y Nuevo Paradiso 1200 G8
      addBox(body, busW * 0.98, 0.42, 0.08, isG8 ? blackMaskMat : baseBodyMat, 0, 0.45, frontZ + 0.02);
      addBox(body, busW, 0.16, 0.10, primaryMat, 0, 0.28, frontZ + 0.035);

      // Parabrisas curvo envolvente integrado a la máscara negra
      addBox(body, busW * 0.91, 0.48, 0.07, glassMat, 0, 0.88, frontZ + 0.015, -0.06, 0, 0);
      addBox(body, 0.66, 0.13, 0.08, signMat, 0, 1.13, frontZ + 0.02);
      addBox(body, busW * 0.90, 0.08, 0.16, baseBodyMat, 0, roofY + 0.03, frontZ - 0.03, 0.16, 0, 0);

      if (isG8) {
        // Firma lumínica LED en "C" exclusiva del Marcopolo G8
        addBox(body, 0.20, 0.09, 0.06, headlightMat, -0.32, 0.44, frontZ + 0.065);
        addBox(body, 0.20, 0.09, 0.06, headlightMat, 0.32, 0.44, frontZ + 0.065);
        addBox(body, 0.22, 0.03, 0.07, ledCyanMat, -0.32, 0.50, frontZ + 0.07);
        addBox(body, 0.04, 0.12, 0.07, ledCyanMat, -0.41, 0.45, frontZ + 0.07);
        addBox(body, 0.22, 0.03, 0.07, ledCyanMat, 0.32, 0.50, frontZ + 0.07);
        addBox(body, 0.04, 0.12, 0.07, ledCyanMat, 0.41, 0.45, frontZ + 0.07);
      } else {
        // Faros rasgados Marcopolo G7
        addBox(body, 0.40, 0.09, 0.06, chromeMat, 0, 0.43, frontZ + 0.06);
        addBox(body, 0.19, 0.08, 0.06, headlightMat, -0.32, 0.44, frontZ + 0.065, 0, 0, -0.18);
        addBox(body, 0.19, 0.08, 0.06, headlightMat, 0.32, 0.44, frontZ + 0.065, 0, 0, 0.18);
      }
      bumperZ = frontZ + 0.088;
      eyeY = 0.84;
      eyeZ = frontZ + 0.06;
    }

    // Placa blanca colombiana delantera
    addBox(body, 0.22, 0.10, 0.02, plateMat, 0, 0.27, bumperZ + 0.005);

    // Espejos retrovisores tipo antena color carrocería (o cromados en el clásico)
    const mirrorColorMat = isRetro ? chromeMat : (type === "paradiso_1800dd" ? primaryMat : baseBodyMat);
    addCoachMirrors(body, mirrorColorMat, blackMaskMat, busW, isDD ? 1.14 : 1.02, frontZ);

    // 4. Zaga / Parte trasera auténtica (stops LED verticales G7/G8, placa blanca, parachoques y vigía superior)
    const rearZ = -halfL - 0.02;
    addBox(body, busW, 0.18, 0.08, primaryMat, 0, 0.29, rearZ);
    addBox(body, 0.22, 0.10, 0.03, plateMat, 0, 0.29, rearZ - 0.035);
    addBox(body, busW * 0.76, 0.26, 0.05, blackMaskMat, 0, 0.56, rearZ);
    // Vigía / vidrio trasero superior oscuro
    addBox(body, busW * 0.82, 0.26, 0.05, glassMat, 0, roofY - 0.22, rearZ);
    // Stops verticales rojos + direccionales ámbar + tercer stop superior
    addBox(body, 0.10, 0.30, 0.06, tailRedMat, -busW * 0.41, 0.62, rearZ);
    addBox(body, 0.10, 0.30, 0.06, tailRedMat, busW * 0.41, 0.62, rearZ);
    addBox(body, 0.10, 0.10, 0.06, amberMat, -busW * 0.41, 0.83, rearZ);
    addBox(body, 0.10, 0.10, 0.06, amberMat, busW * 0.41, 0.83, rearZ);
    addBox(body, 0.44, 0.05, 0.06, tailRedMat, 0, roofY - 0.04, rearZ);

    // 5. Ojos expresivos animados de Copetran Man en el parabrisas
    const leftEye = addSphere(body, 0.12, eyeWhiteMat, -0.19, eyeY, eyeZ, 1, 1.12, 0.42);
    const rightEye = addSphere(body, 0.12, eyeWhiteMat, 0.19, eyeY, eyeZ, 1, 1.12, 0.42);
    const leftPupil = addSphere(leftEye, 0.058, pupilMat, 0, 0.01, 0.10, 1, 1, 0.6);
    const rightPupil = addSphere(rightEye, 0.058, pupilMat, 0, 0.01, 0.10, 1, 1, 0.6);

    // 6. Ejes, guardabarros 3D y rines cromados según configuración real (4x2, 6x2 u 8x2)
    const wheelRadius = isSprinter ? 0.17 : 0.185;
    const wheelX = busW * 0.50;
    let axleZPositions;
    if (is4Axle) {
      axleZPositions = [0.55, 0.22, -0.34, -0.65]; // 8x2 Volvo Doble Piso (8 ruedas)
    } else if (is3Axle) {
      axleZPositions = [0.52, -0.34, -0.65];       // 6x2 Scania/Volvo (6 ruedas)
    } else if (isSprinter) {
      axleZPositions = [0.42, -0.42];
    } else {
      axleZPositions = [0.47, -0.49];              // 4x2 estándar (4 ruedas)
    }

    const wheels = [];
    axleZPositions.forEach((wz) => {
      // Guardabarros 3D oscuro sobre cada rueda
      [-1, 1].forEach((side) => {
        addBox(body, 0.05, 0.08, wheelRadius * 2.15, blackMaskMat, side * (busW * 0.49), wheelRadius * 1.95, wz);
      });

      [-wheelX, wheelX].forEach((wx) => {
        const w = createDetailedWheel(tireMat, chromeMat, primaryMat, wheelRadius, 0.13);
        w.position.set(wx, wheelRadius, wz);
        root.add(w);
        wheels.push(w);
      });
    });

    // 7. Efectos visuales de habilidades
    const superAura = new THREE.Mesh(
      new THREE.SphereGeometry(1.04, 16, 14),
      new THREE.MeshBasicMaterial({ color: 0xffd54f, transparent: true, opacity: 0.30 })
    );
    superAura.position.set(0, 0.82, 0);
    superAura.scale.set(0.95, isDD ? 1.06 : 0.85, 1.18);
    superAura.visible = false;
    root.add(superAura);

    const freeRouteShield = new THREE.Mesh(
      new THREE.SphereGeometry(1.0, 16, 14),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.28 })
    );
    freeRouteShield.position.set(0, 0.82, 0);
    freeRouteShield.scale.set(0.92, isDD ? 1.03 : 0.82, 1.14);
    freeRouteShield.visible = false;
    root.add(freeRouteShield);

    const nitroFlame = addSphere(body, 0.25, mat(0xff8f00, 0.2, 0, 0xffb300, 1.35), 0, 0.36, rearZ - 0.18, 0.9, 0.75, 1.5);
    nitroFlame.visible = false;

    return { root, body, leftEye, rightEye, leftPupil, rightPupil, wheels, superAura, freeRouteShield, nitroFlame };
  }

  // Plataforma circular tipo Showroom para el Garaje 3D y Menú Principal
  function createShowroomPedestal() {
    const g = new THREE.Group();
    const baseMat = mat(0x0d1f3c, 0.32, 0.55);
    const topMat = mat(0x17325c, 0.25, 0.45);
    const blueGlowMat = mat(0x38bdf8, 0.2, 0.3, 0x0284c7, 0.75);
    const goldRingMat = mat(0xffca28, 0.25, 0.4, 0xf59e0b, 0.55);

    addCyl(g, 1.36, 1.46, 0.14, 36, baseMat, 0, -0.08, 0);
    addCyl(g, 1.26, 1.29, 0.04, 36, goldRingMat, 0, -0.005, 0);
    addCyl(g, 1.18, 1.18, 0.05, 36, topMat, 0, 0.005, 0);
    addCyl(g, 1.00, 1.00, 0.055, 32, blueGlowMat, 0, 0.008, 0);
    addCyl(g, 0.94, 0.94, 0.06, 32, topMat, 0, 0.01, 0);
    return g;
  }

  // --------------------------------------------------------------------------
  // 4 ENEMIGOS 3D CARICATURESCOS: CAMIÓN, TAXI, BUS RIVAL Y VEHÍCULO DE CARGA
  // --------------------------------------------------------------------------
  const vulnerableMat = mat(0x2563eb, 0.3, 0.1, 0x38bdf8, 0.65);
  const vulnerableFlashMat = mat(0xffffff, 0.25, 0.1, 0xe0f2fe, 0.85);

  function createEnemyVehicle(archetype) {
    const root = new THREE.Group();
    const body = new THREE.Group();
    root.add(body);

    const darkMat = mat(0x22262e, 0.85, 0.1);
    const glassMat = mat(0x1b293b, 0.18, 0.45);
    const eyeMat = mat(0xfffbeb, 0.2, 0, 0xff9800, 0.6);

    const palette = {
      truck:    { a: 0xdc2626, b: 0xf1f5f9 },
      taxi:     { a: 0xfacc15, b: 0x1e293b },
      rivalBus: { a: 0x7e22ce, b: 0xf59e0b },
      cargo:    { a: 0x0f766e, b: 0xea580c }
    }[archetype] || { a: 0xdc2626, b: 0xffffff };

    const matA = mat(palette.a, 0.38, 0.12);
    const matB = mat(palette.b, 0.38, 0.10);
    let paintMeshes = [];

    if (archetype === "truck") {
      const m1 = addBox(body, 0.88, 0.72, 0.64, matA, 0, 0.56, 0.36);
      const m2 = addBox(body, 0.96, 0.96, 0.86, matB, 0, 0.72, -0.34);
      addBox(body, 0.76, 0.28, 0.06, glassMat, 0, 0.72, 0.69);
      paintMeshes = [m1, m2];
    } else if (archetype === "taxi") {
      const m1 = addBox(body, 0.88, 0.38, 1.32, matA, 0, 0.38, 0);
      const m2 = addBox(body, 0.78, 0.34, 0.76, matA, 0, 0.68, -0.04);
      addBox(body, 0.34, 0.12, 0.18, matB, 0, 0.90, -0.02);
      addBox(body, 0.70, 0.24, 0.06, glassMat, 0, 0.68, 0.36);
      paintMeshes = [m1, m2];
    } else if (archetype === "rivalBus") {
      const m1 = addBox(body, 0.92, 0.72, 1.46, matA, 0, 0.55, 0);
      const m2 = addBox(body, 0.86, 0.24, 1.38, matB, 0, 0.98, 0);
      addBox(body, 0.78, 0.30, 0.06, glassMat, 0, 0.74, 0.74);
      paintMeshes = [m1, m2];
    } else {
      const m1 = addBox(body, 0.98, 0.86, 1.38, matA, 0, 0.62, -0.08);
      const m2 = addBox(body, 0.92, 0.46, 0.36, matB, 0, 0.42, 0.56);
      addBox(body, 0.80, 0.26, 0.06, glassMat, 0, 0.74, 0.63);
      paintMeshes = [m1, m2];
    }

    addSphere(body, 0.09, eyeMat, -0.20, 0.72, 0.75, 1, 0.85, 0.5);
    addSphere(body, 0.09, eyeMat, -0.20 * -1, 0.72, 0.75, 1, 0.85, 0.5);

    const wheels = [
      [-0.46, 0.19, 0.42], [0.46, 0.19, 0.42],
      [-0.46, 0.19, -0.42], [0.46, 0.19, -0.42]
    ].map(([wx, wy, wz]) => {
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      addCyl(wg, 0.18, 0.18, 0.14, 10, darkMat, 0, 0, 0, 0, 0, Math.PI / 2);
      root.add(wg);
      return wg;
    });

    const dizzyHalo = new THREE.Group();
    dizzyHalo.position.set(0, 1.48, 0);
    const starMat = mat(0xfacc15, 0.2, 0, 0xfde047, 1.1);
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      addSphere(dizzyHalo, 0.09, starMat, Math.cos(a) * 0.44, 0, Math.sin(a) * 0.44);
    }
    dizzyHalo.visible = false;
    root.add(dizzyHalo);

    return {
      root,
      body,
      wheels,
      dizzyHalo,
      paintMeshes,
      normalMats: [matA, matB],
      setVisualState(isVulnerable, flash) {
        paintMeshes.forEach((mesh, idx) => {
          mesh.material = isVulnerable ? (flash ? vulnerableFlashMat : vulnerableMat) : this.normalMats[idx];
        });
      }
    };
  }

  // Coleccionables 3D
  function createCollectible(type) {
    const g = new THREE.Group();
    if (type === "ticket") {
      addBox(g, 0.50, 0.10, 0.30, mat(0xffd54f, 0.3, 0.1, 0xf59e0b, 0.4), 0, 0, 0, 0.35, 0, 0);
    } else if (type === "coin") {
      addCyl(g, 0.24, 0.24, 0.08, 14, mat(0xfbbf24, 0.2, 0.5, 0xf59e0b, 0.45), 0, 0, 0, Math.PI / 2, 0, 0);
    } else if (type === "fuel") {
      addBox(g, 0.44, 0.54, 0.28, mat(0xef4444, 0.35, 0.1, 0xf97316, 0.4), 0, 0, 0);
      addCyl(g, 0.07, 0.07, 0.12, 8, mat(0xfacc15, 0.3, 0.1), 0.11, 0.32, 0);
    } else {
      addSphere(g, 0.32, mat(0x38bdf8, 0.2, 0.2, 0x22d3ee, 1.0), 0, 0, 0);
      addBox(g, 0.84, 0.12, 0.42, mat(0xffd54f, 0.25, 0.2, 0xfacc15, 0.85), 0, 0, 0);
    }
    return g;
  }

  function createPassableObstacle() {
    const g = new THREE.Group();
    const orange = mat(0xf97316, 0.4, 0.05);
    const white = mat(0xf8fafc, 0.4, 0.05);
    addBox(g, 1.55, 0.26, 0.28, orange, 0, 0.55, 0);
    addBox(g, 0.55, 0.28, 0.31, white, 0, 0.55, 0);
    addCyl(g, 0.07, 0.18, 0.52, 8, orange, -0.58, 0.26, 0);
    addCyl(g, 0.07, 0.18, 0.52, 8, orange, 0.58, 0.26, 0);
    return g;
  }

  function createTerminalGoal() {
    const g = new THREE.Group();
    const white = mat(0xf8fafc, 0.4, 0.05);
    const blueCopetran = mat(0x0d47a1, 0.35, 0.15);
    const redCopetran = mat(0xd32f2f, 0.35, 0.12);
    const yellow = mat(0xffca28, 0.35, 0.12);
    const lockedRoof = mat(0x64748b, 0.45, 0.1);
    const openRoof = mat(0x22c55e, 0.25, 0.1, 0x4ade80, 1.0);

    addCyl(g, 0.11, 0.11, 1.9, 10, white, -0.80, 0.95, 0);
    addCyl(g, 0.11, 0.11, 1.9, 10, white, 0.80, 0.95, 0);
    const roof = addBox(g, 2.04, 0.34, 1.38, lockedRoof, 0, 1.95, 0);
    addBox(g, 2.10, 0.11, 1.44, yellow, 0, 1.74, 0);
    addBox(g, 1.56, 0.20, 0.16, blueCopetran, 0, 2.19, 0.56);
    addBox(g, 1.58, 0.05, 0.17, redCopetran, 0, 2.08, 0.56);

    const beacon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.78, 0.78, 3.2, 18),
      new THREE.MeshBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0.34 })
    );
    beacon.position.set(0, 1.6, 0);
    beacon.visible = false;
    g.add(beacon);

    return {
      group: g,
      setOpen(isOpen) {
        roof.material = isOpen ? openRoof : lockedRoof;
        beacon.visible = isOpen;
      }
    };
  }

  return {
    mat,
    addBox,
    createPlayerBus,
    createShowroomPedestal,
    createEnemyVehicle,
    createCollectible,
    createPassableObstacle,
    createTerminalGoal
  };
})();
