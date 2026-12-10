/**
 * Hope Town / 希望镇 — FE7-Style Tactical Enemy AI
 *
 * Supports:
 * - 'guard': Bosses & bridge/gate defenders hold their post unless a player enters strike range.
 * - 'aggressive': Evaluates every reachable (tile, target) strike using lib/combat.js forecast,
 *   prioritizing lethal finishes, weapon-triangle advantages, safe range-2 pokes, and forest/gate cover;
 *   if no target is in range, advances smoothly along terrain-aware Dijkstra paths.
 */

import { calcCombatForecast } from '../../lib/combat.js?v=20261210c';
import { TERRAINS } from '../data/terrains.js?v=20261210c';
import {
  computeMoveAndAttackRange,
  computeGlobalPathToward,
  getAttackableTargetsFrom,
  getLivingUnits,
  manhattan,
  reconstructPath,
  tileKey
} from './grid.js?v=20261210c';

export function decideEnemyAction(enemy, map, units) {
  const players = getLivingUnits(units).filter(u => u.faction === 'player');
  if (players.length === 0) {
    return { type: 'wait', dest: { x: enemy.x, y: enemy.y }, path: [{ x: enemy.x, y: enemy.y }] };
  }

  const { reachable } = computeMoveAndAttackRange(enemy, map, units);

  // Guard AI (Bosses / Chokepoint defenders): prefer holding their exact tile if they can attack from it,
  // or stay on guard if no one is within strike range (bosses never leave Gatehouse!).
  const candidateNodes = [];
  if (enemy.aiMode === 'guard' && enemy.isBoss) {
    const home = reachable.get(tileKey(enemy.x, enemy.y));
    if (home) candidateNodes.push(home);
  } else {
    for (const node of reachable.values()) {
      if (node.canStop) candidateNodes.push(node);
    }
  }

  let bestAttack = null;
  let bestScore = -Infinity;

  for (const node of candidateNodes) {
    const targets = getAttackableTargetsFrom(enemy, node.x, node.y, units);
    if (targets.length === 0) continue;

    const myTerrain = TERRAINS[map.tiles[node.y][node.x]] || TERRAINS.plain;

    for (const target of targets) {
      const targetTerrain = TERRAINS[map.tiles[target.y][target.x]] || TERRAINS.plain;
      const dist = manhattan(node.x, node.y, target.x, target.y);
      const forecast = calcCombatForecast(enemy, target, myTerrain, targetTerrain, dist);

      if (!forecast.attacker.canAttack) continue;

      const expectedDmg = forecast.attacker.dmg * forecast.attacker.hitsCount * (forecast.attacker.hit / 100);
      const expectedTaken = forecast.defender.canCounter
        ? forecast.defender.dmg * forecast.defender.hitsCount * (forecast.defender.hit / 100)
        : 0;

      let score = expectedDmg * 3.2 - expectedTaken * 1.45;

      // Lethal kill bonus
      if (forecast.defender.projectedHp <= 0 && forecast.attacker.hit >= 45) {
        score += 55;
        if (target.relicHolder || target.isLead) score += 25;
      }

      // Avoid suicidal attacks unless dealing major damage
      if (forecast.attacker.projectedHp <= 0) {
        score -= 22;
      }

      // Free ranged / no-counter poke bonus
      if (!forecast.defender.canCounter) {
        score += 18;
      }

      // Weapon triangle & terrain advantage
      score += forecast.attacker.triangle.advantage * 8;
      score += (myTerrain.def * 3) + (myTerrain.avo * 0.25);

      // Guard units strongly prefer staying close to their post
      if (enemy.aiMode === 'guard') {
        score -= node.cost * 3.5;
      }

      if (score > bestScore) {
        bestScore = score;
        bestAttack = {
          type: 'attack',
          dest: { x: node.x, y: node.y },
          path: reconstructPath(reachable, node.x, node.y),
          target
        };
      }
    }
  }

  if (bestAttack) {
    return bestAttack;
  }

  // Guard mode holds position when nobody is in strike range
  if (enemy.aiMode === 'guard') {
    return {
      type: 'wait',
      dest: { x: enemy.x, y: enemy.y },
      path: [{ x: enemy.x, y: enemy.y }]
    };
  }

  // Aggressive advance: pick closest player (with slight bias toward low-HP or lead targets)
  let chosenTarget = players[0];
  let bestTargetMetric = Infinity;
  for (const p of players) {
    const d = manhattan(enemy.x, enemy.y, p.x, p.y);
    const metric = d - (p.hp < p.maxHp * 0.5 ? 1.5 : 0);
    if (metric < bestTargetMetric) {
      bestTargetMetric = metric;
      chosenTarget = p;
    }
  }

  // Follow multi-turn shortest path around mountains/rivers, stopping at the farthest reachable stoppable tile
  const globalPath = computeGlobalPathToward(enemy, chosenTarget.x, chosenTarget.y, map, units);
  let bestTile = { x: enemy.x, y: enemy.y };
  let bestApproachScore = -Infinity;

  // Prefer tiles along globalPath that are reachable & stoppable
  for (let i = globalPath.length - 1; i >= 0; i--) {
    const step = globalPath[i];
    const node = reachable.get(tileKey(step.x, step.y));
    if (node && node.canStop) {
      bestTile = { x: node.x, y: node.y };
      bestApproachScore = 1000;
      break;
    }
  }

  // Fallback: pick reachable tile minimizing distance to chosenTarget + terrain cover tiebreaker
  if (bestApproachScore < 0) {
    for (const node of reachable.values()) {
      if (!node.canStop) continue;
      const dist = manhattan(node.x, node.y, chosenTarget.x, chosenTarget.y);
      const t = TERRAINS[map.tiles[node.y][node.x]] || TERRAINS.plain;
      const score = -dist * 10 + t.def * 2 + t.avo * 0.1;
      if (score > bestApproachScore) {
        bestApproachScore = score;
        bestTile = { x: node.x, y: node.y };
      }
    }
  }

  return {
    type: 'move',
    dest: bestTile,
    path: reconstructPath(reachable, bestTile.x, bestTile.y)
  };
}
