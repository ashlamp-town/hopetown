import {canStrike} from '../../lib/magic.js?v=light1';
/**
 * Hope Town / 希望镇 — Grid Movement, Pathfinding & Threat Range Engine
 *
 * Rules from Section 4:
 * - Terrain costs differ by class moveType (infantry / armor / cavalry)
 * - Armor & Cavalry cannot enter Mountains
 * - Units cannot overlap
 * - Allies can pass through allies (but cannot stop on an ally's tile)
 * - Enemies block passage
 */

import { getMoveCost } from '../data/terrains.js?v=20261223s';
import { getEffectiveStats } from '../../lib/combat.js?v=light1';

export const DIRS = [
  { dx: 0, dy: -1 },
  { dx: 1, dy: 0 },
  { dx: 0, dy: 1 },
  { dx: -1, dy: 0 }
];

export function tileKey(x, y) {
  return `${x},${y}`;
}

export function manhattan(ax, ay, bx, by) {
  return Math.abs(ax - bx) + Math.abs(ay - by);
}

export function isInBounds(x, y, map) {
  return x >= 0 && y >= 0 && x < map.cols && y < map.rows;
}

export function getLivingUnits(units) {
  return units.filter(u => !u.retreated && !u.escaped && u.hp > 0);
}

export function getUnitAt(units, x, y) {
  return units.find(u => !u.retreated && !u.escaped && u.hp > 0 && u.x === x && u.y === y) || null;
}

/**
 * Compute Dijkstra reachable tiles and union of attackable tiles for a unit.
 */
export function computeMoveAndAttackRange(unit, map, units) {
  const stats = getEffectiveStats(unit);
  const maxMov = stats.mov;
  const moveType = unit.moveType || 'infantry';

  const occupiedByAlly = new Set();
  const occupiedByEnemy = new Set();

  for (const other of getLivingUnits(units)) {
    if (other.id === unit.id) continue;
    const key = tileKey(other.x, other.y);
    if (other.faction === unit.faction) occupiedByAlly.add(key);
    else occupiedByEnemy.add(key);
  }

  // Dijkstra priority queue (small grid, sorted array is instant)
  const bestCost = new Map();
  const parentMap = new Map();
  const startKey = tileKey(unit.x, unit.y);
  bestCost.set(startKey, 0);

  const queue = [{ x: unit.x, y: unit.y, cost: 0 }];

  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift();
    const curKey = tileKey(cur.x, cur.y);
    if (cur.cost > (bestCost.get(curKey) ?? Infinity)) continue;

    for (const d of DIRS) {
      const nx = cur.x + d.dx;
      const ny = cur.y + d.dy;
      if (!isInBounds(nx, ny, map)) continue;

      const nKey = tileKey(nx, ny);
      if (occupiedByEnemy.has(nKey)) continue; // Enemies block movement

      const terrainId = map.tiles[ny][nx];
      const stepCost = getMoveCost(terrainId, moveType);
      if (stepCost == null) continue; // Impassable for this moveType

      const nextCost = cur.cost + stepCost;
      if (nextCost > maxMov) continue;

      if (nextCost < (bestCost.get(nKey) ?? Infinity)) {
        bestCost.set(nKey, nextCost);
        parentMap.set(nKey, curKey);
        queue.push({ x: nx, y: ny, cost: nextCost });
      }
    }
  }

  const reachable = new Map();
  for (const [key, cost] of bestCost.entries()) {
    const [x, y] = key.split(',').map(Number);
    const canStop = !occupiedByAlly.has(key);
    reachable.set(key, {
      x,
      y,
      cost,
      parent: parentMap.get(key) || null,
      canStop
    });
  }

  // Union of attackable tiles from every stoppable tile (only if weapon has uses left)
  const attackable = new Set();
  const weapon = unit.weapon;
  if (canStrike(unit,weapon) && (weapon.uses == null || weapon.uses > 0)) {
    const minR = weapon.minRange ?? 1;
    const maxR = weapon.maxRange ?? 1;

    for (const node of reachable.values()) {
      if (!node.canStop) continue;
      for (let dy = -maxR; dy <= maxR; dy++) {
        for (let dx = -maxR; dx <= maxR; dx++) {
          const dist = Math.abs(dx) + Math.abs(dy);
          if (dist < minR || dist > maxR) continue;
          const ax = node.x + dx;
          const ay = node.y + dy;
          if (!isInBounds(ax, ay, map)) continue;
          attackable.add(tileKey(ax, ay));
        }
      }
    }
  }

  return { reachable, attackable };
}

/**
 * Reconstruct shortest path from unit's origin to (targetX, targetY) using Dijkstra parents.
 */
export function reconstructPath(reachable, targetX, targetY) {
  const endKey = tileKey(targetX, targetY);
  if (!reachable.has(endKey)) return [];
  const path = [];
  let curKey = endKey;
  while (curKey) {
    const node = reachable.get(curKey);
    if (!node) break;
    path.push({ x: node.x, y: node.y });
    curKey = node.parent;
  }
  path.reverse();
  return path;
}

/**
 * FE7-style interactive arrow path updater:
 * If the hovered tile extends the player's current traced path within move budget,
 * append it (or trim back if backtracking). Otherwise rebuild via shortest path!
 */
export function updatePreviewPath(unit, reachable, hoverX, hoverY, currentPath, map, units) {
  const hKey = tileKey(hoverX, hoverY);
  const targetNode = reachable.get(hKey);
  if (!targetNode || !targetNode.canStop) return [];

  if (hoverX === unit.x && hoverY === unit.y) {
    return [{ x: unit.x, y: unit.y }];
  }

  if (currentPath && currentPath.length > 0 && currentPath[0].x === unit.x && currentPath[0].y === unit.y) {
    // Check if backtracking to an earlier tile in currentPath
    const existingIdx = currentPath.findIndex(p => p.x === hoverX && p.y === hoverY);
    if (existingIdx >= 0) {
      return currentPath.slice(0, existingIdx + 1);
    }

    // Check if directly adjacent to the tail of currentPath
    const tail = currentPath[currentPath.length - 1];
    if (manhattan(tail.x, tail.y, hoverX, hoverY) === 1) {
      const candidate = [...currentPath, { x: hoverX, y: hoverY }];
      if (isPathValidWithinMov(unit, candidate, map, units)) {
        return candidate;
      }
    }
  }

  return reconstructPath(reachable, hoverX, hoverY);
}

function isPathValidWithinMov(unit, path, map, units) {
  const maxMov = getEffectiveStats(unit).mov;
  const moveType = unit.moveType || 'infantry';
  let total = 0;

  for (let i = 1; i < path.length; i++) {
    const step = path[i];
    const blocker = getUnitAt(units, step.x, step.y);
    if (blocker && blocker.faction !== unit.faction) return false;
    const cost = getMoveCost(map.tiles[step.y][step.x], moveType);
    if (cost == null) return false;
    total += cost;
    if (total > maxMov) return false;
  }
  return true;
}

/**
 * Find all attackable hostile targets from tile (x, y).
 */
export function getAttackableTargetsFrom(unit, x, y, units) {
  const weapon = unit.weapon;
  if (!canStrike(unit,weapon) || (weapon.uses != null && weapon.uses <= 0)) return [];
  const minR = weapon.minRange ?? 1;
  const maxR = weapon.maxRange ?? 1;

  return getLivingUnits(units).filter(other => {
    if (other.faction === unit.faction) return false;
    const dist = manhattan(x, y, other.x, other.y);
    return dist >= minR && dist <= maxR;
  });
}

/**
 * Compute global Enemy Danger Zone (union of all living enemies' attackable tiles).
 */
export function computeEnemyDangerZone(map, units) {
  const danger = new Set();
  for (const enemy of getLivingUnits(units)) {
    if (enemy.faction !== 'enemy') continue;
    const { attackable } = computeMoveAndAttackRange(enemy, map, units);
    for (const k of attackable) danger.add(k);
  }
  return danger;
}

/**
 * Multi-turn Dijkstra distance map toward a goal tile (ignoring movement limit),
 * used by aggressive Enemy AI to close distance intelligently around rivers/mountains.
 */
export function computeGlobalPathToward(unit, goalX, goalY, map, units) {
  const moveType = unit.moveType || 'infantry';
  const startKey = tileKey(unit.x, unit.y);
  const distMap = new Map([[startKey, 0]]);
  const parentMap = new Map();
  const queue = [{ x: unit.x, y: unit.y, cost: 0 }];

  const hostileSet = new Set();
  for (const u of getLivingUnits(units)) {
    if (u.faction !== unit.faction && !(u.x === goalX && u.y === goalY)) {
      hostileSet.add(tileKey(u.x, u.y));
    }
  }

  let bestApproachKey = startKey;
  let bestApproachDist = manhattan(unit.x, unit.y, goalX, goalY);

  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift();
    const curKey = tileKey(cur.x, cur.y);
    if (cur.cost > (distMap.get(curKey) ?? Infinity)) continue;

    const dToGoal = manhattan(cur.x, cur.y, goalX, goalY);
    if (dToGoal < bestApproachDist) {
      bestApproachDist = dToGoal;
      bestApproachKey = curKey;
    }
    if (cur.x === goalX && cur.y === goalY) {
      bestApproachKey = curKey;
      break;
    }

    for (const d of DIRS) {
      const nx = cur.x + d.dx;
      const ny = cur.y + d.dy;
      if (!isInBounds(nx, ny, map)) continue;
      const nKey = tileKey(nx, ny);
      if (hostileSet.has(nKey)) continue;

      const stepCost = getMoveCost(map.tiles[ny][nx], moveType);
      if (stepCost == null) continue;

      const nextCost = cur.cost + stepCost;
      if (nextCost < (distMap.get(nKey) ?? Infinity)) {
        distMap.set(nKey, nextCost);
        parentMap.set(nKey, curKey);
        queue.push({ x: nx, y: ny, cost: nextCost });
      }
    }
  }

  const fullPath = [];
  let k = bestApproachKey;
  while (k) {
    const [x, y] = k.split(',').map(Number);
    fullPath.push({ x, y });
    k = parentMap.get(k);
  }
  fullPath.reverse();
  return fullPath;
}
