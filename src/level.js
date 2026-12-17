// World 1: Ilha das Nuvens Douradas
// Coordinates are in virtual world pixels (base viewport height = 540)

export function createWorld1() {
  return {
    name: 'Ilha das Nuvens Douradas',
    width: 4400,
    fallY: 760,
    spawn: { x: 140, y: 360 },
    platforms: [
      // Starting meadow island
      { x: 0, y: 430, w: 620, h: 160, style: 'grass' },
      // Stepping cloud-islands
      { x: 700, y: 390, w: 220, h: 48, style: 'cloud' },
      { x: 980, y: 330, w: 220, h: 48, style: 'cloud' },
      // Secret high platform above start-east (Moon 1)
      { x: 860, y: 170, w: 190, h: 42, style: 'gold' },

      // Mid-valley island with spring & checkpoint
      { x: 1260, y: 410, w: 560, h: 160, style: 'grass' },
      // Elevated bridge
      { x: 1500, y: 270, w: 240, h: 42, style: 'cloud' },

      // Sky-towers section (Cap Bounce shines here!)
      { x: 1900, y: 370, w: 180, h: 46, style: 'cloud' },
      { x: 2150, y: 310, w: 180, h: 46, style: 'cloud' },
      { x: 2400, y: 245, w: 210, h: 46, style: 'gold' },

      // Lower safe path under sky-towers
      { x: 1940, y: 480, w: 680, h: 110, style: 'grass' },

      // Second main island with patrolling Pufflings & checkpoint 2
      { x: 2700, y: 390, w: 620, h: 160, style: 'grass' },
      { x: 2920, y: 240, w: 210, h: 42, style: 'cloud' },

      // Final ascending cloud stairs to the Odyssey Shrine
      { x: 3400, y: 340, w: 170, h: 44, style: 'cloud' },
      { x: 3630, y: 280, w: 170, h: 44, style: 'cloud' },
      { x: 3860, y: 350, w: 460, h: 170, style: 'grass' }
    ],
    springs: [
      { x: 1410, y: 410, power: -760 },
      { x: 2560, y: 480, power: -760 },
      { x: 3240, y: 390, power: -740 }
    ],
    checkpoints: [
      { id: 1, x: 1320, y: 410, activated: false },
      { id: 2, x: 2760, y: 390, activated: false }
    ],
    enemies: [
      { x: 1580, y: 386, minX: 1470, maxX: 1780, vx: 75, alive: true },
      { x: 2180, y: 456, minX: 1980, maxX: 2480, vx: 90, alive: true },
      { x: 2960, y: 366, minX: 2820, maxX: 3180, vx: 95, alive: true },
      { x: 4040, y: 326, minX: 3900, maxX: 4240, vx: 85, alive: true }
    ],
    coins: [
      // Intro trail
      { x: 290, y: 390 }, { x: 350, y: 390 }, { x: 410, y: 390 },
      { x: 520, y: 350 }, { x: 570, y: 330 },
      // Cloud hops
      { x: 780, y: 345 }, { x: 830, y: 345 },
      { x: 1060, y: 285 }, { x: 1110, y: 285 },
      // Mid-valley & bridge
      { x: 1560, y: 225 }, { x: 1620, y: 225 }, { x: 1680, y: 225 },
      // Sky-towers
      { x: 1980, y: 325 }, { x: 2230, y: 265 },
      // Lower safe path
      { x: 2050, y: 435 }, { x: 2130, y: 435 }, { x: 2210, y: 435 }, { x: 2290, y: 435 },
      // Second island
      { x: 2980, y: 195 }, { x: 3040, y: 195 },
      { x: 2880, y: 345 }, { x: 2960, y: 345 }, { x: 3040, y: 345 },
      // Final stairs
      { x: 3485, y: 295 }, { x: 3715, y: 235 },
      { x: 3960, y: 305 }, { x: 4040, y: 305 }, { x: 4120, y: 305 }
    ].map((c, idx) => ({ ...c, id: idx, collected: false })),
    moons: [
      { id: 1, x: 955, y: 120, name: 'Lua da Nuvem Dourada', collected: false },
      { id: 2, x: 1620, y: 155, name: 'Lua do Salto Alegre', collected: false },
      { id: 3, x: 2505, y: 190, name: 'Lua do Chapéu Voador', collected: false },
      { id: 4, x: 3025, y: 185, name: 'Lua dos Ventos Suaves', collected: false },
      { id: 5, x: 4210, y: 270, name: 'Grande Lua do Santuário', collected: false }
    ]
  };
}
