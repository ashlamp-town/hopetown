/**
 * Hope Town / 希望镇 — Terrain Definitions (Section 4 Spec)
 *
 * Movement cost by moveType ('infantry' | 'cavalry' | 'armor'):
 * - Plain / Road: 1
 * - Forest / Snow Slope: infantry 2, armor 2, cavalry 3 (Forest grants Avoid +20, Def +1; Snow Avoid +10)
 * - Mountain: infantry 3, armor & cavalry IMPASSABLE (null), Def +2, Avo +30
 * - Ruined Wall (断墙 / 矮墙): infantry 3, armor 3, cavalry 3, Def +1, Avo +15
 * - Bridge / Gate: 1 (Gate grants Def +2, Avo +20, heals 20% HP at turn start)
 * - River / Cliff: impassable chokepoint barriers
 */

export const TERRAINS = {
  plain: {
    id: 'plain',
    code: '.',
    name: { zh: '平地', en: 'Plain' },
    def: 0,
    avo: 0,
    healPct: 0,
    cost: { infantry: 1, armor: 1, cavalry: 1 },
    battleBg: '../assets/ui/battle-bg-outskirts.webp'
  },
  road: {
    id: 'road',
    code: '=',
    name: { zh: '土路', en: 'Road' },
    def: 0,
    avo: 0,
    healPct: 0,
    cost: { infantry: 1, armor: 1, cavalry: 1 },
    battleBg: '../assets/ui/battle-bg-outskirts.webp'
  },
  forest: {
    id: 'forest',
    code: 'F',
    name: { zh: '树林', en: 'Forest' },
    def: 1,
    avo: 20,
    healPct: 0,
    cost: { infantry: 2, armor: 2, cavalry: 3 },
    battleBg: '../assets/ui/battle-bg-outskirts.webp'
  },
  snow: {
    id: 'snow',
    code: 'S',
    name: { zh: '雪坡', en: 'Snow Slope' },
    def: 0,
    avo: 10,
    healPct: 0,
    cost: { infantry: 2, armor: 2, cavalry: 3 },
    battleBg: '../assets/ui/battle-bg-bridge.webp'
  },
  mountain: {
    id: 'mountain',
    code: 'M',
    name: { zh: '山地', en: 'Mountain' },
    def: 2,
    avo: 30,
    healPct: 0,
    cost: { infantry: 3, armor: null, cavalry: null },
    battleBg: '../assets/ui/battle-bg-bridge.webp'
  },
  wall: {
    id: 'wall',
    code: 'W',
    name: { zh: '断墙', en: 'Ruined Wall' },
    def: 1,
    avo: 15,
    healPct: 0,
    cost: { infantry: 3, armor: 3, cavalry: 3 },
    battleBg: '../assets/ui/battle-bg-ashgate.webp'
  },
  bridge: {
    id: 'bridge',
    code: 'B',
    name: { zh: '石桥', en: 'Stone Bridge' },
    def: 0,
    avo: 0,
    healPct: 0,
    cost: { infantry: 1, armor: 1, cavalry: 1 },
    battleBg: '../assets/ui/battle-bg-bridge.webp'
  },
  gate: {
    id: 'gate',
    code: 'G',
    name: { zh: '关隘', en: 'Gatehouse' },
    def: 2,
    avo: 20,
    healPct: 0.2,
    cost: { infantry: 1, armor: 1, cavalry: 1 },
    battleBg: '../assets/ui/battle-bg-stonegate.webp'
  },
  water: {
    id: 'water',
    code: '~',
    name: { zh: '急流', en: 'River' },
    def: 0,
    avo: 0,
    healPct: 0,
    cost: { infantry: null, armor: null, cavalry: null },
    battleBg: '../assets/ui/battle-bg-bridge.webp'
  },
  ice: {
    id:'ice', code:'I', name:{zh:'薄冰',en:'Thin ice'},
    def:0, avo:-10, healPct:0, cost:{infantry:1,armor:1,cavalry:1},
    battleBg:'../assets/ui/battle-bg-stonegate.webp'
  },
  ford: {
    id:'ford', code:'V', name:{zh:'浅滩',en:'Shallows'},
    def:0, avo:0, healPct:0, cost:{infantry:2,armor:3,cavalry:2},
    battleBg:'../assets/ui/battle-bg-bridge.webp'
  },
  ruin: {
    id:'ruin', code:'X', name:{zh:'废塔',en:'Ruined tower'},
    def:0, avo:0, healPct:0, cost:{infantry:null,armor:null,cavalry:null},
    battleBg:'../assets/ui/battle-bg-stonegate.webp'
  },
  cliff: {
    id: 'cliff',
    code: '#',
    name: { zh: '峭壁', en: 'Cliff' },
    def: 0,
    avo: 0,
    healPct: 0,
    cost: { infantry: null, armor: null, cavalry: null },
    battleBg: '../assets/ui/battle-bg-bridge.webp'
  }
};

export const CODE_TO_TERRAIN = Object.values(TERRAINS).reduce((acc, item) => {
  acc[item.code] = item.id;
  return acc;
}, {});

export function getMoveCost(terrainId, moveType) {
  const terrain = TERRAINS[terrainId] || TERRAINS.plain;
  return terrain.cost[moveType] ?? null;
}
