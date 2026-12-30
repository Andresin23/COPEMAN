/* ==========================================================================
   js/levels.js
   Flota oficial inspirada en las líneas y carrocerías reales de Copetran
   en Colombia + 5 niveles colombianos.
   ========================================================================== */

window.COPETRAN_MAN = window.COPETRAN_MAN || {};

window.COPETRAN_MAN.SKINS = [
  {
    id: "classic",
    modelType: "classic_retro",
    liveryStyle: "retro_tricolor",
    name: "Copetran Clásico Tradicional",
    chassis: "Viaggio Clásico · 4x2 (2 Ejes)",
    badge: "EXPRESO TRADICIONAL",
    fleetNumber: "2410",
    plate: "SUC-241",
    routeSign: "BUCARAMANGA",
    subtitle: "El histórico corte tricolor blanco, rojo y azul rey con el galgo clásico en los costados.",
    cost: 0,
    speedBonus: 0,
    bodyBase: "#F8FAFC",
    primary: "#0B3D91",     // Azul rey clásico Copetran
    secondary: "#D32F2F",   // Rojo clásico Copetran
    accent: "#1E88E5",      // Azul medio
    trim: "#FFCA28"         // Filete dorado
  },
  {
    id: "sprinter",
    modelType: "sprinter_van",
    liveryStyle: "modern_waves",
    name: "Copetran Minipreferencial",
    chassis: "Sprinter 515 · Van Ejecutiva",
    badge: "MINIPREFERENCIAL",
    fleetNumber: "1185",
    plate: "XVP-118",
    routeSign: "SAN GIL - BGA",
    subtitle: "Van blanca corporativa con ondas en azul rey y cian para rutas ágiles (+6% vel.).",
    cost: 150,
    speedBonus: 0.06,
    bodyBase: "#FFFFFF",
    primary: "#0D47A1",
    secondary: "#0288D1",
    accent: "#29B6F6",
    trim: "#D32F2F"
  },
  {
    id: "preferencial_g7",
    modelType: "paradiso_g7",
    liveryStyle: "modern_waves",
    name: "Copetran Preferencial de Lujo",
    chassis: "Marcopolo Paradiso 1200 G7 · 4x2",
    badge: "PREFERENCIAL LUJO",
    fleetNumber: "6420",
    plate: "WLM-642",
    routeSign: "BOGOTA D.C.",
    subtitle: "Carrocería blanca perlada con el corte oficial de ondas azules, línea roja y galgo (+9% vel.).",
    cost: 320,
    speedBonus: 0.09,
    bodyBase: "#F9FBFF",
    primary: "#0A367E",
    secondary: "#1976D2",
    accent: "#38BDF8",
    trim: "#DC2626"
  },
  {
    id: "preferencial_g8",
    modelType: "paradiso_g8",
    liveryStyle: "g8_plus",
    name: "Copetran+ Preferencial Más G8",
    chassis: "Marcopolo Paradiso 1200 G8 · 6x2",
    badge: "PREFERENCIAL MÁS",
    fleetNumber: "10450",
    plate: "KPR-450",
    routeSign: "MEDELLIN G8",
    subtitle: "Octava generación G8 de 3 ejes con firma LED en C, pilar inclinado y corte Copetran+ (+12% vel.).",
    cost: 520,
    speedBonus: 0.12,
    bodyBase: "#FFFFFF",
    primary: "#092C68",
    secondary: "#0284C7",
    accent: "#00B4D8",
    trim: "#E11D48"
  },
  {
    id: "busstar_vip",
    modelType: "busstar_dd",
    liveryStyle: "night_vip",
    name: "Copetran Súper Lujo Nocturno",
    chassis: "Busscar Busstar DD · 6x2 VIP",
    badge: "SÚPER LUJO VIP",
    fleetNumber: "8920",
    plate: "TTU-892",
    routeSign: "CALI - COSTA",
    subtitle: "Edición ejecutiva plata-azul noche con cintas carmesí y doble piso panorámico (+15% vel.).",
    cost: 750,
    speedBonus: 0.15,
    bodyBase: "#E2E8F0",
    primary: "#0F172A",
    secondary: "#1D4ED8",
    accent: "#38BDF8",
    trim: "#E11D48"
  },
  {
    id: "doble_piso_mas",
    modelType: "paradiso_1800dd",
    liveryStyle: "dd_flagship",
    name: "Copetran+ Doble Piso Más",
    chassis: "Paradiso 1800 DD Volvo · 8x2 (4 Ejes)",
    badge: "DOBLE PISO MÁS",
    fleetNumber: "10880",
    plate: "LJT-880",
    routeSign: "CARTAGENA VIP",
    subtitle: "El gigante insignia de 2 pisos y 8 ruedas en blanco perlado, copete azul rey y galgo mayor (+18% vel.).",
    cost: 950,
    speedBonus: 0.18,
    bodyBase: "#FFFFFF",
    primary: "#0A3278",
    secondary: "#1565C0",
    accent: "#00B0FF",
    trim: "#D32F2F"
  }
];

/*
  Leyenda de mapas:
  # = Edificio / pared   . = Tiquete          C = Moneda
  F = Combustible        S = Súper Tiquete    O = Barrera de obra (atravesable con Ruta Libre)
  P = Inicio jugador     T = Terminal meta    E = Garaje de enemigos
*/
window.COPETRAN_MAN.LEVELS = [
  {
    index: 0,
    city: "Bucaramanga",
    subtitle: "La Ciudad Bonita",
    desc: "Laberinto urbano amigable rodeado de parques. Ideal para dominar los controles.",
    playerSpeed: 5.5,
    enemySpeed: 3.4,
    intelligence: 0.55,
    targetTime: 70,
    enemies: ["truck", "rivalBus"],
    colors: {
      sky: "#80C8F8",
      road: "#3C444F",
      sidewalk: "#DFE4EA",
      wallMain: "#F28B50",
      wallAccent: "#38B062",
      surround: "#67B359"
    },
    rows: [
      "#############",
      "#S..C.T.C..S#",
      "#.##.###.##.#",
      "#...F...F...#",
      "#.##.#O#.##.#",
      "#..C.EEE.C..#",
      "#.##.# #.##.#",
      "#...F...F...#",
      "#.##.###.##.#",
      "#C....P....C#",
      "#############"
    ]
  },
  {
    index: 1,
    city: "San Gil",
    subtitle: "Capital Turística",
    desc: "Más curvas junto al río Fonce, más coleccionables y 3 vehículos rivales.",
    playerSpeed: 5.65,
    enemySpeed: 3.85,
    intelligence: 0.68,
    targetTime: 90,
    enemies: ["truck", "taxi", "rivalBus"],
    colors: {
      sky: "#73D2F0",
      road: "#3E4852",
      sidewalk: "#E6DCC7",
      wallMain: "#E3C18E",
      wallAccent: "#1DB0AA",
      surround: "#52A86B"
    },
    rows: [
      "###############",
      "#S..C..T..C..S#",
      "#.##.#####.##.#",
      "#.#...F.F...#.#",
      "#.#.##.#O#.##.#",
      "#...#..E..#...#",
      "###.#.EEE.#.###",
      "#...#.....#...#",
      "#.##.#O#.#.##.#",
      "#F..C.....C..F#",
      "#.##.#####.##.#",
      "#S.....P.....S#",
      "###############"
    ]
  },
  {
    index: 2,
    city: "Bogotá",
    subtitle: "Metrópolis Andina",
    desc: "Laberinto grande de ladrillo andino con los 4 enemigos activos.",
    playerSpeed: 5.8,
    enemySpeed: 4.2,
    intelligence: 0.78,
    targetTime: 110,
    enemies: ["truck", "taxi", "rivalBus", "cargo"],
    colors: {
      sky: "#95BCE6",
      road: "#353C46",
      sidewalk: "#D4D7DC",
      wallMain: "#C2513D",
      wallAccent: "#F5BC28",
      surround: "#619461"
    },
    rows: [
      "#################",
      "#S..C...T...C..S#",
      "#.##.###.###.##.#",
      "#..F....O....F..#",
      "#.##.#.###.#.##.#",
      "#C...#..E..#...C#",
      "####.#.EEE.#.####",
      "#C...#.....#...C#",
      "#.##.#.#O#.#.##.#",
      "#..F....C....F..#",
      "#.##.###.###.##.#",
      "#S......P......S#",
      "#################"
    ]
  },
  {
    index: 3,
    city: "Medellín",
    subtitle: "Valle de la Eterna Primavera",
    desc: "Caminos complejos, barreras tácticas y rutas alternas para dominar el laberinto.",
    playerSpeed: 6.0,
    enemySpeed: 4.55,
    intelligence: 0.88,
    targetTime: 125,
    enemies: ["truck", "taxi", "rivalBus", "cargo"],
    colors: {
      sky: "#7ECAF5",
      road: "#3B424D",
      sidewalk: "#E8EDF2",
      wallMain: "#EDF2F7",
      wallAccent: "#2EB36B",
      surround: "#57AD5C"
    },
    rows: [
      "#################",
      "#S.C....T....C.S#",
      "#.#.###.#.###.#.#",
      "#.#..F..O..F..#.#",
      "#.##.##.#.##.##.#",
      "#..C....#....C..#",
      "###.##.EEE.##.###",
      "#F..O..E E..O..F#",
      "###.##.###.##.###",
      "#..C....O....C..#",
      "#.##.##.#.##.##.#",
      "#.#..F..C..F..#.#",
      "#.#.###.#.###.#.#",
      "#S......P......S#",
      "#################"
    ]
  },
  {
    index: 4,
    city: "Cartagena",
    subtitle: "La Heroica · Desafío Final",
    desc: "Ciudad amurallada llena de color frente al mar Caribe con los rivales más inteligentes.",
    playerSpeed: 6.2,
    enemySpeed: 4.9,
    intelligence: 1.0,
    targetTime: 140,
    enemies: ["truck", "taxi", "rivalBus", "cargo"],
    colors: {
      sky: "#40C2F5",
      road: "#544F4A",
      sidewalk: "#FAE8C2",
      wallMain: "#FAC03D",
      wallAccent: "#EB5761",
      surround: "#14ADC7"
    },
    rows: [
      "###################",
      "#S..C....T....C..S#",
      "#.##.###.#.###.##.#",
      "#.#..F...O...F..#.#",
      "#.#.##.#####.##.#.#",
      "#...#....C....#...#",
      "###.#.##EEE##.#.###",
      "#F..O.#.E E.#.O..F#",
      "###.#.##   ##.#.###",
      "#...#....O....#...#",
      "#.#.##.#####.##.#.#",
      "#.#..F...C...F..#.#",
      "#.##.###.#.###.##.#",
      "#S.......P.......S#",
      "###################"
    ]
  }
];
