// SkyCap Odyssey v0.2 — 5 Mundos, 4 Dificuldades e Loja de Chapéus
// Coordinates are in virtual world pixels (base viewport height = 540)

export const DIFFICULTIES = {
  explorador: {
    id: 'explorador',
    label: '🌱 Explorador',
    desc: '5 ❤️ • Cap infinito',
    hearts: 5,
    maxAirCapBounces: Infinity,
    capHoverTime: 0.7,
    capReturnSpeed: 680,
    enemySpeedMult: 0.85,
    safePaths: true,
    crumbleEnabled: false,
    goldTime: 95
  },
  aventureiro: {
    id: 'aventureiro',
    label: '🧢 Aventureiro',
    desc: '3 ❤️ • 1 Cap/voo',
    hearts: 3,
    maxAirCapBounces: 1,
    capHoverTime: 0.56,
    capReturnSpeed: 760,
    enemySpeedMult: 1.15,
    safePaths: false,
    crumbleEnabled: true,
    goldTime: 80
  },
  mestre: {
    id: 'mestre',
    label: '⚡ Mestre',
    desc: '2 ❤️ • Vento & Frágil',
    hearts: 2,
    maxAirCapBounces: 1,
    capHoverTime: 0.44,
    capReturnSpeed: 860,
    enemySpeedMult: 1.4,
    safePaths: false,
    crumbleEnabled: true,
    goldTime: 70
  },
  lenda: {
    id: 'lenda',
    label: '👑 Lenda',
    desc: '1 ❤️ • 1-Hit Speedrun',
    hearts: 1,
    maxAirCapBounces: 1,
    capHoverTime: 0.36,
    capReturnSpeed: 960,
    enemySpeedMult: 1.65,
    safePaths: false,
    crumbleEnabled: true,
    goldTime: 60
  }
};

export const HATS = [
  { id: 'classic', name: 'Clássico', emoji: '🧢', price: 0, color: '#e11d48', brim: '#be123c', speedBonus: 1.0 },
  { id: 'pirate', name: 'Pirata', emoji: '🏴‍☠️', price: 15, color: '#1e293b', brim: '#f59e0b', speedBonus: 1.05 },
  { id: 'astro', name: 'Astronauta', emoji: '👩‍🚀', price: 30, color: '#e2e8f0', brim: '#38bdf8', speedBonus: 1.1 },
  { id: 'ninja', name: 'Ninja', emoji: '🥷', price: 50, color: '#312e81', brim: '#a855f7', speedBonus: 1.25 },
  { id: 'crown', name: 'Coroa', emoji: '👑', price: 80, color: '#facc15', brim: '#eab308', speedBonus: 1.18 }
];

export const WORLDS = [
  { id: 1, name: 'Nuvens Douradas', icon: '☁️', theme: 'sky' },
  { id: 2, name: 'Floresta Cogumelo', icon: '🍄', theme: 'forest' },
  { id: 3, name: 'Deserto Relógios', icon: '⏳', theme: 'desert' },
  { id: 4, name: 'Caverna Cristal', icon: '❄️', theme: 'crystal' },
  { id: 5, name: 'Fortaleza Sombra', icon: '🌋', theme: 'volcano' }
];

function mapCoins(arr) {
  return arr.map((c, idx) => ({ ...c, id: idx, collected: false }));
}

function makeWorld1(diff) {
  const safe = diff.safePaths;
  const platforms = [
    { x: 0, y: 430, w: 620, h: 160, style: 'grass' },
    { x: 700, y: 390, w: 220, h: 48, style: diff.crumbleEnabled ? 'crumble' : 'cloud' },
    { x: 980, y: 330, w: 220, h: 48, style: 'cloud' },
    { x: 860, y: 170, w: 190, h: 42, style: 'gold' },
    { x: 1260, y: 410, w: 560, h: 160, style: 'grass' },
    { x: 1500, y: 270, w: 240, h: 42, style: 'cloud' },
    { x: 1900, y: 370, w: 170, h: 46, style: diff.crumbleEnabled ? 'crumble' : 'cloud' },
    { x: 2150, y: 310, w: 170, h: 46, style: 'cloud' },
    { x: 2400, y: 245, w: 210, h: 46, style: 'gold' },
    ...(safe ? [{ x: 1940, y: 480, w: 680, h: 110, style: 'grass' }] : []),
    { x: 2700, y: 390, w: 620, h: 160, style: 'grass' },
    { x: 2920, y: 240, w: 210, h: 42, style: 'cloud' },
    { x: 3400, y: 340, w: 160, h: 44, style: diff.crumbleEnabled ? 'crumble' : 'cloud' },
    { x: 3630, y: 280, w: 160, h: 44, style: 'cloud' },
    { x: 3860, y: 350, w: 460, h: 170, style: 'grass' }
  ];

  const moons = [
    { id: 1, x: 955, y: 120, name: 'Lua da Nuvem Dourada', collected: false },
    { id: 2, x: 1620, y: 155, name: 'Lua do Salto Alegre', collected: false },
    { id: 3, x: 2505, y: 190, name: 'Lua do Chapéu Voador', collected: false },
    { id: 4, x: 3025, y: 185, name: 'Lua dos Ventos Suaves', collected: false },
    { id: 5, x: 4210, y: 270, name: 'Grande Lua do Santuário', collected: false }
  ];
  if (!safe) {
    moons.push({ id: 6, x: 2505, y: 80, name: 'Lua Secreta do Céu Alto', collected: false });
  }

  return {
    id: 1,
    name: 'Ilha das Nuvens Douradas',
    theme: 'sky',
    width: 4400,
    fallY: 760,
    spawn: { x: 140, y: 360 },
    wind: diff.id === 'mestre' || diff.id === 'lenda' ? -45 : 0,
    platforms,
    springs: [
      { x: 1410, y: 410, power: -760, vx: 0 },
      ...(safe ? [{ x: 2560, y: 480, power: -760, vx: 0 }] : []),
      { x: 3240, y: 390, power: -750, vx: 0 }
    ],
    checkpoints: [
      { id: 1, x: 1320, y: 410, activated: false },
      { id: 2, x: 2760, y: 390, activated: false }
    ],
    switches: [],
    enemies: [
      { x: 1580, y: 386, minX: 1470, maxX: 1780, vx: 80, kind: 'normal', alive: true },
      { x: 2960, y: 366, minX: 2820, maxX: 3180, vx: 100, kind: diff.id === 'explorador' ? 'normal' : 'spiky', alive: true },
      { x: 4040, y: 326, minX: 3900, maxX: 4240, vx: 90, kind: 'normal', alive: true }
    ],
    lowGravZones: [],
    hazards: [],
    boss: null,
    risingLava: null,
    coins: mapCoins([
      { x: 290, y: 390 }, { x: 350, y: 390 }, { x: 410, y: 390 },
      { x: 780, y: 345 }, { x: 1060, y: 285 },
      { x: 1560, y: 225 }, { x: 1620, y: 225 }, { x: 1680, y: 225 },
      { x: 1980, y: 325 }, { x: 2230, y: 265 },
      { x: 2980, y: 195 }, { x: 3040, y: 195 },
      { x: 3480, y: 295 }, { x: 3710, y: 235 },
      { x: 3980, y: 305 }, { x: 4060, y: 305 }
    ]),
    moons
  };
}

function makeWorld2(diff) {
  // Floresta Bioluminescente: cogumelos inclinados, folhas crumble, Cap Switches, SpikyPuffs
  return {
    id: 2,
    name: 'Floresta Cogumelo',
    theme: 'forest',
    width: 4600,
    fallY: 760,
    spawn: { x: 120, y: 360 },
    wind: 0,
    platforms: [
      { x: 0, y: 430, w: 560, h: 160, style: 'forest' },
      { x: 640, y: 390, w: 170, h: 36, style: 'crumble' },
      { x: 890, y: 340, w: 170, h: 36, style: 'crumble' },
      { x: 1140, y: 400, w: 520, h: 160, style: 'forest' },
      // Switch bridge gap 1720..2160
      { x: 1730, y: 360, w: 180, h: 32, style: 'switchBridge', switchId: 1 },
      { x: 1980, y: 310, w: 180, h: 32, style: 'switchBridge', switchId: 1 },
      { x: 2240, y: 380, w: 560, h: 160, style: 'forest' },
      { x: 2440, y: 210, w: 200, h: 38, style: 'gold' },
      // Mushroom bounce canyon
      { x: 2900, y: 430, w: 190, h: 40, style: 'forest' },
      { x: 3230, y: 330, w: 160, h: 36, style: 'crumble' },
      { x: 3500, y: 270, w: 200, h: 40, style: 'forest' },
      { x: 3800, y: 360, w: 190, h: 32, style: 'switchBridge', switchId: 2 },
      { x: 4080, y: 340, w: 480, h: 180, style: 'forest' }
    ],
    springs: [
      { x: 1580, y: 400, power: -740, vx: 220 },
      { x: 2990, y: 430, power: -780, vx: 240 },
      { x: 3600, y: 270, power: -700, vx: 0 }
    ],
    checkpoints: [
      { id: 1, x: 1200, y: 400, activated: false },
      { id: 2, x: 2300, y: 380, activated: false }
    ],
    switches: [
      { id: 1, x: 1630, y: 260, timer: 0, duration: 5.5 },
      { id: 2, x: 3740, y: 190, timer: 0, duration: 5.0 }
    ],
    enemies: [
      { x: 1380, y: 376, minX: 1260, maxX: 1540, vx: 95, kind: 'spiky', alive: true },
      { x: 2520, y: 356, minX: 2360, maxX: 2720, vx: 110, kind: 'spiky', alive: true },
      { x: 4250, y: 316, minX: 4120, maxX: 4460, vx: 115, kind: 'spiky', alive: true }
    ],
    lowGravZones: [],
    hazards: [],
    boss: null,
    risingLava: null,
    coins: mapCoins([
      { x: 260, y: 385 }, { x: 340, y: 385 }, { x: 720, y: 345 }, { x: 970, y: 295 },
      { x: 1820, y: 315 }, { x: 2070, y: 265 }, { x: 2500, y: 165 }, { x: 2560, y: 165 },
      { x: 3310, y: 285 }, { x: 3895, y: 315 }, { x: 4240, y: 295 }, { x: 4320, y: 295 }
    ]),
    moons: [
      { id: 1, x: 975, y: 245, name: 'Lua da Folha Frágil', collected: false },
      { id: 2, x: 2070, y: 215, name: 'Lua da Ponte Mágica', collected: false },
      { id: 3, x: 2540, y: 145, name: 'Lua do Cogumelo Dourado', collected: false },
      { id: 4, x: 3600, y: 155, name: 'Lua dos Espinhos Roxos', collected: false },
      { id: 5, x: 4440, y: 265, name: 'Grande Lua Bioluminescente', collected: false }
    ]
  };
}

function makeWorld3(diff) {
  // Deserto dos Relógios: vento lateral, plataformas móveis, areias movediças, ArmoredPuff
  return {
    id: 3,
    name: 'Deserto dos Relógios',
    theme: 'desert',
    width: 4700,
    fallY: 760,
    spawn: { x: 120, y: 360 },
    wind: diff.id === 'explorador' ? -30 : -75,
    platforms: [
      { x: 0, y: 430, w: 580, h: 160, style: 'sand' },
      { x: 680, y: 390, w: 180, h: 36, style: 'moving', moveAxis: 'x', originX: 680, originY: 390, range: 130, speed: 1.5 },
      { x: 1020, y: 320, w: 180, h: 36, style: 'moving', moveAxis: 'y', originX: 1020, originY: 320, range: 85, speed: 1.8 },
      { x: 1300, y: 410, w: 620, h: 160, style: 'quicksand' },
      { x: 1480, y: 245, w: 200, h: 40, style: 'gold' },
      { x: 2030, y: 350, w: 170, h: 36, style: 'moving', moveAxis: 'x', originX: 2030, originY: 350, range: 150, speed: 1.9 },
      { x: 2380, y: 390, w: 580, h: 160, style: 'sand' },
      { x: 2560, y: 220, w: 170, h: 36, style: 'crumble' },
      { x: 3060, y: 340, w: 170, h: 36, style: 'moving', moveAxis: 'y', originX: 3060, originY: 340, range: 95, speed: 2.0 },
      { x: 3340, y: 390, w: 480, h: 160, style: 'quicksand' },
      { x: 3920, y: 310, w: 180, h: 36, style: 'moving', moveAxis: 'x', originX: 3920, originY: 310, range: 110, speed: 1.8 },
      { x: 4220, y: 350, w: 440, h: 170, style: 'sand' }
    ],
    springs: [
      { x: 1400, y: 410, power: -760, vx: 0 },
      { x: 2880, y: 390, power: -740, vx: 0 }
    ],
    checkpoints: [
      { id: 1, x: 1350, y: 410, activated: false },
      { id: 2, x: 2440, y: 390, activated: false }
    ],
    switches: [],
    enemies: [
      { x: 1620, y: 386, minX: 1440, maxX: 1840, vx: 100, kind: 'armored', armor: 1, alive: true },
      { x: 2660, y: 366, minX: 2480, maxX: 2840, vx: 115, kind: 'armored', armor: 1, alive: true },
      { x: 3560, y: 366, minX: 3400, maxX: 3760, vx: 120, kind: 'spiky', alive: true },
      { x: 4380, y: 326, minX: 4260, maxX: 4580, vx: 110, kind: 'armored', armor: 1, alive: true }
    ],
    lowGravZones: [],
    hazards: [],
    boss: null,
    risingLava: null,
    coins: mapCoins([
      { x: 300, y: 385 }, { x: 770, y: 345 }, { x: 1110, y: 240 },
      { x: 1550, y: 195 }, { x: 1610, y: 195 }, { x: 2110, y: 305 },
      { x: 2640, y: 175 }, { x: 3145, y: 250 }, { x: 4000, y: 265 },
      { x: 4360, y: 305 }, { x: 4440, y: 305 }
    ]),
    moons: [
      { id: 1, x: 1110, y: 185, name: 'Lua do Pêndulo', collected: false },
      { id: 2, x: 1580, y: 135, name: 'Lua da Areia Movediça', collected: false },
      { id: 3, x: 2645, y: 120, name: 'Lua da Tempestade', collected: false },
      { id: 4, x: 3145, y: 195, name: 'Lua da Ampulheta', collected: false },
      { id: 5, x: 4540, y: 265, name: 'Grande Lua do Faraó', collected: false }
    ]
  };
}

function makeWorld4(diff) {
  // Caverna de Cristal: gelo escorregadio, estalactites, baixa gravidade, captura de Flyer!
  return {
    id: 4,
    name: 'Caverna de Cristal',
    theme: 'crystal',
    width: 4700,
    fallY: 760,
    spawn: { x: 120, y: 360 },
    wind: 0,
    platforms: [
      { x: 0, y: 430, w: 580, h: 160, style: 'ice' },
      { x: 670, y: 380, w: 220, h: 42, style: 'ice' },
      { x: 980, y: 330, w: 220, h: 42, style: 'ice' },
      { x: 1290, y: 400, w: 520, h: 160, style: 'ice' },
      // Low gravity chasm (flyer capture helps too!)
      { x: 1940, y: 340, w: 180, h: 40, style: 'gold' },
      { x: 2280, y: 270, w: 180, h: 40, style: 'ice' },
      { x: 2620, y: 380, w: 540, h: 160, style: 'ice' },
      { x: 3280, y: 330, w: 180, h: 40, style: 'moving', moveAxis: 'y', originX: 3280, originY: 330, range: 90, speed: 1.7 },
      { x: 3580, y: 270, w: 200, h: 40, style: 'ice' },
      { x: 3900, y: 360, w: 680, h: 170, style: 'ice' }
    ],
    springs: [
      { x: 1740, y: 400, power: -720, vx: 0 }
    ],
    checkpoints: [
      { id: 1, x: 1340, y: 400, activated: false },
      { id: 2, x: 2680, y: 380, activated: false }
    ],
    switches: [],
    enemies: [
      { x: 1520, y: 376, minX: 1380, maxX: 1690, vx: 95, kind: 'normal', alive: true },
      // Capturable Flyers!
      { x: 2080, y: 240, minX: 1900, maxX: 2420, vx: 90, kind: 'flyer', alive: true },
      { x: 2880, y: 250, minX: 2700, maxX: 3120, vx: 105, kind: 'flyer', alive: true },
      { x: 4220, y: 336, minX: 4000, maxX: 4460, vx: 120, kind: 'spiky', alive: true }
    ],
    lowGravZones: [
      { x: 1840, y: 40, w: 740, h: 480 },
      { x: 3220, y: 40, w: 620, h: 480 }
    ],
    hazards: [
      { kind: 'icicle', x: 780, y: 40, originY: 40, vy: 0, triggered: false, active: true },
      { kind: 'icicle', x: 1090, y: 40, originY: 40, vy: 0, triggered: false, active: true },
      { kind: 'icicle', x: 2920, y: 40, originY: 40, vy: 0, triggered: false, active: true },
      { kind: 'icicle', x: 4120, y: 40, originY: 40, vy: 0, triggered: false, active: true }
    ],
    boss: null,
    risingLava: null,
    coins: mapCoins([
      { x: 300, y: 385 }, { x: 780, y: 335 }, { x: 1090, y: 285 },
      { x: 2030, y: 295 }, { x: 2370, y: 225 }, { x: 2880, y: 190 },
      { x: 3370, y: 240 }, { x: 3680, y: 225 }, { x: 4160, y: 315 }, { x: 4260, y: 315 }
    ]),
    moons: [
      { id: 1, x: 1090, y: 225, name: 'Lua do Gelo Vivo', collected: false },
      { id: 2, x: 2030, y: 170, name: 'Lua da Baixa Gravidade', collected: false },
      { id: 3, x: 2370, y: 145, name: 'Lua do Voo Capturado', collected: false },
      { id: 4, x: 3680, y: 145, name: 'Lua do Cristal Azul', collected: false },
      { id: 5, x: 4460, y: 270, name: 'Grande Lua Polar', collected: false }
    ]
  };
}

function makeWorld5(diff) {
  // Fortaleza do Rei Sombra: lava a subir + Boss Final de 3 fases!
  return {
    id: 5,
    name: 'Fortaleza do Rei Sombra',
    theme: 'volcano',
    width: 3600,
    fallY: 820,
    spawn: { x: 120, y: 420 },
    wind: 0,
    platforms: [
      { x: 0, y: 480, w: 480, h: 160, style: 'obsidian' },
      { x: 560, y: 420, w: 180, h: 36, style: 'crumble' },
      { x: 820, y: 360, w: 200, h: 38, style: 'obsidian' },
      { x: 1100, y: 300, w: 180, h: 36, style: 'moving', moveAxis: 'y', originX: 1100, originY: 300, range: 70, speed: 1.9 },
      { x: 1380, y: 280, w: 340, h: 46, style: 'obsidian' },
      { x: 1820, y: 350, w: 180, h: 36, style: 'crumble' },
      // Boss Arena (2100..3480)
      { x: 2100, y: 410, w: 1380, h: 190, style: 'obsidian' },
      { x: 2300, y: 275, w: 190, h: 34, style: 'gold' },
      { x: 2920, y: 275, w: 190, h: 34, style: 'gold' }
    ],
    springs: [
      { x: 2220, y: 410, power: -740, vx: 0 },
      { x: 3200, y: 410, power: -740, vx: 0 }
    ],
    checkpoints: [
      { id: 1, x: 1450, y: 280, activated: false },
      { id: 2, x: 2160, y: 410, activated: false }
    ],
    switches: [],
    enemies: [
      { x: 1550, y: 256, minX: 1420, maxX: 1690, vx: 110, kind: 'armored', armor: 1, alive: true }
    ],
    lowGravZones: [],
    hazards: [],
    risingLava: {
      y: 620,
      minY: 470,
      speed: diff.id === 'explorador' ? 4 : 9,
      activeUntilX: 2050
    },
    boss: {
      name: 'Rei Sombra',
      x: 2760,
      y: 330,
      minX: 2420,
      maxX: 3120,
      vx: 115,
      hp: 3,
      maxHp: 3,
      alive: true,
      shootTimer: 1.8,
      invulnTimer: 0,
      projectiles: []
    },
    coins: mapCoins([
      { x: 280, y: 435 }, { x: 650, y: 375 }, { x: 920, y: 315 },
      { x: 1190, y: 220 }, { x: 1540, y: 225 }, { x: 1910, y: 305 },
      { x: 2395, y: 230 }, { x: 3015, y: 230 }
    ]),
    moons: [
      { id: 1, x: 920, y: 260, name: 'Lua das Brasas', collected: false },
      { id: 2, x: 1550, y: 170, name: 'Lua da Ponte de Obsidiana', collected: false },
      { id: 3, x: 2395, y: 175, name: 'Lua da Coragem', collected: false },
      { id: 4, x: 3015, y: 175, name: 'Lua do Chapéu Real', collected: false },
      { id: 5, x: 2760, y: 190, name: 'Grande Lua do Rei Sombra', collected: false, lockedUntilBossDead: true }
    ]
  };
}

export function createWorld(worldId = 1, difficultyId = 'aventureiro') {
  const diff = DIFFICULTIES[difficultyId] || DIFFICULTIES.aventureiro;
  if (worldId === 2) return makeWorld2(diff);
  if (worldId === 3) return makeWorld3(diff);
  if (worldId === 4) return makeWorld4(diff);
  if (worldId === 5) return makeWorld5(diff);
  return makeWorld1(diff);
}
