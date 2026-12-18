import {valleyFrame} from './valley.js?v=20261218a';
/**
 * Hope Town / 希望镇 — Authentic GBA 16-Bit Pixel-Art Auto-Tiled Terrain Engine
 *
 * Pre-renders each map into crisp 24x24-per-tile pixel art canvases (3 animation frames
 * for water ripples & lantern flicker), using neighbor-aware auto-tiling so roads,
 * snow slopes, rivers, stone bridges, pine forests, mountains, and gatehouses blend
 * naturally like classic handheld tactical RPG tilemaps.
 */

const PX = 24; // Logical pixel resolution per tile (scaled nearest-neighbor to TILE_SIZE)

// GBA FE7-inspired harmonious warm-emerald / dusk-slate palette
const PAL = {
  outline:     '#1b1922',
  grassBase:   '#5e9745',
  grassLight:  '#78b454',
  grassHi:     '#91ca65',
  grassDark:   '#467836',
  grassDeep:   '#355d2b',
  flowerY:     '#f5dc78',
  flowerW:     '#eef2df',

  roadBase:    '#c9ae7e',
  roadLight:   '#dfca9c',
  roadDark:    '#a38659',
  roadEdge:    '#7a613f',
  pebble:      '#8c7350',

  snowBase:    '#dce8f5',
  snowHi:      '#f5f9ff',
  snowShade:   '#afc4dc',
  snowDeep:    '#86a0be',

  treeDark:    '#1c3828',
  treeMid:     '#2e5c39',
  treeLeaf:    '#478449',
  treeHi:      '#72b25c',
  trunk:       '#5c3d28',
  trunkDark:   '#3b2517',

  mtnDark:     '#423d48',
  mtnMid:      '#665e63',
  mtnLight:    '#91847c',
  mtnHi:       '#b8aa98',
  cliffDark:   '#252532',
  cliffMid:    '#38394a',
  cliffLight:  '#55566c',

  waterDeep:   '#275894',
  waterMid:    '#3a77ba',
  waterLight:  '#5ba0df',
  waterSpark:  '#b8e6ff',
  bankDark:    '#5e4b36',
  bankLight:   '#8b7454',

  bridgeWood:  '#a68358',
  bridgeLight: '#c9a675',
  bridgeDark:  '#6e5336',
  stoneDark:   '#494b57',
  stoneMid:    '#747785',
  stoneLight:  '#a3a6b4',
  stoneHi:     '#cfd2de',

  goldDark:    '#9c6b1c',
  goldMid:     '#e6b545',
  goldHi:      '#fff0a6',
  lanternGlow: '#ffbe4d'
};

function hash2D(x, y, seed = 0) {
  let n = Math.imul(x + 31, 374761393) + Math.imul(y + 17, 668265263) + Math.imul(seed + 7, 1442695041);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0);
}

function p(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x | 0, y | 0, w | 0, h | 0);
}

function tileAt(map, x, y) {
  if (x < 0 || y < 0 || x >= map.cols || y >= map.rows) return null;
  return map.tiles[y][x];
}

function isRoadLike(id) {
  return id === 'ford' || id === 'road' || id === 'bridge' || id === 'gate' || id === 'exit';
}

function drawGrassBase(ctx, ox, oy, gx, gy) {
  const h = hash2D(gx, gy, 1);
  p(ctx, ox, oy, PX, PX, PAL.grassBase);

  // Organic dappled grass patches
  for (let i = 0; i < 6; i++) {
    const r = hash2D(gx * 7 + i, gy * 11 + i, 2);
    const px = ox + (r % (PX - 4));
    const py = oy + ((r >>> 5) % (PX - 3));
    const col = (r & 3) === 0 ? PAL.grassDark : PAL.grassLight;
    p(ctx, px, py, 3 + (r & 1), 2, col);
  }

  // Crisp 2-pixel grass tufts
  for (let i = 0; i < 4; i++) {
    const r = hash2D(gx + i * 13, gy + i * 19, 3);
    const tx = ox + 2 + (r % (PX - 5));
    const ty = oy + 3 + ((r >>> 6) % (PX - 6));
    p(ctx, tx, ty, 1, 2, PAL.grassDeep);
    p(ctx, tx + 1, ty - 1, 1, 2, PAL.grassHi);
    p(ctx, tx + 2, ty, 1, 1, PAL.grassDark);
  }

  // Occasional tiny meadow wildflowers
  if (h % 5 === 0) {
    const fx = ox + 4 + ((h >>> 4) % 15);
    const fy = oy + 4 + ((h >>> 9) % 15);
    p(ctx, fx, fy, 2, 1, (h & 8) ? PAL.flowerY : PAL.flowerW);
    p(ctx, fx, fy + 1, 1, 1, PAL.grassDeep);
  }
}

function drawRoadTile(ctx, ox, oy, gx, gy, map, isExit = false) {
  drawGrassBase(ctx, ox, oy, gx, gy);

  const n = isRoadLike(tileAt(map, gx, gy - 1));
  const s = isRoadLike(tileAt(map, gx, gy + 1));
  const w = isRoadLike(tileAt(map, gx - 1, gy));
  const e = isRoadLike(tileAt(map, gx + 1, gy));

  const mL = w ? 0 : 3;
  const mR = e ? 0 : 3;
  const mT = n ? 0 : 3;
  const mB = s ? 0 : 3;

  // Rounded dirt border + main packed earth surface
  p(ctx, ox + mL, oy + mT, PX - mL - mR, PX - mT - mB, PAL.roadEdge);
  p(ctx, ox + mL + (w ? 0 : 1), oy + mT + (n ? 0 : 1),
    PX - mL - mR - (w ? 0 : 1) - (e ? 0 : 1),
    PX - mT - mB - (n ? 0 : 1) - (s ? 0 : 1),
    PAL.roadBase);

  // Soft corner rounding when exposed to grass
  if (!n && !w) { p(ctx, ox + mL, oy + mT, 2, 2, PAL.grassBase); p(ctx, ox + mL + 2, oy + mT + 1, 1, 1, PAL.roadEdge); }
  if (!n && !e) { p(ctx, ox + PX - mR - 2, oy + mT, 2, 2, PAL.grassBase); }
  if (!s && !w) { p(ctx, ox + mL, oy + PX - mB - 2, 2, 2, PAL.grassBase); }
  if (!s && !e) { p(ctx, ox + PX - mR - 2, oy + PX - mB - 2, 2, 2, PAL.grassBase); }

  // Warm road highlights & packed pebbles
  for (let i = 0; i < 6; i++) {
    const r = hash2D(gx * 5 + i, gy * 9 + i, 11);
    const rx = ox + 4 + (r % (PX - 9));
    const ry = oy + 4 + ((r >>> 5) % (PX - 9));
    p(ctx, rx, ry, 2 + (r & 1), 1, (r & 2) ? PAL.roadLight : PAL.roadDark);
  }
  const peb = hash2D(gx, gy, 14);
  p(ctx, ox + 5 + (peb % 12), oy + 6 + ((peb >>> 4) % 10), 2, 1, PAL.pebble);

  // Soft grass edge tufts overlapping road borders
  if (!w) { p(ctx, ox + 2, oy + 6, 2, 2, PAL.grassDark); p(ctx, ox + 2, oy + 16, 2, 2, PAL.grassLight); }
  if (!e) { p(ctx, ox + PX - 4, oy + 8, 2, 2, PAL.grassDark); p(ctx, ox + PX - 4, oy + 18, 2, 2, PAL.grassLight); }
  if (!n) { p(ctx, ox + 7, oy + 2, 2, 2, PAL.grassDark); p(ctx, ox + 15, oy + 2, 2, 2, PAL.grassLight); }
  if (!s) { p(ctx, ox + 9, oy + PX - 4, 2, 2, PAL.grassDark); }

  // Subtle flagstone hints on Exit road
  if (isExit) {
    p(ctx, ox + 3, oy + 2, PX - 6, 2, PAL.goldMid);
    p(ctx, ox + 4, oy + 2, PX - 8, 1, PAL.goldHi);
  }
}

function drawSnowTile(ctx, ox, oy, gx, gy, map) {
  // Draw grass base first so snow edges feather organically into neighboring non-snow tiles!
  drawGrassBase(ctx, ox, oy, gx, gy);

  const isSnowish = (id) => id === 'snow' || id === 'mountain' || id === 'cliff' || id === null;
  const n = isSnowish(tileAt(map, gx, gy - 1));
  const s = isSnowish(tileAt(map, gx, gy + 1));
  const w = isSnowish(tileAt(map, gx - 1, gy));
  const e = isSnowish(tileAt(map, gx + 1, gy));

  // Soft pixel-dithered feathered snow blanket (ZERO harsh white square sticker!)
  for (let py = 0; py < PX; py++) {
    for (let px = 0; px < PX; px++) {
      let edgeDist = 10;
      if (!n) edgeDist = Math.min(edgeDist, py);
      if (!s) edgeDist = Math.min(edgeDist, PX - 1 - py);
      if (!w) edgeDist = Math.min(edgeDist, px);
      if (!e) edgeDist = Math.min(edgeDist, PX - 1 - px);

      const jitter = (hash2D(gx * PX + px, gy * PX + py, 23) % 4);
      if (edgeDist + jitter < 3) continue;

      if (edgeDist <= 3) {
        p(ctx, ox + px, oy + py, 1, 1, PAL.snowDeep);
      } else {
        // Gentle diagonal snowdrift bands
        const wave = Math.sin((px * 0.32) + (py * 0.45) + (gx + gy)) > 0.35;
        const shade = ((px + py + gx * 3) % 9 === 0);
        p(ctx, ox + px, oy + py, 1, 1, wave ? PAL.snowHi : (shade ? PAL.snowShade : PAL.snowBase));
      }
    }
  }

  // Subtle snowdrift contour line
  p(ctx, ox + 6, oy + 9, 8, 1, PAL.snowShade);
  p(ctx, ox + 7, oy + 8, 6, 1, PAL.snowHi);
  p(ctx, ox + 10, oy + 16, 7, 1, PAL.snowShade);
}

function drawPineTree(ctx, cx, cy, scale = 1) {
  // Crisp GBA 16-bit layered pine conifer with #1b1922 outline
  const s = scale;
  // Ground shadow
  p(ctx, cx - 5 * s, cy + 5 * s, 10 * s, 3 * s, 'rgba(20,30,22,0.42)');
  // Trunk
  p(ctx, cx - 1 * s, cy + 3 * s, 3 * s, 4 * s, PAL.trunkDark);
  p(ctx, cx, cy + 3 * s, 1 * s, 3 * s, PAL.trunk);

  // Lower tier
  p(ctx, cx - 6 * s, cy + 1 * s, 13 * s, 4 * s, PAL.outline);
  p(ctx, cx - 5 * s, cy + 1 * s, 11 * s, 3 * s, PAL.treeDark);
  p(ctx, cx - 4 * s, cy + 0 * s, 9 * s, 3 * s, PAL.treeMid);
  p(ctx, cx - 3 * s, cy + 0 * s, 5 * s, 2 * s, PAL.treeLeaf);

  // Mid tier
  p(ctx, cx - 5 * s, cy - 3 * s, 11 * s, 4 * s, PAL.outline);
  p(ctx, cx - 4 * s, cy - 3 * s, 9 * s, 3 * s, PAL.treeDark);
  p(ctx, cx - 3 * s, cy - 4 * s, 7 * s, 3 * s, PAL.treeMid);
  p(ctx, cx - 2 * s, cy - 4 * s, 4 * s, 2 * s, PAL.treeLeaf);

  // Crown tip
  p(ctx, cx - 3 * s, cy - 7 * s, 7 * s, 4 * s, PAL.outline);
  p(ctx, cx - 2 * s, cy - 7 * s, 5 * s, 3 * s, PAL.treeMid);
  p(ctx, cx - 1 * s, cy - 8 * s, 3 * s, 3 * s, PAL.treeLeaf);
  p(ctx, cx - 1 * s, cy - 8 * s, 2 * s, 1 * s, PAL.treeHi);
}

function drawForestTile(ctx, ox, oy, gx, gy) {
  drawGrassBase(ctx, ox, oy, gx, gy);
  // Darkened forest floor moss
  p(ctx, ox + 2, oy + 3, PX - 4, PX - 5, PAL.grassDeep);
  p(ctx, ox + 3, oy + 4, PX - 6, PX - 7, PAL.grassDark);

  // Classic FE7 dense twin/triple pine grove
  drawPineTree(ctx, ox + 7, oy + 10, 1);
  drawPineTree(ctx, ox + 17, oy + 11, 1);
  drawPineTree(ctx, ox + 12, oy + 16, 1);
}

function drawMountainTile(ctx, ox, oy, gx, gy, isCliff = false) {
  if (isCliff) {
    p(ctx, ox, oy, PX, PX, PAL.cliffDark);
  } else {
    drawGrassBase(ctx, ox, oy, gx, gy);
  }

  const dark  = isCliff ? PAL.cliffDark : PAL.mtnDark;
  const mid   = isCliff ? PAL.cliffMid  : PAL.mtnMid;
  const light = isCliff ? PAL.cliffLight : PAL.mtnLight;
  const cap   = isCliff ? '#777b94'     : PAL.mtnHi;

  // Sculpted GBA pixel mountain ridge (two peaks for organic silhouette)
  const drawPeak = (cx, baseY, halfW, height, hasSnowCap) => {
    for (let row = 0; row < height; row++) {
      const ratio = row / height;
      const w = Math.max(1, Math.round(halfW * ratio));
      const y = baseY - height + row;
      // Outline
      p(ctx, cx - w - 1, y, w * 2 + 3, 1, PAL.outline);
      // Shaded right face
      p(ctx, cx, y, w + 1, 1, dark);
      // Mid slope
      p(ctx, cx - Math.ceil(w * 0.4), y, Math.ceil(w * 0.7), 1, mid);
      // Sunlit left face
      p(ctx, cx - w, y, Math.max(1, Math.floor(w * 0.9)), 1, light);
      // Bright ridge / cap
      if (row < Math.max(3, Math.floor(height * 0.28))) {
        p(ctx, cx - w, y, Math.max(1, w + 1), 1, hasSnowCap ? PAL.snowBase : cap);
        p(ctx, cx - w, y, Math.max(1, Math.ceil(w * 0.6)), 1, hasSnowCap ? PAL.snowHi : cap);
      }
    }
  };

  drawPeak(ox + 16, oy + 21, 7, 13, false);
  drawPeak(ox + 9, oy + 22, 8, 16, !isCliff && ((gx + gy) % 2 === 0));
}

function drawWallTile(ctx, ox, oy, gx, gy) {
  drawGrassBase(ctx, ox, oy, gx, gy);
  // Ruined low stone wall (crumbled battlements + shadow)
  p(ctx, ox + 2, oy + 17, PX - 4, 4, 'rgba(18, 20, 26, 0.45)');
  p(ctx, ox + 1, oy + 6, PX - 2, 13, PAL.outline);
  p(ctx, ox + 2, oy + 7, PX - 4, 11, PAL.stoneMid);
  p(ctx, ox + 2, oy + 7, PX - 4, 3, PAL.stoneLight);
  p(ctx, ox + 2, oy + 7, PX - 4, 1, PAL.stoneHi);
  p(ctx, ox + 2, oy + 15, PX - 4, 3, PAL.stoneDark);

  // Masonry mortar seams & moss patches
  p(ctx, ox + 2, oy + 11, PX - 4, 1, PAL.stoneDark);
  p(ctx, ox + 8, oy + 7, 1, 5, PAL.stoneDark);
  p(ctx, ox + 16, oy + 7, 1, 5, PAL.stoneDark);
  p(ctx, ox + 12, oy + 11, 1, 5, PAL.stoneDark);
  // Broken notch in top wall
  p(ctx, ox + 10, oy + 6, 4, 2, PAL.grassBase);
  p(ctx, ox + 10, oy + 8, 4, 1, PAL.outline);
  // Moss tufts
  p(ctx, ox + 4, oy + 13, 3, 2, PAL.grassDark);
  p(ctx, ox + 17, oy + 9, 2, 2, PAL.grassLight);
}

function drawWaterTile(ctx, ox, oy, gx, gy, map, frame) {
  p(ctx, ox, oy, PX, PX, PAL.waterMid);
  // Subtle deep water bands
  for (let row = 0; row < PX; row += 4) {
    const shift = ((frame * 3 + gx * 5 + row) % PX);
    p(ctx, ox, oy + row, PX, 2, PAL.waterDeep);
    p(ctx, ox + shift, oy + row + 1, 6, 1, PAL.waterLight);
    if ((row + gy) % 8 === 0) {
      p(ctx, ox + ((shift + 9) % (PX - 3)), oy + row + 2, 3, 1, PAL.waterSpark);
    }
  }

  // Auto-tiled riverbanks when bordering land
  const isLand = (id) => id && id !== 'water' && id !== 'bridge';
  if (isLand(tileAt(map, gx, gy - 1))) {
    p(ctx, ox, oy, PX, 2, PAL.grassDark);
    p(ctx, ox, oy + 2, PX, 2, PAL.bankDark);
    p(ctx, ox, oy + 4, PX, 1, PAL.waterSpark);
  }
  if (isLand(tileAt(map, gx, gy + 1))) {
    p(ctx, ox, oy + PX - 3, PX, 3, PAL.bankLight);
    p(ctx, ox, oy + PX - 2, PX, 2, PAL.grassDark);
  }
  if (isLand(tileAt(map, gx - 1, gy))) {
    p(ctx, ox, oy, 2, PX, PAL.bankDark);
  }
  if (isLand(tileAt(map, gx + 1, gy))) {
    p(ctx, ox + PX - 2, oy, 2, PX, PAL.bankDark);
  }
}

function drawBridgeTile(ctx, ox, oy, gx, gy, map, frame) {
  drawWaterTile(ctx, ox, oy, gx, gy, map, frame);
  // Stone-and-timber arched bridge deck
  p(ctx, ox, oy, PX, PX, PAL.stoneDark);
  p(ctx, ox + 2, oy, PX - 4, PX, PAL.bridgeWood);
  for (let py = 0; py < PX; py += 4) {
    p(ctx, ox + 2, oy + py, PX - 4, 1, PAL.bridgeDark);
    p(ctx, ox + 3, oy + py + 1, PX - 6, 1, PAL.bridgeLight);
  }
  // Stone parapets on left & right sides when bordering water
  const wWater = tileAt(map, gx - 1, gy) === 'water';
  const eWater = tileAt(map, gx + 1, gy) === 'water';
  if (wWater) {
    p(ctx, ox, oy, 3, PX, PAL.outline);
    p(ctx, ox + 1, oy, 2, PX, PAL.stoneLight);
    p(ctx, ox + 1, oy + 4, 2, 2, PAL.stoneHi);
    p(ctx, ox + 1, oy + 16, 2, 2, PAL.stoneHi);
  }
  if (eWater) {
    p(ctx, ox + PX - 3, oy, 3, PX, PAL.outline);
    p(ctx, ox + PX - 3, oy, 2, PX, PAL.stoneLight);
    p(ctx, ox + PX - 3, oy + 4, 2, 2, PAL.stoneHi);
    p(ctx, ox + PX - 3, oy + 16, 2, 2, PAL.stoneHi);
  }
}

function drawGatehouseTile(ctx, ox, oy, gx, gy, map, frame) {
  drawRoadTile(ctx, ox, oy, gx, gy, map, false);
  // Fortified FE7 Stone Gatehouse (crenellations, iron portcullis arch, glowing warm lanterns)
  p(ctx, ox + 1, oy + 1, PX - 2, PX - 4, PAL.outline);
  p(ctx, ox + 2, oy + 2, PX - 4, PX - 6, PAL.stoneMid);
  p(ctx, ox + 2, oy + 2, PX - 4, 3, PAL.stoneHi);
  // Battlement notches
  p(ctx, ox + 6, oy + 1, 3, 2, PAL.outline);
  p(ctx, ox + 15, oy + 1, 3, 2, PAL.outline);
  // Arched gate doorway
  p(ctx, ox + 7, oy + 9, 10, 11, PAL.outline);
  p(ctx, ox + 8, oy + 10, 8, 10, '#2a2220');
  // Portcullis bars
  p(ctx, ox + 10, oy + 10, 1, 8, PAL.stoneLight);
  p(ctx, ox + 13, oy + 10, 1, 8, PAL.stoneLight);
  p(ctx, ox + 8, oy + 13, 8, 1, PAL.stoneDark);
  // Warm flickering oil lanterns flanking the arch (Hope Town motif!)
  const glowCol = frame === 1 ? '#fff4b8' : PAL.lanternGlow;
  p(ctx, ox + 4, oy + 11, 2, 3, glowCol);
  p(ctx, ox + 18, oy + 11, 2, 3, glowCol);
  // Golden crest over arch
  p(ctx, ox + 10, oy + 6, 4, 2, PAL.goldMid);
  p(ctx, ox + 11, oy + 6, 2, 1, PAL.goldHi);
}

/**
 * Bake 3 animated pixel-art terrain canvases for a map.
 */
export function bakeMapTerrainFrames(map) {
  if(map.carts)return [valleyFrame(map)];
  const frames = [];
  for (let f = 0; f < 3; f++) {
    const c = document.createElement('canvas');
    c.width = map.cols * PX;
    c.height = map.rows * PX;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    for (let y = 0; y < map.rows; y++) {
      for (let x = 0; x < map.cols; x++) {
        const ox = x * PX;
        const oy = y * PX;
        const tid = map.tiles[y][x];
        switch (tid) {
          case 'road':     drawRoadTile(ctx, ox, oy, x, y, map, false); break;
          case 'exit':     drawRoadTile(ctx, ox, oy, x, y, map, true); break;
          case 'snow':     drawSnowTile(ctx, ox, oy, x, y, map); break;
          case 'forest':   drawForestTile(ctx, ox, oy, x, y); break;
          case 'mountain': drawMountainTile(ctx, ox, oy, x, y, false); break;
          case 'cliff':    drawMountainTile(ctx, ox, oy, x, y, true); break;
          case 'wall':     drawWallTile(ctx, ox, oy, x, y); break;
          case 'water':    drawWaterTile(ctx, ox, oy, x, y, map, f); break;
          case 'bridge':   drawBridgeTile(ctx, ox, oy, x, y, map, f); break;
          case 'gate':     drawGatehouseTile(ctx, ox, oy, x, y, map, f); break;
          default:         drawGrassBase(ctx, ox, oy, x, y); break;
        }
      }
    }
    frames.push(c);
  }
  return frames;
}
