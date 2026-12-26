import {valleyFrame} from './valley.js?v=south24';
import {drawCart,shotTrace} from './cart.js?v=20261223s';
/**
 * Hope Town / 希望镇 — Tactical Map Renderer
 *
 * Combines:
 * - Crisp GBA 16-bit auto-tiled pixel terrain (pixelTiles.js)
 * - Official Hope Town NEW 2-frame pixel-art map unit sprites (../assets/map/units/{class}-0/1.webp)
 * - Distinct faction rings, color grading for allies/enemies, boss crowns, HP bars & FE7 path arrow
 */

import { bakeMapTerrainFrames } from './pixelTiles.js?v=20261223s';

export const TILE_SIZE = 56;

const imgCache = new Map();
function loadImg(src) {
  if (!src) return null;
  let img = imgCache.get(src);
  if (!img) {
    img = new Image();
    img.src = src;
    imgCache.set(src, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

// Preload all 6 official new 2-frame map sprites
['sword', 'archer', 'armor', 'cavalier', 'thief', 'fighter'].forEach(c => {
  loadImg(`../assets/map/units/${c}-0.webp`);
  loadImg(`../assets/map/units/${c}-1.webp`);
});

function getMapTintFilter(unit) {
  if (unit.acted) return 'grayscale(90%) brightness(0.68)';
  switch (unit.factionTint) {
    case 'ally':        return 'hue-rotate(190deg) saturate(1.12) brightness(0.98)';
    case 'bandit':      return 'hue-rotate(-36deg) saturate(1.32) brightness(0.90)';
    case 'bandit_boss': return 'hue-rotate(-46deg) saturate(1.48) contrast(1.08) brightness(0.86)';
    case 'kingdom':     return 'hue-rotate(-24deg) saturate(1.26) contrast(1.05)';
    case 'regent':      return 'hue-rotate(-42deg) saturate(1.40) brightness(0.82) contrast(1.12)';
    case 'bounty':      return 'hue-rotate(-14deg) saturate(0.92) brightness(0.84) contrast(1.10)';
    case 'assassin':    return 'grayscale(48%) hue-rotate(225deg) brightness(0.62) contrast(1.25)';
    default:            return 'none';
  }
}

export class MapRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.camera = { x: 0, y: 0, zoom: 1 };
    this.targetCamera = { x: 0, y: 0 };
    this.floatTexts = [];
    this.unitAnimOverrides = new Map();
    this.bakedMapRef = null;
    this.bakedFrames = [];
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(this.compact ? 1 : 320, Math.floor(rect.width));
    const h = Math.max(this.compact ? 1 : 240, Math.floor(rect.height));
    if (this.canvas.width !== Math.floor(w * dpr) || this.canvas.height !== Math.floor(h * dpr)) {
      this.canvas.width = Math.floor(w * dpr);
      this.canvas.height = Math.floor(h * dpr);
    }
    this.viewW = w;
    this.viewH = h;
    this.dpr = dpr;
  }

  centerOnMap(map) {
    this.compact=!!map.carts;
    this.resize();
    this.bakedMapRef = map;
    this.bakedFrames = map.campaign?[valleyFrame(map)]:bakeMapTerrainFrames(map);

    const mapW = map.cols * TILE_SIZE;
    const mapH = map.rows * TILE_SIZE;
    const fitZoom = Math.min(
      (this.viewW - 40) / mapW,
      (this.viewH - 40) / mapH
    );
    this.camera.zoom = map.campaign ? Math.max(.17,Math.min(1.35,fitZoom)) : map.carts ? Math.max(.25, Math.min(1.65,fitZoom)) : Math.max(0.85, Math.min(1.24, Math.max(fitZoom, 0.94)));
    this.camera.x = (this.viewW - mapW * this.camera.zoom) / 2;
    this.camera.y = (this.viewH - mapH * this.camera.zoom) / 2;
    this.targetCamera.x = this.camera.x;
    this.targetCamera.y = this.camera.y;
  }

  focusTile(tileX, tileY, map, instant = false) {
    if (!map) return;
    const worldX = (tileX + 0.5) * TILE_SIZE * this.camera.zoom;
    const worldY = (tileY + 0.5) * TILE_SIZE * this.camera.zoom;
    const desiredX = this.viewW / 2 - worldX;
    const desiredY = this.viewH / 2 - worldY;
    const clamped = this._clampCamera(desiredX, desiredY, map);
    this.targetCamera.x = clamped.x;
    this.targetCamera.y = clamped.y;
    if (instant) {
      this.camera.x = clamped.x;
      this.camera.y = clamped.y;
    }
  }

  ensureTileVisible(tileX, tileY, map) {
    if (!map) return;
    const margin = 120;
    const sx = this.camera.x + (tileX + 0.5) * TILE_SIZE * this.camera.zoom;
    const sy = this.camera.y + (tileY + 0.5) * TILE_SIZE * this.camera.zoom;
    if (sx < margin || sx > this.viewW - margin || sy < margin || sy > this.viewH - margin) {
      this.focusTile(tileX, tileY, map, false);
    }
  }

  panBy(dx, dy, map) {
    const next = this._clampCamera(this.camera.x + dx, this.camera.y + dy, map);
    this.camera.x = next.x;
    this.camera.y = next.y;
    this.targetCamera.x = next.x;
    this.targetCamera.y = next.y;
  }

  zoomAt(delta, clientX, clientY, map) {
    const rect = this.canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const oldZoom = this.camera.zoom;
    const minZoom = map.campaign ? Math.max(.17,Math.min(.7,(this.viewW-40)/(map.cols*TILE_SIZE),(this.viewH-40)/(map.rows*TILE_SIZE))) : .7;
    const newZoom = Math.max(minZoom, Math.min(1.65, oldZoom + delta));
    if (Math.abs(newZoom - oldZoom) < 0.001) return;

    const worldX = (sx - this.camera.x) / oldZoom;
    const worldY = (sy - this.camera.y) / oldZoom;
    this.camera.zoom = newZoom;
    const nx = sx - worldX * newZoom;
    const ny = sy - worldY * newZoom;
    const clamped = this._clampCamera(nx, ny, map);
    this.camera.x = clamped.x;
    this.camera.y = clamped.y;
    this.targetCamera.x = clamped.x;
    this.targetCamera.y = clamped.y;
  }

  _clampCamera(cx, cy, map) {
    const mapW = map.cols * TILE_SIZE * this.camera.zoom;
    const mapH = map.rows * TILE_SIZE * this.camera.zoom;
    let x = cx;
    let y = cy;
    const pad = 90;
    if (mapW + (map.campaign?0:pad*2) <= this.viewW) {
      x = (this.viewW - mapW) / 2;
    } else {
      x = Math.min(pad, Math.max(this.viewW - mapW - pad, x));
    }
    if (mapH + (map.campaign?0:pad*2) <= this.viewH) {
      y = (this.viewH - mapH) / 2;
    } else {
      y = Math.min(pad, Math.max(this.viewH - mapH - pad, y));
    }
    return { x, y };
  }

  screenToTile(clientX, clientY, map) {
    const rect = this.canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const wx = (sx - this.camera.x) / this.camera.zoom;
    const wy = (sy - this.camera.y) / this.camera.zoom;
    const tx = Math.floor(wx / TILE_SIZE);
    const ty = Math.floor(wy / TILE_SIZE);
    if (!map || tx < 0 || ty < 0 || tx >= map.cols || ty >= map.rows) return null;
    return { x: tx, y: ty };
  }

  tileToScreen(tx, ty) {
    return {
      x: this.camera.x + (tx + 0.5) * TILE_SIZE * this.camera.zoom,
      y: this.camera.y + (ty + 0.5) * TILE_SIZE * this.camera.zoom
    };
  }

  spawnFloatText(tileX, tileY, text, color = '#ffe066') {
    this.floatTexts.push({
      x: (tileX + 0.5) * TILE_SIZE,
      y: tileY * TILE_SIZE + 10,
      text,
      color,
      age: 0,
      duration: 1.05
    });
  }

  render(state, timeMs) {
    const oldW=this.viewW,oldH=this.viewH;
    this.resize();
    if(state.map?.campaign && (oldW!==this.viewW||oldH!==this.viewH))this.centerOnMap(state.map);
    const { map, units, cursor, selectedUnit, moveRange, attackRange, targetSet, previewPath, showDangerZone, dangerZone } = state;
    if (!map) return;

    if (this.bakedMapRef !== map || this.bakedFrames.length === 0) {
      this.bakedMapRef = map;
      this.bakedFrames = map.campaign?[valleyFrame(map)]:bakeMapTerrainFrames(map);
    }

    this.camera.x += (this.targetCamera.x - this.camera.x) * 0.16;
    this.camera.y += (this.targetCamera.y - this.camera.y) * 0.16;

    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    const bgGrad = ctx.createRadialGradient(
      this.viewW * 0.5, this.viewH * 0.45, 80,
      this.viewW * 0.5, this.viewH * 0.5, Math.max(this.viewW, this.viewH) * 0.8
    );
    bgGrad.addColorStop(0, '#1e2433');
    bgGrad.addColorStop(1, '#0d1018');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    ctx.translate(Math.round(this.camera.x), Math.round(this.camera.y));
    ctx.scale(this.camera.zoom, this.camera.zoom);
    ctx.imageSmoothingEnabled = false;

    const mapW = map.cols * TILE_SIZE;
    const mapH = map.rows * TILE_SIZE;

    ctx.fillStyle = 'rgba(0,0,0,0.58)';
    ctx.fillRect(-8, -8, mapW + 16, mapH + 16);
    ctx.strokeStyle = '#9e7b38';
    ctx.lineWidth = 3;
    ctx.strokeRect(-3, -3, mapW + 6, mapH + 6);

    // 1. Auto-tiled GBA pixel-art terrain
    const terrainFrame = Math.floor(timeMs / 420) % this.bakedFrames.length;
    ctx.drawImage((map.carts||map.campaign)?valleyFrame(map,timeMs):this.bakedFrames[terrainFrame], 0, 0, mapW, mapH);

    // Animated golden exit chevrons
    for (let y = 0; y < map.rows; y++) {
      for (let x = 0; x < map.cols; x++) {
        if (map.tiles[y][x] === 'exit') {
          const px = x * TILE_SIZE;
          const py = y * TILE_SIZE;
          const glow = 0.25 + 0.16 * Math.sin(timeMs / 280);
          ctx.fillStyle = `rgba(255, 212, 92, ${glow})`;
          ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          const bob = Math.round(Math.sin(timeMs / 240) * 3);
          ctx.strokeStyle = '#fff5cc';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(px + 16, py + 34 + bob);
          ctx.lineTo(px + TILE_SIZE / 2, py + 19 + bob);
          ctx.lineTo(px + TILE_SIZE - 16, py + 34 + bob);
          ctx.stroke();
        }
      }
    }

    // 2. Subtle tactical grid lines
    ctx.strokeStyle = 'rgba(18, 22, 32, 0.20)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= map.cols; x++) {
      ctx.moveTo(x * TILE_SIZE + 0.5, 0);
      ctx.lineTo(x * TILE_SIZE + 0.5, mapH);
    }
    for (let y = 0; y <= map.rows; y++) {
      ctx.moveTo(0, y * TILE_SIZE + 0.5);
      ctx.lineTo(mapW, y * TILE_SIZE + 0.5);
    }
    ctx.stroke();

    // 3. Global Enemy Danger Zone
    if (showDangerZone && dangerZone && dangerZone.size > 0) {
      const pulse = 0.22 + 0.08 * Math.sin(timeMs / 320);
      for (const key of dangerZone) {
        const [x, y] = key.split(',').map(Number);
        ctx.fillStyle = `rgba(186, 48, 178, ${pulse})`;
        ctx.fillRect(x * TILE_SIZE + 2, y * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        ctx.strokeStyle = 'rgba(255, 118, 185, 0.6)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x * TILE_SIZE + 2.5, y * TILE_SIZE + 2.5, TILE_SIZE - 5, TILE_SIZE - 5);
      }
    }

    // 4. Blue Move Range + Red Attack Range overlays
    if (attackRange && attackRange.size > 0) {
      const rPulse = 0.36 + 0.1 * Math.sin(timeMs / 240);
      for (const key of attackRange) {
        if (moveRange && moveRange.has(key)) continue;
        const [x, y] = key.split(',').map(Number);
        this._drawRangeTile(ctx, x, y, `rgba(228, 52, 66, ${rPulse})`, 'rgba(255, 168, 174, 0.85)');
      }
    }

    if (moveRange && moveRange.size > 0) {
      const bPulse = 0.34 + 0.1 * Math.sin(timeMs / 260);
      for (const node of moveRange.values()) {
        const fill = node.canStop
          ? `rgba(46, 128, 255, ${bPulse})`
          : `rgba(88, 175, 255, ${bPulse * 0.52})`;
        this._drawRangeTile(ctx, node.x, node.y, fill, 'rgba(176, 222, 255, 0.84)');
      }
    }

    if (targetSet && targetSet.size > 0) {
      const tPulse = 0.45 + 0.2 * Math.sin(timeMs / 160);
      for (const key of targetSet) {
        const [x, y] = key.split(',').map(Number);
        this._drawRangeTile(ctx, x, y, `rgba(255, 58, 68, ${tPulse})`, '#ffe066');
      }
    }

    for(const c of state.carts||[]){
      const occupant=units.find(u=>u.hp>0&&u.x===c.x&&u.y===c.y);
      drawCart(ctx,c,TILE_SIZE,occupant?.side,c.fired===state.round);
    }
    if(state.coverage){
      for(let y=0;y<map.rows;y++)for(let x=0;x<map.cols;x++){
        if(!state.coverage.has(x+','+y))continue;
        ctx.fillStyle='rgba(255,186,39,.22)';
        ctx.fillRect(x*TILE_SIZE+1,y*TILE_SIZE+1,TILE_SIZE-2,TILE_SIZE-2);
        ctx.strokeStyle='rgba(255,226,102,.72)';
        ctx.strokeRect(x*TILE_SIZE+3,y*TILE_SIZE+3,TILE_SIZE-6,TILE_SIZE-6);
      }
    }
    // 5. Curved Golden Movement Path Arrow
    if (previewPath && previewPath.length >= 2) {
      this._drawMovementArrow(ctx, previewPath);
    }

    // 6. Official New-Model Map Units sorted top-to-bottom
    const living = units
      .filter(u => !u.retreated && !u.escaped && u.hp > 0)
      .sort((a, b) => {
        const ay = this.unitAnimOverrides.get(a.id)?.y ?? a.y;
        const by = this.unitAnimOverrides.get(b.id)?.y ?? b.y;
        return ay - by;
      });

    for (const unit of living) {
      const isSelected = selectedUnit && selectedUnit.id === unit.id;
      this._drawUnit(ctx, unit, isSelected, timeMs);
    }

    for(const ally of state.healTargets||[]){
      this._drawRangeTile(ctx,ally.x,ally.y,'#39ff9b44','#a5ffb8');
    }
    if(state.healFx){
      const {caster,target,at}=state.healFx;
      const u=Math.max(0,Math.min(1,(timeMs-at)/680));
      const cx=(target.x+.5)*TILE_SIZE,cy=(target.y+.5)*TILE_SIZE;
      ctx.save();
      ctx.globalAlpha=Math.sin(Math.PI*u);
      ctx.strokeStyle='#cbffae';ctx.lineWidth=2.5;
      ctx.beginPath();ctx.moveTo((caster.x+.5)*TILE_SIZE,(caster.y+.3)*TILE_SIZE);
      ctx.quadraticCurveTo((caster.x+target.x+1)*TILE_SIZE/2,cy-60,cx,cy);ctx.stroke();
      ctx.translate(cx,cy);ctx.shadowColor='#39ffa2';ctx.shadowBlur=9;
      ctx.beginPath();ctx.ellipse(0,14,20+u*10,7+4*u,0,0,Math.PI*2);ctx.stroke();
      ctx.fillStyle='#ecffc1';
      for(let j=0;j<9;j++){
        const x=Math.cos(j*2.4+u*2)*23,y=18-((u+j*.37)%1)*60;
        ctx.fillRect(x-1,y-4,2,8);ctx.fillRect(x-3,y-1,6,2);
      }
      ctx.restore();
    }
    if(state.trace)shotTrace(ctx,state.trace,TILE_SIZE,timeMs);
    // 7. Animated 4-corner Golden Cursor
    if (cursor) {
      this._drawCursor(ctx, cursor.x, cursor.y, timeMs);
    }

    // 8. Floating Popups
    for (let i = this.floatTexts.length - 1; i >= 0; i--) {
      const ft = this.floatTexts[i];
      ft.age += 1 / 60;
      if (ft.age >= ft.duration) {
        this.floatTexts.splice(i, 1);
        continue;
      }
      const p = ft.age / ft.duration;
      const alpha = p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3;
      const yOff = -p * 34;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.font = 'bold 16px "Noto Sans SC", "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#12151f';
      ctx.strokeText(ft.text, ft.x, ft.y + yOff);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y + yOff);
      ctx.restore();
    }

    ctx.restore();
  }

  _drawRangeTile(ctx, gx, gy, fillStyle, borderStyle) {
    const px = gx * TILE_SIZE;
    const py = gy * TILE_SIZE;
    ctx.fillStyle = fillStyle;
    ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
    ctx.strokeStyle = borderStyle;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(px + 3, py + 3, TILE_SIZE - 6, TILE_SIZE - 6);
  }

  _drawMovementArrow(ctx, path) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const pts = path.map(p => ({
      x: (p.x + 0.5) * TILE_SIZE,
      y: (p.y + 0.5) * TILE_SIZE
    }));

    ctx.strokeStyle = '#4e2708';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();

    ctx.strokeStyle = '#ffcf48';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();

    ctx.strokeStyle = '#fff1a8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();

    const prev = pts[pts.length - 2];
    const tip = pts[pts.length - 1];
    const angle = Math.atan2(tip.y - prev.y, tip.x - prev.x);
    ctx.translate(tip.x, tip.y);
    ctx.rotate(angle);
    ctx.fillStyle = '#ffcf48';
    ctx.strokeStyle = '#4e2708';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-9, -11);
    ctx.lineTo(-5, 0);
    ctx.lineTo(-9, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _drawUnit(ctx, unit, isSelected, timeMs) {
    const ov = this.unitAnimOverrides.get(unit.id);
    const drawX = (ov ? ov.x : unit.x) * TILE_SIZE + (ov?.offsetX || 0);
    const drawY = (ov ? ov.y : unit.y) * TILE_SIZE + (ov?.offsetY || 0);
    const cx = drawX + TILE_SIZE / 2;

    ctx.save();
    if (ov && ov.alpha != null) ctx.globalAlpha = ov.alpha;

    const isPlayer = unit.faction === 'player';
    const faceRight = isPlayer;
    const ringColor = unit.side ? (isPlayer ? "#52beff" : "#ff5667") : unit.acted
      ? 'rgba(110, 118, 132, 0.72)'
      : isPlayer
        ? 'rgba(54, 140, 255, 0.92)'
        : unit.traitId === 'wind_step'
          ? 'rgba(164, 82, 245, 0.92)'
          : 'rgba(224, 58, 70, 0.92)';

    // Grounded faction ring beneath the official pixel map sprite
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = isSelected ? 3.2 : 2.2;
    ctx.beginPath();
    ctx.ellipse(cx, drawY + TILE_SIZE - 9, 17, 6.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Official 2-frame Hope Town new map sprite
    const frameSpeed = isSelected ? 210 : 380;
    const frameIdx = unit.acted ? 0 : (Math.floor(timeMs / frameSpeed) % 2);
    if(unit.classId==='priest'){
      ctx.fillStyle=isPlayer?'#22538e':'#a12b3e';ctx.fillRect(cx+8,drawY-1,16,16);
      ctx.fillStyle='#fff2b6';ctx.fillRect(cx+14,drawY+1,4,12);ctx.fillRect(cx+10,drawY+5,12,4);
    }
    const spriteUrl = unit.mapSprites?.[frameIdx] || unit.mapSprites?.[0];
    const spriteImg = loadImg(spriteUrl);

    if (spriteImg) {
      ctx.save();
      ctx.imageSmoothingEnabled = !unit.side&&Boolean(unit.battleSpriteSrc);
      if (ctx.imageSmoothingEnabled) ctx.imageSmoothingQuality = 'high';
      const filterStr = getMapTintFilter(unit);
      if (filterStr !== 'none') ctx.filter = filterStr;

      const drawSize = 58; // Slight crisp overflow above tile top (classic FE7 character pop!)
      const bounceY = unit.acted ? 0 : (isSelected ? -Math.round(Math.abs(Math.sin(timeMs / 155)) * 3.5) : 0);
      const drawTop = Math.round(drawY + TILE_SIZE - drawSize - 5 + bounceY);

      if (!faceRight) {
        // Flip enemies horizontally so they face left toward the approaching heroes
        ctx.translate(cx, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(spriteImg, -drawSize / 2, drawTop, drawSize, drawSize);
      } else {
        ctx.drawImage(spriteImg, Math.round(cx - drawSize / 2), drawTop, drawSize, drawSize);
      }
      ctx.restore();
    }

    if (unit.side) {
      ctx.fillStyle=ringColor;
      ctx.strokeStyle='#121322';ctx.lineWidth=1.5;
      ctx.beginPath();
      const d=faceRight?1:-1;
      ctx.moveTo(cx+26*d,drawY+28);
      ctx.lineTo(cx+19*d,drawY+23);
      ctx.lineTo(cx+19*d,drawY+33);
      ctx.closePath();ctx.fill();ctx.stroke();
    }
    // Campaign boss crest
    if (unit.isBoss) {
      const glow = 0.78 + 0.22 * Math.sin(timeMs / 240);
      ctx.save();
      ctx.globalAlpha = glow;
      ctx.fillStyle = '#ffd447';
      ctx.strokeStyle = '#471b08';
      ctx.lineWidth = 1.6;
      const bx = drawX + TILE_SIZE - 11;
      const by = drawY + 10;
      ctx.beginPath();
      ctx.moveTo(bx - 6, by + 3);
      ctx.lineTo(bx - 6, by - 3);
      ctx.lineTo(bx - 3, by - 1);
      ctx.lineTo(bx, by - 6);
      ctx.lineTo(bx + 3, by - 1);
      ctx.lineTo(bx + 6, by - 3);
      ctx.lineTo(bx + 6, by + 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Key Bearer badge (Nicole in Map 3)
    if (unit.relicHolder) {
      ctx.fillStyle = '#ffe066';
      ctx.strokeStyle = '#3b2406';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(drawX + TILE_SIZE - 11, drawY + 11, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Crisp HP bar
    const barW = TILE_SIZE - 14;
    const barH = 5;
    const bx = drawX + 7;
    const by = drawY + TILE_SIZE - 7;
    const hpPct = Math.max(0, Math.min(1, unit.hp / unit.maxHp));

    ctx.fillStyle = '#0e111a';
    ctx.fillRect(bx - 1, by - 1, barW + 2, barH + 2);
    ctx.fillStyle = '#262b3b';
    ctx.fillRect(bx, by, barW, barH);
    ctx.fillStyle = unit.side ? ringColor : isPlayer
      ? (hpPct > 0.5 ? '#4ce08a' : hpPct > 0.25 ? '#f5c242' : '#f2545b')
      : (hpPct > 0.5 ? '#ff5c66' : '#ff9f43');
    ctx.fillRect(bx, by, Math.ceil(barW * hpPct), barH);

    ctx.restore();
  }

  _drawCursor(ctx, gx, gy, timeMs) {
    const px = gx * TILE_SIZE;
    const py = gy * TILE_SIZE;
    const inset = (Math.floor(timeMs / 260) % 2 === 0) ? 1 : 4;
    const arm = 12;

    ctx.save();
    ctx.lineCap = 'square';

    const drawCorners = (color, width) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(px + inset, py + inset + arm);
      ctx.lineTo(px + inset, py + inset);
      ctx.lineTo(px + inset + arm, py + inset);
      ctx.moveTo(px + TILE_SIZE - inset - arm, py + inset);
      ctx.lineTo(px + TILE_SIZE - inset, py + inset);
      ctx.lineTo(px + TILE_SIZE - inset, py + inset + arm);
      ctx.moveTo(px + TILE_SIZE - inset, py + TILE_SIZE - inset - arm);
      ctx.lineTo(px + TILE_SIZE - inset, py + TILE_SIZE - inset);
      ctx.lineTo(px + TILE_SIZE - inset - arm, py + TILE_SIZE - inset);
      ctx.moveTo(px + inset + arm, py + TILE_SIZE - inset);
      ctx.lineTo(px + inset, py + TILE_SIZE - inset);
      ctx.lineTo(px + inset, py + TILE_SIZE - inset - arm);
      ctx.stroke();
    };

    drawCorners('#2a1604', 6);
    drawCorners('#ffe46b', 3);
    ctx.restore();
  }
}
