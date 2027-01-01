/**
 * Hope Town / 希望镇 — Main Tactics Controller
 *
 * Implements the full GBA Tactics loop:
 * South Gate Hub -> Squad Selection (up to 6) -> Battle Deployment -> Opening Narrative ->
 * Player Phase (Select -> Range Preview -> Path Arrow -> Move -> Action Menu [Attack/Item/Wait]
 *   -> Battle Forecast -> Side-view Cut-in OR Fast Map Clash -> Undo Move) ->
 * Enemy Phase (Reinforcements -> AI decision -> Smooth march -> Combat) -> Gatehouse Heal -> Victory / Defeat.
 */

import {
  applyCombatResult,
  calcAttackSpeed,
  calcCombatForecast,
  getEffectiveStats,
  resolveCombat
} from '../lib/combat.js?v=light1';
import { getLang, pickText, STRINGS, t, toggleLang } from './i18n.js?v=20261230a';
import { getMoveCost, TERRAINS } from './data/terrains.js?v=20261223s';
import { CLASS_MOVE, ENEMY_TEMPLATES, HERO_TEMPLATES } from './data/units.js?v=light1';
import { listenForGameParty, readSavedGameParty, templateIdForClass } from './nft-roster.js?v=light1';
import {
  beginBattleObservation,
  createDurabilityLedger,
  durabilityWriteback,
  observeUnits,
  recordRosterBaseline
} from './durability-ledger.js?v=light1';
import {
  buildLoadout,
  groupRosterByClass,
  mainGameWeapon,
  nftCanUseWeapon,
  nftDeployBlock,
  nftEquippedEntry,
  nftPackEntries,
  syncActiveLoadoutUses
} from './nft-loadout.js?v=light1';
import { createSouthHero, createSouthEnemy, seededEnemySpec, equipSouthWeapon, promotionName, promotionLabel, forecastCrit } from './south-combat.js?v=light1';
import {heal, recovery, supportOrder, deployedIds} from './engine/cleric.js?v=light1';
import { makeAtlas } from './atlas.js?v=legion1';
import { createLegion, askOrders, orderError } from './legion.js?v=ops1';
import { weatherMap, weatherUnit, weatherNames, thresholds, visibleInMist } from './legion-rules.js';
import { parseMapGrid, SOUTH_GATE_MAPS, SOUTH_GATE_TIERS } from './data/maps.js?v=light1';
import {
  computeEnemyDangerZone,
  computeMoveAndAttackRange,
  getAttackableTargetsFrom,
  getLivingUnits,
  getUnitAt,
  isInBounds,
  manhattan,
  reconstructPath,
  tileKey,
  updatePreviewPath
} from './engine/grid.js?v=light1';
import { decideEnemyAction } from './engine/ai.js?v=light1';
import { sound } from './engine/audio.js?v=20270101music2';
import { MapRenderer } from './render/mapRenderer.js?v=legionlight1';
import { fullPlayback, savePlayback, campaignLandscape } from './render/playback.js?v=20261223s';
import { BattleScenePlayer } from './render/battleScene.js?v=20270101music2';

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ==================== GLOBAL APP STATE ====================
const appState = {
  screen: 'town', // 'town' | 'battle'
  activeTier: 1,  // 1 | 2 | 3 | 0 (all 9)
  clearedMaps: new Set(),
  selectedSquads: SOUTH_GATE_MAPS.reduce((acc, m) => { acc[m.id] = []; return acc; }, {}),
  nftWallet: {
    account: null,
    status: 'disconnected',
    list: []
  },
  // Deployment-screen weapon choice per NFT (loadout key). Tactics session only; never written back.
  nftEquipChoice: {},
  fullAnimations: fullPlayback(),

  // Active Battle State
  mapDef: null,
  map: null,
  units: [],
  turn: 1,
  phase: 'player', // 'player' | 'enemy'
  mode: 'idle',    // 'idle' | 'move_select' | 'action_menu' | 'target_select' | 'forecast' | 'busy' | 'ended'
  cursor: { x: 0, y: 0 },
  selectedUnit: null,
  originPos: null,
  moveRange: null,
  attackRange: null,
  previewPath: [],
  targetSet: null,
  pendingTarget: null,
  showDangerZone: false,
  dangerZone: new Set(),
  foesDefeated: 0,
  alliesRetreated: 0,
  toastTimer: null
};

const canvas = document.getElementById('map-canvas');
const renderer = new MapRenderer(canvas);
const battlePlayer = new BattleScenePlayer(
  document.getElementById('battle-overlay'),
  document.getElementById('battle-canvas')
);

// ==================== HOPE TOWN HUB RENDERING (SOUTH GATE NFT) ====================
const CLASS_LABEL_KEY = {
  sword: 'classSword',
  archer: 'classArcher',
  armor: 'classArmor',
  cavalier: 'classCavalier',
  thief: 'classThief',
  priest: 'classPriest',
  fighter: 'classFighter'
};

function nftClassLabel(classKey) {
  return t(CLASS_LABEL_KEY[classKey] || 'classSword');
}

function nftClassLabelFor(lang, classKey, promoted) {
  const name = promotionName(classKey, promoted, lang);
  if (name) return name;
  if(classKey==='priest' && promoted)return lang==='zh'?'主教':'Bishop';
  const key = CLASS_LABEL_KEY[classKey] || 'classSword';
  const table = STRINGS[lang] || STRINGS.zh;
  return table[key] || classKey;
}

function nftDisplayName(nft) {
  return {
    zh: `${nftClassLabelFor('zh', nft.classKey, nft.promoted)} #${nft.tokenId}`,
    en: `${nftClassLabelFor('en', nft.classKey, nft.promoted)} #${nft.tokenId}`
  };
}

function ownedNftIds() {
  return new Set((appState.nftWallet.list || []).map(n => n.tokenId));
}

function nftByTokenId(tokenId) {
  return (appState.nftWallet.list || []).find(n => n.tokenId === tokenId) || null;
}

function deployBlock(nft,stage){
  if(nft && (legion.read()?.used.includes(nft.tokenId)||spentIds.has(nft.tokenId)))return 'spent';
  if(nft && (legion.read()?.wounds?.[nft.tokenId]||nft.hp===1))return 'wounded';
  return nftDeployBlock(nft,stage);
}
function selectedNftIds(mapId) {
  const owned = ownedNftIds();
  const mapDef = SOUTH_GATE_MAPS.find(m => m.id === mapId);
  const cur = appState.selectedSquads[mapId] || [];
  return cur
    .filter(id => owned.has(id))
    .filter(id => !deployBlock(nftByTokenId(id), mapDef))
    .slice(0, 6);
}

function renderNftWalletBar() {
  const bar = document.getElementById('nft-wallet-bar');
  if (!bar) return;
  const count = (appState.nftWallet.list || []).length;
  const status = count
    ? t('nftReady').replace('{n}', String(count))
    : t('nftFromGame');
  bar.innerHTML = `<div class="nft-wallet-status">${status}</div>`;
}

// Durability lost in tactics battles, per NFT weapon slot; reported to the main game on exit.
const durabilityLedger = createDurabilityLedger();

function currentDurabilityWriteback() {
  try {
    (appState.units || []).forEach(unit => syncActiveLoadoutUses(unit));
    return durabilityWriteback(durabilityLedger, appState.units);
  } catch (e) {
    return [];
  }
}

// Mirror of the writeback in localStorage (Audit #10: per-account bucket v2).
import {victorySixths} from '../lib/merit.js';
import {rng as seedRng, mixSeed} from '../lib/seed-rng.js?v=light1';
import { practice } from './nft-roster.js?v=light1';
const PENDING_DURABILITY_KEY = practice ? 'hopetown-offline-durability-v1' : 'hopetown-tactics-durability-pending-v1';
let tacticsExitSent = false;

function currentLedgerAddress() {
  if (practice) return "";
  try {
    const raw = localStorage.getItem('ashlamp-authority-session-v1');
    const row = raw ? JSON.parse(raw) : null;
    return row && row.address ? String(row.address).toLowerCase() : '';
  } catch (e) {
    return '';
  }
}

function pendingRowKey(row) {
  const slot = row.slot === 'pack' ? 'pack' : 'equipped';
  const which = row.rowId != null ? 'r' + row.rowId : 'i' + (row.packIndex ?? '');
  return [row.tokenId, slot, which, row.weaponId].join('|');
}

function savePendingDurability() {
  if (tacticsExitSent) return;
  try {
    const rows = currentDurabilityWriteback();
    if (!rows.length) return;
    const address = currentLedgerAddress();
    let prev = null;
    try { prev = JSON.parse(localStorage.getItem(PENDING_DURABILITY_KEY) || 'null'); } catch (e) { prev = null; }
    const accounts = {};
    if (prev && prev.accounts && typeof prev.accounts === 'object') {
      Object.keys(prev.accounts).forEach(k => {
        const bucket = prev.accounts[k];
        if (bucket && Array.isArray(bucket.rows) && bucket.rows.length) {
          accounts[String(k).toLowerCase()] = { address: String(k).toLowerCase(), savedAt: bucket.savedAt || 0, rows: bucket.rows };
        }
      });
    } else if (prev && Array.isArray(prev.rows) && prev.rows.length) {
      const legacyAddr = String(prev.address || '').toLowerCase();
      accounts[legacyAddr] = { address: legacyAddr, savedAt: prev.savedAt || 0, rows: prev.rows };
    }
    const merged = new Map();
    const mine = accounts[address];
    if (mine) mine.rows.forEach(r => { if (r && typeof r === 'object') merged.set(pendingRowKey(r), r); });
    rows.forEach(r => {
      const k = pendingRowKey(r);
      const old = merged.get(k);
      if (!old || !(Number(old.uses) <= Number(r.uses))) merged.set(k, r);
    });
    accounts[address] = { address, savedAt: Date.now(), rows: Array.from(merged.values()) };
    localStorage.setItem(PENDING_DURABILITY_KEY, JSON.stringify({ v: 2, accounts }));
  } catch (e) {}
}

window.addEventListener('pagehide', savePendingDurability);
window.addEventListener('beforeunload', savePendingDurability);
setInterval(savePendingDurability, 1500);

// Charge only after confirmation. The live battle uses
// independent HP and remains playable. Closing a preview costs nothing.
const spentIds = new Set();
function commitSortie(){
  if(appState.screen!=='battle'||appState.sortieCommitted)return;
  const ids=deployedIds(appState.units);
  appState.sortieCommitted=true;
  appState.award=(legion.read()?.awards?.[appState.mapDef.order-1]*ids.length||victorySixths(appState.mapDef.order,ids.length))/6;
  for(const id of ids){
    spentIds.add(id);
    const nft=nftByTokenId(id);
    if(nft)nft.hp=1;
  }
  if(window.parent!==window)window.parent.postMessage({type:'hopetown-campaign-spent',ids,stage:appState.mapDef.order},location.origin);
}
function exitToSouthGateMap(church=false) {
  const durability = currentDurabilityWriteback();
  savePendingDurability();
  tacticsExitSent = true;
  try {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'hopetown-tactics-exit', durability, church:church===true }, location.origin);
      return;
    }
  } catch (e) {}
  showTownScreen();
}

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function weaponLabel(id) {
  const base = mainGameWeapon(id);
  return base ? pickText(base.name) : t('nftUnequipped');
}

/** Loadout key chosen on the deployment screen for this NFT (defaults to its equipped weapon). */
function chosenLoadoutKey(nft) {
  const loadout = buildLoadout(nft);
  const chosen = appState.nftEquipChoice[nft.tokenId];
  if (chosen && loadout.some(e => e.key === chosen && (e.source === 'equipped' || nftCanUseWeapon(nft.classKey, !!nft.promoted, e.id)))) {
    return chosen;
  }
  const equipped = loadout.find(e => e.source === 'equipped');
  return equipped ? equipped.key : null;
}

function loadoutEntryText(entry) {
  return `${weaponLabel(entry.id)} ${entry.uses}/${entry.maxUses}`;
}

function renderNftCard(nft, mapDef, squad) {
  const templateId = templateIdForClass(nft.classKey);
  const h = HERO_TEMPLATES[templateId];
  const portrait = h ? h.portrait : '';
  const block = deployBlock(nft, mapDef);
  const active = squad.includes(nft.tokenId);
  const loadout = buildLoadout(nft);
  const activeKey = chosenLoadoutKey(nft);
  const activeEntry = loadout.find(e => e.key === activeKey) || null;
  const pack = nftPackEntries(nft);
  const equipped = nftEquippedEntry(nft);
  const blockTag = (block==='spent'||block==='wounded') ? '<span class="nft-block-tag downed">'+(getLang()==='zh'?(block==='spent'?'今日已出征':'待治疗'):(block==='spent'?'Deployed':'Wounded'))+'</span>' : block === 'downed'
    ? `<span class="nft-block-tag downed">${t('nftDowned')}</span>`
    : (block === 'unpromoted' ? `<span class="nft-block-tag unpromoted">${t('nftNotPromoted')}</span>` : (block === 'hungry' ? `<span class="nft-block-tag hungry">${t('nftHungry')}</span>` : ''));
  const passive = promotionLabel(nft.classKey, nft.promoted, getLang());
  const promoTag = nft.promoted ? `<span class="nft-promo-tag">✦ ${passive || t('promotedBadge')}</span>` : '';
  const lv = nft.level != null ? `${t('lvShort')}.${nft.level}` : '';
  const hpText = nft.maxHp != null ? `HP ${nft.hp != null ? Math.max(0, nft.hp) : nft.maxHp}/${nft.maxHp}` : '';
  const equipList = pack.length > 0
    ? `<div class="nft-equip-list">
        <span class="nft-equip-title">${t('nftEquipForBattle')}</span>
        ${loadout.map(entry => {
          const usable = entry.source === 'equipped' || nftCanUseWeapon(nft.classKey, !!nft.promoted, entry.id);
          const isActive = entry.key === activeKey;
          const src = entry.source === 'equipped' ? t('nftEquippedTag') : t('nftPackTag');
          return `<button type="button" class="nft-equip-btn ${isActive ? 'active' : ''}" data-nft="${escapeHtml(nft.tokenId)}" data-loadout="${entry.key}" ${usable ? '' : 'disabled'} title="${usable ? '' : escapeHtml(t('nftWeaponLocked'))}">
            <span class="nft-equip-src">${src}</span> ${escapeHtml(weaponLabel(entry.id))} <small>${entry.uses}/${entry.maxUses}</small>${usable ? '' : ` <small class="nft-locked">${t('nftWeaponLocked')}</small>`}
          </button>`;
        }).join('')}
      </div>`
    : '';
  return `<div class="nft-card-wrap ${active ? 'selected' : ''} ${block ? 'blocked' : ''}">
    <button type="button" class="nft-card ${active ? 'selected' : ''}" data-map="${mapDef.id}" data-nft="${escapeHtml(nft.tokenId)}" ${block && !active ? 'aria-disabled="true"' : ''}>
      <img src="${portrait}" alt="" />
      <span class="nft-card-title">#${escapeHtml(nft.tokenId)} <small>${lv}</small></span>
      <span class="nft-card-line">${promoTag}${blockTag}</span>
      <span class="nft-card-line nft-card-weapon">⚔ ${activeEntry ? escapeHtml(loadoutEntryText(activeEntry)) : t('nftUnequipped')}${activeEntry && equipped && activeEntry.key !== equipped.key ? ` <small>(${t('nftPackTag')})</small>` : ''}</span>
      <span class="nft-card-line nft-card-pack">🎒 ${t('nftPackLabel')} ${pack.length}${hpText ? ` · ${hpText}` : ''}</span>
    </button>
    ${equipList}
  </div>`;
}

function renderNftClassColumns(roster, mapDef, squad) {
  const cols = groupRosterByClass(roster);
  return `<div class="nft-class-columns">${cols.map(col => {
    const inSquad = col.nfts.filter(n => squad.includes(n.tokenId)).length;
    return `<div class="nft-class-col" data-class="${col.classKey}">
      <div class="nft-class-col-head"><span>${nftClassLabel(col.classKey)}</span><small>${inSquad}/${col.nfts.length}</small></div>
      <div class="nft-class-col-body">
        ${col.nfts.length ? col.nfts.map(nft => renderNftCard(nft, mapDef, squad)).join('') : `<div class="nft-class-empty">${t('nftClassEmpty')}</div>`}
      </div>
    </div>`;
  }).join('')}</div>`;
}

function renderPlaybackButton(id) {
  const btn = document.getElementById(id);
  if (!btn) return;
  btn.textContent = appState.fullAnimations ? t('btnAnimFull') : t('btnAnimFast');
  btn.setAttribute('aria-pressed', String(appState.fullAnimations));
}

let focusStage=null;
const atlasRoot=document.getElementById('atlas');
function prepareStage(m){
  sound.unlock();
  sound.uiSelect();
  focusStage=m;
  appState.activeTier=0;
  atlasRoot.classList.add('hidden');
  document.querySelectorAll('.town-header,.town-body').forEach(el=>el.inert=false);
  renderTownHub();
  document.querySelector('.town-body').scrollTop=0;
}
function knownThreats(map,units){
  const seen=appState.mapDef?.weather===3
    ? units.filter(u=>u.faction!=='enemy'||visibleInMist(units,u.x,u.y)) : units;
  return computeEnemyDangerZone(map,seen);
}
function knownUnit(x,y){
  if(appState.mapDef?.weather===3&&!visibleInMist(appState.units,x,y))return null;
  return getUnitAt(appState.units,x,y);
}
function showIntel(stage){
  const zh=getLang()==='zh',s=legion.read();
  if(stage<=5)return (zh?'日常讨伐 · 免战 Lv.':'Patrol · Dispatch Lv.')+(s?.thresholds||thresholds)[stage-1]+
    (s?.cleared.includes(stage)?' ✓':zh?' · 需首通':' · Clear first');
  if(!s)return zh?'精锐远征 · 手动出征':'Elite · Manual only';
  const w=weatherNames[s.weather];
  return (zh?'精锐远征 · 令 ':'Expedition · Orders ')+s.tickets+'/'+(s.orders?.cap??3)+' · '+w[zh?0:1]+' · '+w[zh?2:3];
}
let lastOrderDay;
const legion=createLegion({lang:getLang,party:()=>appState.nftWallet.list,changed:s=>{
  if(lastOrderDay && s.day!==lastOrderDay)spentIds.clear();
  lastOrderDay=s.day;
  for(const stage of s.cleared)appState.clearedMaps.add(SOUTH_GATE_MAPS[stage-1].id);
  if(!atlasRoot.classList.contains('hidden'))openAtlas.refresh();
  document.querySelectorAll('[data-order]').forEach(e=>e.textContent=showIntel(Number(e.dataset.order)));
  if(appState.screen==='town')renderTownHub();
}});
function refreshOrders(){
  if(window.parent!==window) askOrders().then(legion.sync).catch(()=>{});
}
const openAtlas=makeAtlas({
  dispatch:legion.show,intel:showIntel,weather:()=>legion.read()?.weather,
  sound,cleared:appState.clearedMaps,exit:exitToSouthGateMap,language:toggleLang,
  choose:prepareStage,list:()=>prepareStage(null)
});
window.addEventListener('keydown',e=>{
  if(legion.open()||appState.screen!=='town'||e.key!=='Escape')return;
  if(atlasRoot.classList.contains('hidden'))openAtlas(focusStage);
  else exitToSouthGateMap();
});
function renderTownHub() {
  renderPlaybackButton('hub-anim-btn');
  const backSouth = document.getElementById('hub-back-south-btn');
  if (backSouth) backSouth.textContent = t('backToSouthGate');
  document.getElementById('hub-title').textContent = t('gameTitle');
  document.getElementById('hub-subtitle').textContent = t('gameSubTitle');
  document.getElementById('hub-lang-btn').textContent = t('langSwitch');
  document.getElementById('hub-mute-btn').textContent = sound.muted ? t('btnMuted') : t('btnMute');
  document.getElementById('south-title').textContent = t('southGateTitle');

  // Render compact 3-tier selector inside the single South Gate frame header
  const tierBar = document.getElementById('south-tier-bar');
  if (tierBar) {
    tierBar.classList.toggle('hidden',!!focusStage);
    const tierBtns = SOUTH_GATE_TIERS.map(tier =>
      `<button type="button" class="tier-pill ${appState.activeTier === tier.id ? 'active' : ''}" data-tier="${tier.id}">${pickText(tier.name)}</button>`
    ).join('') +
      `<button type="button" class="tier-pill ${appState.activeTier === 0 ? 'active' : ''}" data-tier="0">${t('allStagesTab')}</button>`;
    tierBar.innerHTML = tierBtns;
    tierBar.querySelectorAll('.tier-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        sound.unlock();
        sound.uiCursor();
        appState.activeTier = Number(btn.dataset.tier);
        renderTownHub();
      });
    });
  }

  renderNftWalletBar();

  const roster = appState.nftWallet.list || [];
  const visibleMaps = focusStage ? [focusStage] : appState.activeTier === 0
    ? SOUTH_GATE_MAPS
    : SOUTH_GATE_MAPS.filter(m => m.tier === appState.activeTier);

  const southCards = document.getElementById('south-cards');
  southCards.innerHTML = visibleMaps.map(s => {
    const isCleared = appState.clearedMaps.has(s.id);
    const squad = selectedNftIds(s.id);
    const tagHtml = (s.tags || []).map(tg => `<span class="stage-tag">${pickText(tg)}</span>`).join('');
    const rfCount = (s.reinforcements || []).reduce((acc, w) => acc + w.units.length, 0);
    const foeMeta = rfCount > 0
      ? `${s.enemies.length}+${rfCount} ${getLang() === 'zh' ? '名守军' : 'Foes'}`
      : `${s.enemies.length} ${getLang() === 'zh' ? '名守军' : 'Foes'}`;
    return `
    <div class="fe-panel south-card">
      <div class="map-card-top">
        <h3>${pickText(s.name)}</h3>
        <div class="map-badges">
          <span class="badge badge-lv">${t('recLvLabel')} Lv.${s.recLevel}</span>
          <span class="badge badge-faction">${pickText(s.factionBadge)}</span>
          ${s.requiresPromoted ? `<span class="badge badge-bonus">${t('promotedBadge')}</span>` : ''}
          ${isCleared ? `<span class="badge badge-cleared">✓ ${t('clearedBadge')}</span>` : ''}
        </div>
      </div>
      <div class="stage-tags">${tagHtml}</div>
      <p class="map-card-desc">${pickText(s.locationDesc)}</p>
      <div class="map-obj-box"><strong>${t('objectiveLabel')}:</strong> ${pickText(s.objectiveText)}</div>
      <div class="sortie-note">${t('fieldReturn')}</div>
      <div class="south-reward" data-order="${s.order}">${showIntel(s.order)}</div>
      <div class="lead-picker nft-class-picker">
        <span class="lead-picker-label">${t('squadPickerLabel')} (${squad.length}/6):</span>
        ${renderNftClassColumns(roster, s, squad)}
      </div>
      <div class="map-card-foot">
        <span class="map-size-meta">${s.grid[0].length}×${s.grid.length} · ${foeMeta} · ${s.maxTurns} ${t('turnLabel')}</span>
        <button class="fe-btn fe-btn-gold fe-btn-sm south-go-btn" data-map="${s.id}">${t('enterBattle')}</button>
      </div>
    </div>`;
  }).join('');

  southCards.querySelectorAll('.nft-card[data-nft]').forEach(btn => {
    btn.addEventListener('click', () => {
      sound.unlock();
      sound.uiCursor();
      const mapId = btn.dataset.map;
      const tokenId = btn.dataset.nft;
      const mapDef = SOUTH_GATE_MAPS.find(m => m.id === mapId);
      const nft = roster.find(n => n.tokenId === tokenId);
      const cur = selectedNftIds(mapId);
      if (cur.includes(tokenId)) {
        appState.selectedSquads[mapId] = cur.filter(id => id !== tokenId);
      } else {
        const block = deployBlock(nft, mapDef);
        if(block==='spent'||block==='wounded')return showToast(orderError('south_'+block,getLang()==='zh'));
        if (block === 'downed') {
          showToast(t('nftDownedToast'));
          return;
        }
        if (block === 'unpromoted') {
          showToast(t('nftUnpromotedToast'));
          return;
        }
        if (block === 'hungry') {
          showToast(t('nftHungryToast'));
          return;
        }
        if (cur.length < 6) appState.selectedSquads[mapId] = [...cur, tokenId];
      }
      renderTownHub();
    });
  });

  southCards.querySelectorAll('.nft-equip-btn[data-loadout]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      sound.unlock();
      sound.uiSelect();
      appState.nftEquipChoice[btn.dataset.nft] = btn.dataset.loadout;
      renderTownHub();
    });
  });

  southCards.querySelectorAll('.south-go-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      sound.unlock();
      sound.uiSelect();
      const chosen = selectedNftIds(btn.dataset.map);
      if (!chosen.length) {
        showToast(t('nftNeedSelect'));
        return;
      }
      startBattle(btn.dataset.map);
    });
  });
}

let partySelectionPrimed = false;
let campaignSeed = null;
let currentCampaignId = null;

// A victory is local. Only the parent can confirm the corresponding ledger entry.
function renderMeritReceipt(status, amount) {
  const zh = getLang() === 'zh';
  const labels = {
    waiting: zh ? '据点已克，功勋结算中' : 'Stronghold cleared. Merit pending.',
    login: zh ? '战报已保留，请重新登录领取功勋' : 'Sign in again to claim merit.',
    failed: zh ? '功勋未到账，请保留战报并联系管理员' : 'Merit unconfirmed. Keep this battle record for support.',
    paid: t('victorySub') + ' +' + amount
  };
  const sub = document.getElementById('res-sub');
  if (sub && Object.hasOwn(labels, status)) sub.textContent = labels[status] + ' · ' + t('fieldReturn');
}
window.addEventListener('message', event => {
  const data = event.data;
  if (event.origin !== location.origin || event.source !== window.parent || !currentCampaignId ||
      !data || data.type !== 'hopetown-merit-status' || data.campaignId !== currentCampaignId ||
      appState.mode !== 'ended' || (data.status === 'paid' && !Number.isFinite(data.amount))) return;
  renderMeritReceipt(data.status, data.amount);
});
let campaignCombatSeq = 0;
let campaignActionLog = [];
let campaignBeginPending = null;
let formalMeritReady = false;

let pendingCampaignAction = null;

function resetCampaignTracking() {
  pendingCampaignAction = null;
  campaignSeed = null;
  currentCampaignId = null;
  campaignCombatSeq = 0;
  campaignActionLog = [];
  campaignBeginPending = null;
  formalMeritReady = false;
}

function nextCombatRng() {
  if (campaignSeed == null || practice) return Math.random;
  const seq = campaignCombatSeq++;
  return seedRng(mixSeed(campaignSeed, 'combat:' + seq));
}

function recordCampaignAction(action) {
  if (practice || campaignSeed == null) return;
  campaignActionLog.push(action);
}


function applyGameParty(list) {
  appState.nftWallet.list = Array.isArray(list) ? list : [];
  for(const n of appState.nftWallet.list)if(spentIds.has(n.tokenId))n.hp=1;
  recordRosterBaseline(durabilityLedger, appState.nftWallet.list);
  appState.nftWallet.status = 'ready';
  const owned = new Set(appState.nftWallet.list.map(n => n.tokenId));
  SOUTH_GATE_MAPS.forEach(m => {
    if (!appState.selectedSquads[m.id]) appState.selectedSquads[m.id] = [];
  });
  Object.keys(appState.selectedSquads).forEach(mapId => {
    const mapDef = SOUTH_GATE_MAPS.find(m => m.id === mapId);
    const deployable = id => owned.has(id) && !deployBlock(nftByTokenId(id), mapDef);
    const cur = (appState.selectedSquads[mapId] || []).filter(deployable);
    if (!partySelectionPrimed && cur.length === 0) {
      appState.selectedSquads[mapId] = appState.nftWallet.list.filter(n => deployable(n.tokenId)).map(n => n.tokenId).slice(0, 6);
    } else {
      appState.selectedSquads[mapId] = cur;
    }
  });
  if (appState.nftWallet.list.length) partySelectionPrimed = true;
  if (appState.screen === 'town') renderTownHub();
}

function showTownScreen() {
  appState.screen = 'town';
  appState.mode = 'idle';
  document.getElementById('battle-screen').classList.add('hidden');
  document.getElementById('town-screen').classList.remove('hidden');
  document.getElementById('result-modal').classList.add('hidden');
  document.getElementById('unit-modal').classList.add('hidden');
  savePendingDurability();
  renderTownHub();
  openAtlas(appState.mapDef);refreshOrders();
  sound.playBgm('town');
}

// ==================== BATTLE INITIALIZATION ====================
function requestMeritBegin(stage, tokenIds, loadouts) {
  return new Promise((resolve, reject) => {
    if (window.parent === window) {
      resolve({ seed: null, nfts: null });
      return;
    }
    const timer = setTimeout(() => {
      window.removeEventListener('message', onMsg);
      reject(new Error('merit begin timeout'));
    }, 20000);
    function onMsg(ev) {
      const data = ev && ev.data;
      if (!data || typeof data !== 'object') return;
      if (ev.origin && ev.origin !== location.origin) return;
      if(ev.source!==window.parent)return;
      if (data.type === 'hopetown-merit-begun') {
        clearTimeout(timer);
        window.removeEventListener('message', onMsg);
        resolve(data);
      } else if (data.type === 'hopetown-merit-begin-fail') {
        clearTimeout(timer);
        window.removeEventListener('message', onMsg);
        const code=data.error==='begin_failed'?data.message:data.error;
        const known=/^(?:south_|policy_changed|new_day|expedition_empty|rate_limited)/.test(code||'');
        reject(new Error(known?orderError(code,getLang()==='zh'):(data.message || data.error || 'merit begin failed')));
      }
    }
    window.addEventListener('message', onMsg);
    window.parent.postMessage({ type: 'hopetown-merit-begin', day:legion.read()?.day, version:legion.read()?.version,stage, tokenIds, loadouts: loadouts || {} }, location.origin);
  });
}

let confirmingMarch=false;
async function startBattle(mapId) {
  if (confirmingMarch || campaignBeginPending || legion.open()) return;
  let mapDef = SOUTH_GATE_MAPS.find(m => m.id === mapId) || SOUTH_GATE_MAPS[0];
  const map = parseMapGrid(mapDef);
  const units = [];
  const chosenSquad = selectedNftIds(mapDef.id);

  if (!chosenSquad.length) {
    showToast(t('nftNeedSelect'));
    return;
  }

  const hungryChosen = chosenSquad.filter(tokenId => {
    const nft = nftByTokenId(tokenId);
    return nft && nft.hungry === true;
  });
  if (hungryChosen.length) {
    showToast(t('nftHungryToast'));
    return;
  }

  confirmingMarch=true;
  try {
    if(!await legion.confirm(mapDef.order,chosenSquad))return;
  } catch(e){showToast(orderError(e,getLang()==='zh'));return;}
  finally{confirmingMarch=false;}
  resetCampaignTracking();
  let serverNfts = null;
  if (window.parent!==window) {
    try {
      // Deployment-screen weapon choice per character, so the server opens with the same gear.
      const loadouts = {};
      chosenSquad.forEach(tokenId => {
        const nft = nftByTokenId(tokenId);
        const key = nft ? chosenLoadoutKey(nft) : null;
        if (key) loadouts[String(tokenId)] = key;
      });
      campaignBeginPending = requestMeritBegin(mapDef.order, chosenSquad.slice(), loadouts);
      const begun = await campaignBeginPending;
      mapDef=weatherMap(mapDef,begun.weather);
      if(mapDef.order>=6)legion.read().tickets=Math.max(0,legion.read().tickets-1);
      if (begun && begun.seed != null) {
        currentCampaignId = begun.campaignId || null;
        campaignSeed = begun.seed >>> 0;
        campaignCombatSeq = 0;
        campaignActionLog = [];
        formalMeritReady = true;
        if (Array.isArray(begun.nfts) && begun.nfts.length) serverNfts = begun.nfts;
      }
    } catch (err) {
      refreshOrders();
      showToast((err && err.message) ? String(err.message) : 'merit begin failed');
      return;
    } finally {
      campaignBeginPending = null;
    }
  }

  chosenSquad.forEach((tokenId, idx) => {
    const slot = mapDef.playerSlots[idx];
    const localNft = nftByTokenId(tokenId);
    const serverNft = serverNfts ? serverNfts.find(n => String(n.tokenId) === String(tokenId)) : null;
    const nft = serverNft
      ? {
          ...localNft,
          ...serverNft,
          classKey: serverNft.classKey || serverNft.classId || localNft.classKey,
          tokenId: String(tokenId)
        }
      : localNft;
    const templateId = nft ? templateIdForClass(nft.classKey) : null;
    const tpl = templateId ? HERO_TEMPLATES[templateId] : null;
    if (!slot || !tpl || !nft) return;
    if (nftDeployBlock(nft, mapDef)) return;

    // Template only supplies portrait/sprites/move type; stats, level, HP and weapon come from the NFT.
    const unit = createSouthHero(`p_nft_${tokenId}`, tpl, {
      isLead: idx === 0,
      x: slot.x,
      y: slot.y,
      customName: nftDisplayName(nft)
    }, nft, chosenLoadoutKey(nft));
    unit.carriedItem = null;
    unit.goal = null;
    units.push(unit);
  });

  // Spawn Human Enemies scaled to stage level
  for (const eSpec of mapDef.enemies) {
    const tpl = ENEMY_TEMPLATES[eSpec.template];
    if (!tpl) continue;
    units.push(createSouthEnemy(seededEnemySpec(eSpec, tpl, campaignSeed), tpl, mapDef.recLevel));
  }

  appState.sortieCommitted=false;
  appState.healFx=null;
  for(const u of units)weatherUnit(u,mapDef.weather);
  appState.screen = 'battle';
  focusStage=mapDef;
  appState.mapDef = mapDef;
  appState.map = map;
  observeUnits(durabilityLedger, appState.units);
  appState.units = units;
  beginBattleObservation(durabilityLedger, units);
  if (appState.fullAnimations) battlePlayer.preload(units);
  appState.turn = 1;
  appState.phase = 'player';
  appState.mode = 'idle';
  appState.selectedUnit = null;
  appState.originPos = null;
  appState.moveRange = null;
  appState.attackRange = null;
  appState.previewPath = [];
  appState.targetSet = null;
  appState.pendingTarget = null;
  appState.foesDefeated = 0;
  appState.alliesRetreated = 0;
  appState.dangerZone = knownThreats(map, units);

  const leadUnit = units.find(u => u.faction === 'player') || units[0];
  appState.cursor = { x: leadUnit.x, y: leadUnit.y };

  document.getElementById('town-screen').classList.add('hidden');
  document.getElementById('battle-screen').classList.remove('hidden');
  document.getElementById('result-modal').classList.add('hidden');
  document.getElementById('unit-modal').classList.add('hidden');
  hideActionMenu();
  hideForecast();

  renderer.centerOnMap(map);
  updateBattleHud();
  sound.playBgm('battle');

  commitSortie();
  // Show opening phase banner and lead character dialogue
  runOpeningSequence(leadUnit);
}

async function runOpeningSequence(leadUnit) {
  appState.mode = 'busy';
  await showPhaseBanner('player', appState.turn);
  appState.mode = 'idle';
  if (appState.mapDef.openingLine && leadUnit) {
    showDialogue(leadUnit, pickText(appState.mapDef.openingLine));
  }
}

// ==================== HUD & OVERLAY UPDATES ====================
function updateBattleHud() {
  if (appState.screen !== 'battle' || !appState.mapDef) return;

  const phasePill = document.getElementById('hud-phase-pill');
  phasePill.textContent = appState.phase === 'player' ? t('playerPhase') : t('enemyPhase');
  phasePill.className = `phase-pill ${appState.phase}`;

  document.getElementById('hud-turn').textContent = `${t('turnLabel')} ${appState.turn} / ${appState.mapDef.maxTurns}`;
  document.getElementById('hud-map-name').textContent = pickText(appState.mapDef.shortName);
  document.getElementById('hud-obj-label').textContent = t('objectiveLabel');
  document.getElementById('hud-obj-text').textContent = pickText(appState.mapDef.objectiveText);
  document.getElementById('hud-objective-chip').title =
    `${t('objectiveLabel')}: ${pickText(appState.mapDef.objectiveText)}\n${t('defeatCondLabel')}: ${pickText(appState.mapDef.defeatText)}`;

  const dangerBtn = document.getElementById('btn-danger');
  dangerBtn.textContent = t('btnDanger');
  dangerBtn.classList.toggle('active-toggle', appState.showDangerZone);

  renderPlaybackButton('btn-anim');
  document.getElementById('btn-mute').textContent = sound.muted ? t('btnMuted') : t('btnMute');
  document.getElementById('btn-lang').textContent = t('langSwitch');
  document.getElementById('btn-end-turn').textContent = t('btnEndTurn');
  document.getElementById('campaign-fit').textContent=getLang()==='zh'?'全图':'Fit';
  document.getElementById('btn-back-town').textContent = t('backToSouthGate');
  document.getElementById('hud-controls-hint').textContent = t('hintControls');

  updateCursorHud();
}

function updateCursorHud() {
  if (!appState.map) return;
  const { x, y } = appState.cursor;
  const terrainId = appState.map.tiles[y]?.[x] || 'plain';
  const terr = TERRAINS[terrainId] || TERRAINS.plain;

  document.getElementById('th-name').textContent = pickText(terr.name);
  document.getElementById('th-coords').textContent = `(${x}, ${y})`;
  document.getElementById('th-def-label').textContent = t('defShort');
  document.getElementById('th-avo-label').textContent = t('avoShort');
  document.getElementById('th-mov-label').textContent = t('movShort');
  document.getElementById('th-def').textContent = terr.def > 0 ? `+${terr.def}` : '0';
  document.getElementById('th-avo').textContent = terr.avo > 0 ? `+${terr.avo}` : '0';

  const moveType = appState.selectedUnit?.moveType || 'infantry';
  const cost = getMoveCost(terrainId, moveType);
  document.getElementById('th-mov').textContent = cost == null ? '✕' : String(cost);

  const unit = knownUnit(x,y) || appState.selectedUnit;
  const unitHud = document.getElementById('unit-hud');
  if (!unit) {
    unitHud.classList.add('hidden');
    return;
  }

  unitHud.classList.remove('hidden');
  unitHud.classList.toggle('enemy-card', unit.faction !== 'player');
  document.getElementById('uh-portrait').src = unit.portrait;
  document.getElementById('uh-lv').textContent = `${t('lvShort')}.${unit.level}`;
  document.getElementById('uh-name').textContent = pickText(unit.name);
  document.getElementById('uh-faction').textContent = t(unit.factionKey);
  document.getElementById('uh-class').textContent = `${nftClassLabelFor(getLang(), unit.classId, unit.promoted)} · ${t('movShort')} ${getEffectiveStats(unit).mov}`;

  const badges = [];
  const showPromoted = unit.nftSourced ? unit.promoted : (unit.displayPromoted || unit.promoted);
  if (showPromoted) badges.push(`✦ ${promotionLabel(unit.classId, unit.promoted, getLang()) || t('promotedBadge')}`);
  if (unit.isBoss) badges.push(`★ ${t('bossTag')}`);
  if (unit.traitId === 'wind_step') badges.push(`⚡ ${t('traitWindStep')}`);
  if (unit.acted && unit.faction === 'player') badges.push(t('unitActed'));
  document.getElementById('uh-badges').textContent = badges.join(' ');

  const pct = Math.max(0, Math.min(100, (unit.hp / unit.maxHp) * 100));
  document.getElementById('uh-hp-fill').style.width = `${pct}%`;
  document.getElementById('uh-hp-num').textContent = `${unit.hp}/${unit.maxHp}`;

  const w = unit.weapon;
  const effNote = (w && Array.isArray(w.effectiveVs) && w.effectiveVs.length > 0)
    ? ` [${t('effTag')}:${w.effectiveVs.map(c => t(`class_${c}`)).join('/')}]`
    : '';
  const wText = w
    ? `${pickText(w.name)} (${t(`wtype_${w.type}`)}) ${w.uses}/${w.maxUses}${effNote}`
    : (unit.nftSourced ? t('nftUnequipped') : '--');
  document.getElementById('uh-weapon').textContent = wText;
  document.getElementById('uh-inspect-btn').textContent = t('btnStatus');
  document.getElementById('uh-inspect-btn').onclick = () => openUnitModal(unit);
}

function showToast(msg, duration = 2200) {
  const bar = document.getElementById('toast-bar');
  bar.textContent = msg;
  bar.classList.remove('hidden');
  if (appState.toastTimer) clearTimeout(appState.toastTimer);
  appState.toastTimer = setTimeout(() => bar.classList.add('hidden'), duration);
}

function showDialogue(unit, text) {
  const box = document.getElementById('dialogue-banner');
  document.getElementById('dlg-mug').src = unit.portrait;
  document.getElementById('dlg-speaker').textContent = pickText(unit.name);
  document.getElementById('dlg-text').textContent = text;
  box.classList.remove('hidden');
}

function hideDialogue() {
  document.getElementById('dialogue-banner').classList.add('hidden');
}

async function showPhaseBanner(phase, turnNum) {
  const el = document.getElementById('phase-banner');
  el.classList.toggle('enemy', phase === 'enemy');
  document.getElementById('phase-banner-main').textContent =
    phase === 'player' ? t('playerPhase') : t('enemyPhase');
  document.getElementById('phase-banner-sub').textContent =
    `${t('turnLabel')} ${turnNum} / ${appState.mapDef.maxTurns}`;
  el.classList.remove('hidden');
  sound.uiPhase(phase === 'player');
  await sleep(980);
  el.classList.add('hidden');
}

/**
 * Details-modal weapon swaps are only allowed while the player can decide
 * (player phase, not mid-animation), so the server replay can place them in order.
 */
function modalEquipAllowed() {
  if (appState.screen !== 'battle') return false;
  if (appState.phase !== 'player' || appState.mode === 'busy' || appState.mode === 'ended') return false;
  return true;
}

/** Record a details-modal swap as its own log entry; it does not use up the unit's action. */
function recordModalEquip(unit, key) {
  if (!unit || unit.faction !== 'player') return;
  recordCampaignAction({ id: unit.id, equip: key });
  if (pendingCampaignAction && pendingCampaignAction.id === unit.id) {
    pendingCampaignAction.weaponKey = key;
  }
}

/** Unit status modal: this NFT's small backpack (weapon name + durability) with equip-for-this-battle buttons. */
function renderUnitModalPack(unit) {
  const box = document.getElementById('um-pack-box');
  if (!box) return;
  if (!unit || !unit.nftSourced) {
    box.classList.add('hidden');
    box.innerHTML = '';
    return;
  }
  syncActiveLoadoutUses(unit);
  observeUnits(durabilityLedger, [unit]);
  const loadout = unit.nftLoadout || [];
  const pack = loadout.filter(e => e.source === 'pack');
  const rows = loadout.map(entry => {
    const isActive = entry.key === unit.nftActiveKey;
    const src = entry.source === 'equipped' ? t('nftEquippedTag') : t('nftPackTag');
    const btn = isActive
      ? `<span class="um-pack-active">✔ ${t('nftInUse')}</span>`
      : (entry.usable
        ? `<button type="button" class="fe-btn fe-btn-micro um-pack-equip" data-loadout="${entry.key}">${t('nftEquipBtn')}</button>`
        : `<span class="nft-locked">${t('nftWeaponLocked')}</span>`);
    return `<div class="um-pack-row ${isActive ? 'active' : ''}">
      <span class="um-pack-src">${src}</span>
      <span class="um-pack-name">${escapeHtml(weaponLabel(entry.id))}</span>
      <span class="um-pack-uses">${entry.uses}/${entry.maxUses}</span>
      ${btn}
    </div>`;
  }).join('');
  box.innerHTML = `<div class="um-pack-head">🎒 ${t('nftPackLabel')} (${pack.length})${unit.weapon ? '' : ` · ${t('nftUnequipped')}`}</div>
    ${rows || `<div class="um-pack-empty">${t('nftNoWeapons')}</div>`}
    <div class="um-pack-note">${t('nftSessionOnly')}</div>`;
  box.classList.remove('hidden');
  box.querySelectorAll('.um-pack-equip').forEach(b => {
    b.addEventListener('click', () => {
      if (!modalEquipAllowed()) return;
      if (equipSouthWeapon(unit, b.dataset.loadout)) {
        recordModalEquip(unit, b.dataset.loadout);
        sound.uiSelect();
        openUnitModal(unit);
        updateCursorHud();
      }
    });
  });
}

// ==================== UNIT INSPECTION MODAL ====================
function openUnitModal(unit) {
  if (!unit) return;
  sound.uiSelect();
  const eff = getEffectiveStats(unit);
  const asVal = calcAttackSpeed(unit, unit.weapon);
  document.getElementById('um-portrait').src = unit.portrait;
  document.getElementById('um-name').textContent = pickText(unit.name);
  const showPromoted = unit.nftSourced ? unit.promoted : (unit.displayPromoted || unit.promoted);
  document.getElementById('um-sub').textContent =
    `${t(unit.factionKey)} · ${nftClassLabelFor(getLang(), unit.classId, unit.promoted)} · ${t('lvShort')}.${unit.level}` +
    (showPromoted ? ` · ${t('promotedBadge')}` : '');
  document.getElementById('um-hp-line').textContent = `HP ${unit.hp} / ${unit.maxHp}`;

  const statCells = [
    [t('magShort'), eff.mag], [t('resShort'), eff.res],
    [t('strShort'), eff.str],
    [t('sklShort'), eff.skl],
    [t('spdShort'), eff.spd],
    [t('lckShort'), eff.lck],
    [t('defShort'), eff.def],
    [t('conShort'), eff.con],
    [t('movShort'), eff.mov],
    [t('asShort'), asVal]
  ];
  document.getElementById('um-stats-grid').innerHTML = statCells
    .map(([l, v]) => `<div class="um-stat-cell"><span>${l}</span><strong>${v}</strong></div>`)
    .join('');

  const w = unit.weapon;
  const effTag = (w && Array.isArray(w.effectiveVs) && w.effectiveVs.length > 0)
    ? ` · <span class="eff-pill">${t('effTag')}: ${w.effectiveVs.map(c => t(`class_${c}`)).join('/')}</span>`
    : '';
  document.getElementById('um-weapon-box').innerHTML = w
    ? `<strong>${pickText(w.name)}</strong> [${t(`wtype_${w.type}`)}] — ` +
      `${t('dmgLabel')} ${w.mt} · ${t('hitLabel')} ${w.hit} · ${getLang() === 'zh' ? '武器暴击' : 'Weapon crit'} ${w.crit}% · ` +
      `Rng ${w.minRange}-${w.maxRange} · ${w.uses}/${w.maxUses}${effTag}`
    : (unit.nftSourced ? t('nftUnequipped') : '--');

  if(w?.type==='staff')document.getElementById('um-weapon-box').textContent =
    pickText(w.name)+' · '+t('healPower')+' '+eff.mag+' + '+w.mt+' · '+w.minRange+'–'+w.maxRange+' · '+w.uses+'/'+w.maxUses;

  renderUnitModalPack(unit);

  const traitBox = document.getElementById('um-trait-box');
  const passive = promotionLabel(unit.classId, unit.promoted, getLang());
  if(unit.classId==='priest'){
    traitBox.textContent=unit.promoted?t('bishopHelp'):t('priestHelp');traitBox.classList.remove('hidden');
  } else if (passive) {
    traitBox.textContent = '✦ ' + passive;
    traitBox.classList.remove('hidden');
  } else if (unit.traitId === 'wind_step') {
    traitBox.innerHTML = `<strong>⚡ ${t('traitWindStep')}</strong> — ${t('traitWindStepDesc')}`;
    traitBox.classList.remove('hidden');
  } else {
    traitBox.classList.add('hidden');
  }

  const loreBox = document.getElementById('um-lore-box');
  if (unit.carriedItem || unit.goal) {
    loreBox.innerHTML = `
      <div><strong>${t('carriedItemLabel')}:</strong> ${pickText(unit.carriedItem)}</div>
      <div style="margin-top:6px;"><strong>${t('personalGoalLabel')}:</strong> ${pickText(unit.goal)}</div>
    `;
    loreBox.classList.remove('hidden');
  } else {
    loreBox.classList.add('hidden');
  }

  document.getElementById('unit-modal').classList.remove('hidden');
}

// ==================== PLAYER INTERACTION FLOW ====================
function selectPlayerUnit(unit) {
  hideDialogue();
  appState.selectedUnit = unit;
  appState.originPos = { x: unit.x, y: unit.y };
  const { reachable, attackable } = computeMoveAndAttackRange(unit, appState.map, appState.units);
  appState.moveRange = reachable;
  appState.attackRange = attackable;
  appState.previewPath = [{ x: unit.x, y: unit.y }];
  appState.targetSet = null;
  appState.mode = 'move_select';
  sound.uiSelect();
  updateCursorHud();
}

function cancelSelectionToIdle() {
  if (appState.selectedUnit && appState.originPos) {
    appState.selectedUnit.x = appState.originPos.x;
    appState.selectedUnit.y = appState.originPos.y;
    renderer.unitAnimOverrides.delete(appState.selectedUnit.id);
  }
  pendingCampaignAction = null;
  appState.selectedUnit = null;
  appState.originPos = null;
  appState.moveRange = null;
  appState.attackRange = null;
  appState.previewPath = [];
  appState.targetSet = null;
  appState.pendingTarget = null;
  appState.mode = 'idle';
  hideActionMenu();
  hideForecast();
  updateCursorHud();
}

async function animateUnitAlongPath(unit, path) {
  if (!path || path.length <= 1) return;
  for (let i = 1; i < path.length; i++) {
    const from = path[i - 1];
    const to = path[i];
    sound.playStepForMoveType(unit.moveType);
    const frames = 5;
    for (let f = 1; f <= frames; f++) {
      const p = f / frames;
      renderer.unitAnimOverrides.set(unit.id, {
        x: from.x + (to.x - from.x) * p,
        y: from.y + (to.y - from.y) * p
      });
      await sleep(18);
    }
  }
  const last = path[path.length - 1];
  unit.x = last.x;
  unit.y = last.y;
  renderer.unitAnimOverrides.delete(unit.id);
}

async function moveUnitAndOpenMenu(unit, destX, destY, path) {
  appState.mode = 'busy';
  appState.moveRange = null;
  appState.attackRange = null;
  appState.previewPath = [];

  await animateUnitAlongPath(unit, path);
  pendingCampaignAction = { id: unit.id, x: destX, y: destY };
  if (unit.nftActiveKey) pendingCampaignAction.weaponKey = unit.nftActiveKey;
  appState.cursor = { x: destX, y: destY };
  appState.mode = 'action_menu';
  updateCursorHud();
  openActionMenu(unit);
}

async function performHeal(caster,target){
  const amount=heal(caster,target);
  if(!amount)return;
  if (caster.faction === 'player') {
    if (!pendingCampaignAction || pendingCampaignAction.id !== caster.id) {
      pendingCampaignAction = { id: caster.id, x: caster.x, y: caster.y };
      if (caster.nftActiveKey) pendingCampaignAction.weaponKey = caster.nftActiveKey;
    }
    pendingCampaignAction.heal = target.id;
    pendingCampaignAction.x = caster.x;
    pendingCampaignAction.y = caster.y;
  }
  commitSortie();
  hideActionMenu();
  appState.mode='busy';
  appState.cursor={x:target.x,y:target.y};
  syncActiveLoadoutUses(caster);
  observeUnits(durabilityLedger,[caster]);
  savePendingDurability();
  const battle=appState.map;
  appState.healFx={caster,target,at:performance.now()};
  sound.uiHeal();
  renderer.spawnFloatText(target.x,target.y,'+'+amount+' HP','#90ffbc');
  updateCursorHud();
  await sleep(690);
  if(appState.map!==battle||appState.screen!=='battle')return;
  appState.healFx=null;
  if(caster.faction==='player')finishUnitTurn(caster);
}

function openActionMenu(unit, showItems = false) {
  appState.healTargets=null;
  if (showItems === 'pack') {
    openPackMenu(unit);
    return;
  }
  const menu = document.getElementById('action-menu');
  const list = document.getElementById('action-menu-list');
  list.innerHTML = '';

  const targets = getAttackableTargetsFrom(unit, unit.x, unit.y, appState.units);

  if(unit.classId==='priest' && unit.weapon?.type==='staff'){
    const allies=appState.units.filter(other=>recovery(unit,other)>0);
    appState.healTargets=allies;
    for(const ally of allies){
      const b=document.createElement('button');
      b.className='action-item-btn heal-btn';
      b.textContent='✚ '+t('healAlly')+' · '+pickText(ally.name)+' +'+recovery(unit,ally);
      b.title=ally.hp+' → '+(ally.hp+recovery(unit,ally))+' / '+ally.maxHp;
      b.onclick=()=>performHeal(unit,ally);
      list.appendChild(b);
    }
    if(!allies.length){
      const b=document.createElement('button');
      b.disabled=true;b.className='action-item-btn';
      b.textContent=t('healAlly')+' · '+(getLang()==='zh'?'暂无目标':'No target');
      list.appendChild(b);
    }
  }
  if (targets.length > 0) {
    const atkBtn = document.createElement('button');
    atkBtn.className = 'action-item-btn primary';
    atkBtn.innerHTML = `<span>⚔ ${t('actAttack')}</span><small>${targets.length}</small>`;
    atkBtn.onclick = () => enterTargetSelect(unit, targets);
    list.appendChild(atkBtn);
  }

  if (unit.faction === 'player' && unit.nftSourced) {
    const packBtn = document.createElement('button');
    packBtn.className = 'action-item-btn';
    const packCount = (unit.nftLoadout || []).filter(e => e.source === 'pack').length;
    packBtn.innerHTML = `<span>🗃 ${t('nftPackLabel')}</span><small>${packCount}</small>`;
    packBtn.onclick = () => {
      sound.uiSelect();
      openActionMenu(unit, 'pack');
    };
    list.appendChild(packBtn);
  }

  const waitBtn = document.createElement('button');
  waitBtn.className = 'action-item-btn';
  waitBtn.innerHTML = `<span>🛡 ${t('actWait')}</span>`;
  waitBtn.onclick = () => commitUnitWait(unit);
  list.appendChild(waitBtn);

  const cancelBtn = document.createElement('button');
  cancelBtn.className = 'action-item-btn';
  cancelBtn.innerHTML = `<span>↩ ${t('actCancel')}</span>`;
  cancelBtn.onclick = () => {
    sound.uiCancel();
    cancelSelectionToIdle();
  };
  list.appendChild(cancelBtn);

  // Position cleanly beside the unit without clipping off-screen
  const pos = renderer.tileToScreen(unit.x, unit.y);
  const vp = document.getElementById('map-viewport').getBoundingClientRect();
  menu.classList.remove('hidden');
  const mw = menu.offsetWidth || 165;
  const mh = menu.offsetHeight || 190;
  let left = pos.x + 36;
  if (left + mw > vp.width - 14) left = pos.x - mw - 36;
  left = Math.max(12, Math.min(vp.width - mw - 12, left));
  let top = pos.y - mh / 2;
  top = Math.max(12, Math.min(vp.height - mh - 12, top));

  menu.style.left = `${left}px`;
  menu.style.top = `${top}px`;
}

/** In-battle small backpack: lists this NFT's equipped weapon + pack weapons; tap to equip for this battle. */
function openPackMenu(unit) {
  const menu = document.getElementById('action-menu');
  const list = document.getElementById('action-menu-list');
  list.innerHTML = '';
  syncActiveLoadoutUses(unit);
  observeUnits(durabilityLedger, [unit]);
  const loadout = unit.nftLoadout || [];
  const head = document.createElement('div');
  head.className = 'pack-menu-head';
  head.textContent = `${pickText(unit.name)} · ${t('nftPackLabel')}`;
  list.appendChild(head);
  if (!loadout.length) {
    const empty = document.createElement('div');
    empty.className = 'pack-menu-empty';
    empty.textContent = t('nftNoWeapons');
    list.appendChild(empty);
  }
  loadout.forEach(entry => {
    const b = document.createElement('button');
    const isActive = entry.key === unit.nftActiveKey;
    b.className = `action-item-btn pack-weapon-btn ${isActive ? 'active' : ''}`;
    const src = entry.source === 'equipped' ? t('nftEquippedTag') : t('nftPackTag');
    const locked = !entry.usable ? ` · ${t('nftWeaponLocked')}` : '';
    b.innerHTML = `<span>${isActive ? '✔ ' : ''}${escapeHtml(weaponLabel(entry.id))} <small>${entry.uses}/${entry.maxUses}</small></span><small>${src}${locked}</small>`;
    b.disabled = !entry.usable;
    b.onclick = () => {
      if (isActive) return;
      if (equipSouthWeapon(unit, entry.key)) {
        sound.uiSelect();
        if (pendingCampaignAction && pendingCampaignAction.id === unit.id) {
          pendingCampaignAction.weaponKey = entry.key;
        }
        showToast(`${pickText(unit.name)} ${t('nftEquipOk')} ${weaponLabel(entry.id)}`);
      }
      openActionMenu(unit, false);
      updateCursorHud();
    };
    list.appendChild(b);
  });
  const back = document.createElement('button');
  back.className = 'action-item-btn';
  back.textContent = `← ${t('actCancel')}`;
  back.onclick = () => {
    sound.uiCancel();
    openActionMenu(unit, false);
  };
  list.appendChild(back);

  const pos = renderer.tileToScreen(unit.x, unit.y);
  const vp = document.getElementById('map-viewport').getBoundingClientRect();
  menu.classList.remove('hidden');
  const mw = menu.offsetWidth || 200;
  const mh = menu.offsetHeight || 220;
  let left = pos.x + 36;
  if (left + mw > vp.width - 14) left = pos.x - mw - 36;
  left = Math.max(12, Math.min(vp.width - mw - 12, left));
  let top = pos.y - mh / 2;
  top = Math.max(12, Math.min(vp.height - mh - 12, top));
  menu.style.left = `${left}px`;
  menu.style.top = `${top}px`;
}

function hideActionMenu() {
  appState.healTargets=null;
  document.getElementById('action-menu').classList.add('hidden');
}

function useUnitItem(unit, item) {
  hideActionMenu();
  if (pendingCampaignAction && pendingCampaignAction.id === unit.id) {
    pendingCampaignAction.item = item.id;
    pendingCampaignAction.x = unit.x;
    pendingCampaignAction.y = unit.y;
  }
  item.uses = Math.max(0, item.uses - 1);
  if (item.id === 'salve') {
    const healAmt = Math.max(12, Math.round(unit.maxHp * 0.45));
    const healed = Math.min(unit.maxHp - unit.hp, healAmt);
    unit.hp = Math.min(unit.maxHp, unit.hp + healAmt);
    sound.uiHeal();
    renderer.spawnFloatText(unit.x, unit.y, `+${healed} HP`, '#69f0ae');
    showToast(`${pickText(unit.name)} ${t('itemHealName')} +${healed} HP`);
  } else if (item.id === 'oil' && unit.weapon) {
    const restored = Math.min(unit.weapon.maxUses - unit.weapon.uses, 15);
    unit.weapon.uses = Math.min(unit.weapon.maxUses, unit.weapon.uses + 15);
    sound.uiHeal();
    renderer.spawnFloatText(unit.x, unit.y, `+${restored} USE`, '#ffe066');
    showToast(`${pickText(unit.weapon.name)} +${restored}`);
  }
  finishUnitTurn(unit);
}

function commitUnitWait(unit) {
  hideActionMenu();
  sound.uiSelect();
  finishUnitTurn(unit);
}

function enterTargetSelect(unit, targets) {
  hideActionMenu();
  sound.uiSelect();
  appState.targetSet = new Set(targets.map(e => tileKey(e.x, e.y)));
  appState.mode = 'target_select';
  // Immediately preview forecast on first target!
  openForecast(unit, targets[0]);
}

function openForecast(playerUnit, enemyUnit) {
  appState.pendingTarget = enemyUnit;
  appState.mode = 'forecast';
  appState.cursor = { x: enemyUnit.x, y: enemyUnit.y };

  const pTerr = TERRAINS[appState.map.tiles[playerUnit.y][playerUnit.x]] || TERRAINS.plain;
  const eTerr = TERRAINS[appState.map.tiles[enemyUnit.y][enemyUnit.x]] || TERRAINS.plain;
  const dist = manhattan(playerUnit.x, playerUnit.y, enemyUnit.x, enemyUnit.y);
  const fc = calcCombatForecast(playerUnit, enemyUnit, pTerr, eTerr, dist);

  const triLabel = (tri) => {
    if (tri.advantage > 0) return `<span class="tri-up">▲ ${t('triAdv')}</span>`;
    if (tri.advantage < 0) return `<span class="tri-down">▼ ${t('triDis')}</span>`;
    return `<span class="tri-flat">${t('triNeutral')}</span>`;
  };

  document.getElementById('fc-title').textContent = t('forecastTitle');
  document.querySelectorAll('.fc-lbl-dmg').forEach(el => (el.textContent = t('dmgLabel')));
  document.querySelectorAll('.fc-lbl-hit').forEach(el => (el.textContent = t('hitLabel')));
  document.querySelectorAll('.fc-lbl-crit').forEach(el => (el.textContent = t('critLabel')));

  // Player column
  document.getElementById('fc-p-mug').src = playerUnit.portrait;
  document.getElementById('fc-p-name').textContent = pickText(playerUnit.name);
  document.getElementById('fc-p-wep').textContent = `${pickText(playerUnit.weapon?.name)} (${playerUnit.weapon?.uses}/${playerUnit.weapon?.maxUses})`;
  document.getElementById('fc-p-tri').innerHTML = triLabel(fc.attacker.triangle);
  document.getElementById('fc-p-hp').textContent = `${fc.attacker.hp} → ${fc.attacker.projectedHp}`;
  document.getElementById('fc-p-dmg').innerHTML =
    `${fc.attacker.dmg}${fc.attacker.double ? `<span class="double-pill">×2</span>` : ''}${fc.attacker.effectiveBonus ? `<span class="eff-pill">${t('effTag')}</span>` : ''}`;
  document.getElementById('fc-p-hit').textContent = `${fc.attacker.hit}%`;
  document.getElementById('fc-p-crit').textContent = forecastCrit(playerUnit, fc.attacker);

  // Enemy column
  document.getElementById('fc-e-mug').src = enemyUnit.portrait;
  document.getElementById('fc-e-name').textContent = pickText(enemyUnit.name);
  document.getElementById('fc-e-wep').textContent = `${pickText(enemyUnit.weapon?.name)} (${enemyUnit.weapon?.uses}/${enemyUnit.weapon?.maxUses})`;
  document.getElementById('fc-e-tri').innerHTML = triLabel(fc.defender.triangle);
  document.getElementById('fc-e-hp').textContent = `${fc.defender.hp} → ${fc.defender.projectedHp}`;
  if (fc.defender.canCounter) {
    document.getElementById('fc-e-dmg').innerHTML =
      `${fc.defender.dmg}${fc.defender.double ? `<span class="double-pill">×2</span>` : ''}${fc.defender.effectiveBonus ? `<span class="eff-pill">${t('effTag')}</span>` : ''}`;
    document.getElementById('fc-e-hit').textContent = `${fc.defender.hit}%`;
    document.getElementById('fc-e-crit').textContent = forecastCrit(enemyUnit, fc.defender);
  } else {
    document.getElementById('fc-e-dmg').textContent = t('noCounter');
    document.getElementById('fc-e-hit').textContent = '--';
    document.getElementById('fc-e-crit').textContent = '--';
  }

  document.getElementById('fc-confirm-btn').textContent = t('confirmAttack');
  document.getElementById('fc-cancel-btn').textContent = t('cancelAttack');
  document.getElementById('forecast-panel').classList.remove('hidden');
  updateCursorHud();
}

function hideForecast() {
  document.getElementById('forecast-panel').classList.add('hidden');
  appState.pendingTarget = null;
}

// ==================== COMBAT EXECUTION (FULL CUT-IN OR FAST MAP) ====================
async function executeCombatExchange(attacker, defender) {
  commitSortie();
  if (attacker.faction === 'player') {
    if (!pendingCampaignAction || pendingCampaignAction.id !== attacker.id) {
      pendingCampaignAction = { id: attacker.id, x: attacker.x, y: attacker.y };
      if (attacker.nftActiveKey) pendingCampaignAction.weaponKey = attacker.nftActiveKey;
    }
    pendingCampaignAction.target = defender.id;
    pendingCampaignAction.x = attacker.x;
    pendingCampaignAction.y = attacker.y;
  }
  appState.mode = 'busy';
  hideForecast();
  hideActionMenu();
  appState.targetSet = null;

  const aTerr = TERRAINS[appState.map.tiles[attacker.y][attacker.x]] || TERRAINS.plain;
  const dTerr = TERRAINS[appState.map.tiles[defender.y][defender.x]] || TERRAINS.plain;
  const dist = manhattan(attacker.x, attacker.y, defender.x, defender.y);

  const result = resolveCombat(attacker, defender, aTerr, dTerr, dist, { rng: nextCombatRng() });

  if (appState.fullAnimations) {
    const bgUrl = dTerr.battleBg || appState.mapDef.battleBg;
    const landscape = campaignLandscape(appState.mapDef, dTerr);
    await battlePlayer.play({ attacker, defender, result, bgUrl, landscape });
    applyCombatResult(attacker, defender, result);
  } else {
    await playFastMapCombat(attacker, defender, result);
    applyCombatResult(attacker, defender, result);
  }
  syncActiveLoadoutUses(attacker);
  syncActiveLoadoutUses(defender);
  observeUnits(durabilityLedger, [attacker, defender]);
  savePendingDurability();

  // Handle retreats / defeats (no permadeath for player units!)
  for (const u of [attacker, defender]) {
    if (u.hp <= 0 && !u.retreated) {
      u.retreated = true;
      if (u.faction === 'player') {
        appState.alliesRetreated++;
        showToast(`${pickText(u.name)} ${t('retreatLog')}`, 3000);
      } else {
        appState.foesDefeated++;
      }
    }
  }

  appState.dangerZone = knownThreats(appState.map, appState.units);
  updateBattleHud();
}

async function playFastMapCombat(attacker, defender, result) {
  for (const ev of result.events) {
    const actor = ev.side === 'attacker' ? attacker : defender;
    const target = ev.side === 'attacker' ? defender : attacker;
    await battlePlayer.quick(renderer,actor,target,ev,()=>{
      if (!ev.hit) {
        renderer.spawnFloatText(target.x, target.y, t('missText'), '#9ad0ff');
      } else {
        const label = ev.crit ? t('critText')+' -'+ev.damage : ev.noDamage ? t('noDmgText') : '-'+ev.damage;
        renderer.spawnFloatText(target.x, target.y, label, ev.crit ? '#ffe047' : '#ff7b82');
        target.hp = ev.targetHpAfter;
      }
    });
    if (ev.targetDefeated) {
      sound.playSfx('koFall', 0.55);
      await sleep(160);
      break;
    }
  }
}

function finishUnitTurn(unit) {
  commitSortie();
  if (unit && unit.faction === 'player' && pendingCampaignAction && pendingCampaignAction.id === unit.id) {
    const act = { id: pendingCampaignAction.id, x: unit.x, y: unit.y };
    if (pendingCampaignAction.weaponKey) act.weaponKey = pendingCampaignAction.weaponKey;
    if (pendingCampaignAction.target) act.target = pendingCampaignAction.target;
    if (pendingCampaignAction.heal) act.heal = pendingCampaignAction.heal;
    if (pendingCampaignAction.item) act.item = pendingCampaignAction.item;
    recordCampaignAction(act);
  }
  pendingCampaignAction = null;
  unit.acted = true;
  appState.selectedUnit = null;
  appState.originPos = null;
  appState.moveRange = null;
  appState.attackRange = null;
  appState.previewPath = [];
  appState.targetSet = null;
  appState.pendingTarget = null;
  appState.dangerZone = knownThreats(appState.map, appState.units);
  appState.mode = 'idle';
  updateBattleHud();

  if (checkVictoryOrDefeat()) return;

  // Auto-transition to Enemy Phase when every living player unit has acted
  const readyAllies = getLivingUnits(appState.units).filter(u => u.faction === 'player' && !u.acted);
  if (readyAllies.length === 0) {
    setTimeout(() => {
      if (appState.screen === 'battle' && appState.phase === 'player' && appState.mode === 'idle') {
        startEnemyPhase();
      }
    }, 380);
  }
}

// ==================== ENEMY PHASE & TURN CYCLE ====================
async function startEnemyPhase() {
  if (appState.mode === 'ended') return;
  cancelSelectionToIdle();
  commitSortie();
  appState.phase = 'enemy';
  appState.mode = 'busy';
  updateBattleHud();

  await showPhaseBanner('enemy', appState.turn);
  await spawnReinforcementsForTurn(appState.turn);
  await applyGatehouseHealing('enemy');

  const enemies = getLivingUnits(appState.units).filter(u => u.faction === 'enemy');
  for (const enemy of enemies) {
    if (appState.screen !== 'battle' || appState.mode === 'ended') return;
    if (enemy.retreated || enemy.hp <= 0) continue;

    renderer.focusTile(enemy.x, enemy.y, appState.map, false);
    appState.cursor = { x: enemy.x, y: enemy.y };
    updateCursorHud();
    await sleep(220);

    const decision = enemy.classId==='priest'
      ? supportOrder(enemy,appState.map,appState.units)
      : decideEnemyAction(enemy, appState.map, appState.units);

    if (decision.path && decision.path.length > 1) {
      await animateUnitAlongPath(enemy, decision.path);
      appState.cursor = { x: enemy.x, y: enemy.y };
      renderer.ensureTileVisible(enemy.x, enemy.y, appState.map);
      await sleep(140);
    }

    if(decision.type==='heal')await performHeal(enemy,decision.target);
    if (decision.type === 'attack' && decision.target && decision.target.hp > 0 && !decision.target.retreated) {
      await executeCombatExchange(enemy, decision.target);
      if (checkVictoryOrDefeat()) return;
      await sleep(220);
    }
    enemy.acted = true;
  }

  if (checkVictoryOrDefeat()) return;

  // Begin Next Player Turn
  appState.turn++;
  if (checkTurnLimitAndSurvive()) return;

  appState.phase = 'player';
  for (const u of appState.units) u.acted = false;
  appState.dangerZone = knownThreats(appState.map, appState.units);
  updateBattleHud();

  await showPhaseBanner('player', appState.turn);
  await applyGatehouseHealing('player');

  const firstReady = getLivingUnits(appState.units).find(u => u.faction === 'player');
  if (firstReady) {
    appState.cursor = { x: firstReady.x, y: firstReady.y };
    renderer.focusTile(firstReady.x, firstReady.y, appState.map, false);
  }
  appState.mode = 'idle';
  updateBattleHud();
}

async function spawnReinforcementsForTurn(turnNum) {
  const waves = appState.mapDef?.reinforcements;
  if (!Array.isArray(waves) || waves.length === 0) return;

  for (const wave of waves) {
    if (wave.turn !== turnNum) continue;
    const spawned = [];
    for (const rSpec of wave.units) {
      if (appState.units.some(u => u.id === rSpec.id)) continue;
      const tpl = ENEMY_TEMPLATES[rSpec.template];
      if (!tpl) continue;
      const moveType = CLASS_MOVE[tpl.classId]?.moveType || 'infantry';
      const pos = findFreeSpawnTile(rSpec.x, rSpec.y, moveType);
      if (!pos) continue;
      const rSeeded = seededEnemySpec(rSpec, tpl, campaignSeed);
      const unit = createSouthEnemy({ ...rSeeded, x: pos.x, y: pos.y }, tpl, appState.mapDef.recLevel);
      appState.units.push(weatherUnit(unit,appState.mapDef.weather));
      if (appState.fullAnimations) battlePlayer.preload([unit]);
      spawned.push(unit);
    }

    if (spawned.length > 0) {
      renderer.focusTile(spawned[0].x, spawned[0].y, appState.map, false);
      sound.uiPhase(false);
      if (wave.message) showToast(pickText(wave.message), 3200);
      for (const u of spawned) {
        renderer.spawnFloatText(u.x, u.y, t('reinforceFloat'), '#ff7b82');
      }
      appState.dangerZone = knownThreats(appState.map, appState.units);
      updateBattleHud();
      await sleep(760);
    }
  }
}

function findFreeSpawnTile(prefX, prefY, moveType) {
  const isFreePassable = (x, y) => {
    if (!isInBounds(x, y, appState.map)) return false;
    if (getUnitAt(appState.units, x, y)) return false;
    return getMoveCost(appState.map.tiles[y][x], moveType) != null;
  };
  if (isFreePassable(prefX, prefY)) return { x: prefX, y: prefY };
  for (let rad = 1; rad <= 3; rad++) {
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        if (Math.abs(dx) + Math.abs(dy) !== rad) continue;
        if (isFreePassable(prefX + dx, prefY + dy)) {
          return { x: prefX + dx, y: prefY + dy };
        }
      }
    }
  }
  return null;
}

async function applyGatehouseHealing(faction) {
  const units = getLivingUnits(appState.units).filter(u => u.faction === faction && u.hp < u.maxHp);
  for (const u of units) {
    const terr = TERRAINS[appState.map.tiles[u.y][u.x]];
    if (terr && terr.healPct > 0) {
      const heal = Math.max(1, Math.round(u.maxHp * terr.healPct));
      const gain = Math.min(u.maxHp - u.hp, heal);
      u.hp += gain;
      sound.uiHeal();
      renderer.spawnFloatText(u.x, u.y, `+${gain} HP`, '#69f0ae');
      showToast(`${pickText(u.name)} ${t('fortHealLog')} +${gain}`, 1800);
      await sleep(340);
    }
  }
}

// ==================== VICTORY / DEFEAT EVALUATION ====================
function checkTurnLimitAndSurvive() {
  const def = appState.mapDef;
  if (appState.turn > def.maxTurns) {
    triggerBattleEnd(false);
    return true;
  }
  return false;
}

function checkVictoryOrDefeat() {
  const def = appState.mapDef;
  const alivePlayers = getLivingUnits(appState.units).filter(u => u.faction === 'player');
  const boss = appState.units.find(u => u.faction === 'enemy' && u.isBoss);
  const aliveEnemies = getLivingUnits(appState.units).filter(u => u.faction === 'enemy');

  // Defeat condition: all deployed player units retreated
  if (alivePlayers.length === 0) {
    triggerBattleEnd(false);
    return true;
  }

  // Victory conditions
  const bosses = appState.units.filter(u => u.faction === 'enemy' && u.isBoss);
  const allBossesDefeated = bosses.length > 0 && bosses.every(b => b.retreated);
  const bossDefeated = boss && boss.retreated;
  const allEnemiesDefeated = aliveEnemies.length === 0;

  if (def.victoryType === 'defeat_all_bosses') {
    if (allBossesDefeated || allEnemiesDefeated) {
      triggerBattleEnd(true);
      return true;
    }
  } else if (def.victoryType === 'defeat_boss') {
    if (bossDefeated || allEnemiesDefeated) {
      triggerBattleEnd(true);
      return true;
    }
  }

  return false;
}

function triggerBattleEnd(isVictory) {
  commitSortie();
  appState.mode = 'ended';
  hideActionMenu();
  hideForecast();
  hideDialogue();

  if (isVictory && appState.mapDef) {
    if(window.parent!==window){
      window.parent.postMessage({
        type: practice ? 'local-south-win' : 'hopetown-south-win',
        actions: practice ? [] : campaignActionLog.slice(),
        campaignId: currentCampaignId,
        seed: campaignSeed,
        stage: appState.mapDef.order
      }, location.origin);
    }
    appState.clearedMaps.add(appState.mapDef.id);
    sound.playSfx('levelUp', 0.65);
  } else {
    sound.playSfx('koFall', 0.55);
  }
  savePendingDurability();

  document.getElementById('res-crest').textContent = isVictory ? '☀' : '❖';
  document.getElementById('res-title').textContent = isVictory ? t('victoryTitle') : t('defeatTitle');
  document.getElementById('res-sub').textContent = isVictory ? t('victorySub') : t('defeatSub');
  if(isVictory && practice && appState.award) document.getElementById('res-sub').textContent+=' +'+appState.award;
  document.getElementById('res-metrics').innerHTML = `
    <div class="res-metric-box"><span>${t('turnsUsed')}</span><strong>${appState.turn}</strong></div>
    <div class="res-metric-box"><span>${t('foesDefeated')}</span><strong>${appState.foesDefeated}</strong></div>
    <div class="res-metric-box"><span>${t('alliesRetreated')}</span><strong>${appState.alliesRetreated}</strong></div>
  `;

  if (isVictory && !practice && currentCampaignId) renderMeritReceipt('waiting');
  else document.getElementById('res-sub').textContent+=' · '+t('fieldReturn');
  const idx = SOUTH_GATE_MAPS.findIndex(m => m.id === appState.mapDef.id);
  const nextMap = SOUTH_GATE_MAPS[idx + 1] || null;
  const nextBtn = document.getElementById('res-next-btn');
  if (isVictory && nextMap) {
    nextBtn.textContent = `${t('nextStronghold')}: ${pickText(nextMap.shortName)}`;
    nextBtn.classList.remove('hidden');
    nextBtn.onclick = () => startBattle(nextMap.id);
  } else {
    nextBtn.classList.add('hidden');
  }

  document.getElementById('res-retry-btn').textContent = t('retryBattle');
  document.getElementById('res-retry-btn').onclick = () => startBattle(appState.mapDef.id);
  document.getElementById('res-town-btn').textContent = t('backToSouthGate');
  document.getElementById('res-town-btn').onclick = () => showTownScreen();

  document.getElementById('result-modal').classList.remove('hidden');
}

// ==================== TILE CLICK & SMART ATTACK SHORTCUT ====================
async function handleTileClick(tx, ty) {
  sound.unlock();
  hideDialogue();
  if (appState.phase !== 'player' || appState.mode === 'busy' || appState.mode === 'ended') return;

  const clickedUnit = knownUnit(tx,ty);

  // If forecasting or selecting target, clicking a highlighted target selects/confirms it!
  if (appState.mode === 'target_select' || appState.mode === 'forecast') {
    const key = tileKey(tx, ty);
    if (appState.targetSet && appState.targetSet.has(key) && clickedUnit) {
      if (appState.pendingTarget && appState.pendingTarget.id === clickedUnit.id) {
        const attacker = appState.selectedUnit;
        await executeCombatExchange(attacker, clickedUnit);
        if (appState.mode !== 'ended') finishUnitTurn(attacker);
      } else {
        sound.uiCursor();
        openForecast(appState.selectedUnit, clickedUnit);
      }
    } else {
      sound.uiCancel();
      hideForecast();
      appState.targetSet = null;
      appState.mode = 'action_menu';
      openActionMenu(appState.selectedUnit);
    }
    return;
  }

  if (appState.mode === 'action_menu') {
    if(appState.healTargets?.includes(clickedUnit)){
      await performHeal(appState.selectedUnit,clickedUnit);
      return;
    }
    sound.uiCancel();
    cancelSelectionToIdle();
    return;
  }

  if (appState.mode === 'move_select' && appState.selectedUnit) {
    const unit = appState.selectedUnit;
    const key = tileKey(tx, ty);

    // Clicking own tile -> open action menu right here
    if (tx === unit.x && ty === unit.y) {
      sound.uiSelect();
      await moveUnitAndOpenMenu(unit, unit.x, unit.y, [{ x: unit.x, y: unit.y }]);
      return;
    }

    // Direct click on a reachable enemy -> pick best stop tile & jump to Battle Forecast!
    if (clickedUnit && clickedUnit.faction === 'enemy' && appState.attackRange?.has(key)) {
      const stopTile = findBestAttackTileForTarget(unit, clickedUnit, appState.moveRange);
      if (stopTile) {
        const path = reconstructPath(appState.moveRange, stopTile.x, stopTile.y);
        appState.mode = 'busy';
        appState.moveRange = null;
        appState.attackRange = null;
        appState.previewPath = [];
        await animateUnitAlongPath(unit, path);
        pendingCampaignAction = { id: unit.id, x: unit.x, y: unit.y };
        if (unit.nftActiveKey) pendingCampaignAction.weaponKey = unit.nftActiveKey;
        const targets = getAttackableTargetsFrom(unit, unit.x, unit.y, appState.units);
        appState.targetSet = new Set(targets.map(e => tileKey(e.x, e.y)));
        openForecast(unit, clickedUnit);
        return;
      }
    }

    // Clicking a valid Blue stoppable tile -> move and open Action Menu
    const node = appState.moveRange?.get(key);
    if (node && node.canStop) {
      const path = (appState.previewPath && appState.previewPath.length >= 2 &&
        appState.previewPath[appState.previewPath.length - 1].x === tx &&
        appState.previewPath[appState.previewPath.length - 1].y === ty)
        ? appState.previewPath
        : reconstructPath(appState.moveRange, tx, ty);
      await moveUnitAndOpenMenu(unit, tx, ty, path);
      return;
    }

    // Clicking another ready ally switches selection smoothly
    if (clickedUnit && clickedUnit.faction === 'player' && !clickedUnit.acted) {
      cancelSelectionToIdle();
      selectPlayerUnit(clickedUnit);
      return;
    }

    // Otherwise cancel selection
    sound.uiCancel();
    cancelSelectionToIdle();
    return;
  }

  // Idle mode
  if (clickedUnit && clickedUnit.faction === 'player' && !clickedUnit.acted) {
    selectPlayerUnit(clickedUnit);
  } else if (clickedUnit && clickedUnit.faction === 'enemy') {
    // Clicking an enemy previews their individual threat range!
    sound.uiCursor();
    const { reachable, attackable } = computeMoveAndAttackRange(clickedUnit, appState.map, appState.units);
    appState.moveRange = reachable;
    appState.attackRange = attackable;
    appState.selectedUnit = null;
    appState.previewPath = [];
    updateCursorHud();
  } else {
    appState.moveRange = null;
    appState.attackRange = null;
    updateCursorHud();
  }
}

function findBestAttackTileForTarget(unit, enemy, reachable) {
  const minR = unit.weapon?.minRange ?? 1;
  const maxR = unit.weapon?.maxRange ?? 1;
  let best = null;
  let bestScore = -Infinity;

  for (const node of reachable.values()) {
    if (!node.canStop) continue;
    const dist = manhattan(node.x, node.y, enemy.x, enemy.y);
    if (dist < minR || dist > maxR) continue;
    const terr = TERRAINS[appState.map.tiles[node.y][node.x]] || TERRAINS.plain;
    // Prefer terrain defense/avoid, and lower movement cost as tiebreaker
    const score = terr.def * 4 + terr.avo * 0.25 - node.cost * 0.6;
    if (score > bestScore) {
      bestScore = score;
      best = node;
    }
  }
  return best;
}

// ==================== INPUT BINDINGS (MOUSE, DRAG, WHEEL, KEYBOARD) ====================
let isDragging = false;
let dragMoved = false;
let dragStart = { x: 0, y: 0 };

// Tap to select, one finger to pan, two to magnify a choke point.
canvas.style.touchAction='none';
let gesture=null;
function touchPoint(touches){
  const a=touches[0],b=touches[1]||a;
  return {x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,
    distance:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
}
canvas.addEventListener('touchstart',e=>{
  if(appState.screen!=='battle')return;
  e.preventDefault();
  sound.unlock();
  gesture={...touchPoint(e.touches),pan:e.touches.length>1};
},{passive:false});
canvas.addEventListener('touchmove',e=>{
  if(!gesture)return;
  const point=touchPoint(e.touches),dx=point.x-gesture.x,dy=point.y-gesture.y;
  if(!gesture.pan && Math.hypot(dx,dy)<7)return;
  renderer.panBy(dx,dy,appState.map);
  if(gesture.distance>1&&point.distance>1)
    renderer.zoomAt(renderer.camera.zoom*(point.distance/gesture.distance-1),point.x,point.y,appState.map);
  gesture={...point,pan:true};
});
canvas.addEventListener('touchend',e=>{
  if(!gesture)return;
  if(e.touches.length){gesture={...touchPoint(e.touches),pan:true};return;}
  if(!gesture.pan && appState.screen==='battle'){
    const tile=renderer.screenToTile(gesture.x,gesture.y,appState.map);
    if(tile)handleTileClick(tile.x,tile.y);
  }
  gesture=null;
});
canvas.addEventListener('touchcancel',()=>{gesture=null});

canvas.addEventListener('mousedown', (e) => {
  if (appState.screen !== 'battle') return;
  sound.unlock();
  if (e.button === 0) {
    isDragging = true;
    dragMoved = false;
    dragStart = { x: e.clientX, y: e.clientY };
  }
});

window.addEventListener('mousemove', (e) => {
  if (appState.screen !== 'battle' || !appState.map) return;

  if (isDragging) {
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) dragMoved = true;
    if (dragMoved) {
      renderer.panBy(dx, dy, appState.map);
      dragStart = { x: e.clientX, y: e.clientY };
      return;
    }
  }

  if (appState.mode === 'busy' || appState.mode === 'ended' || appState.mode === 'action_menu') return;

  const tile = renderer.screenToTile(e.clientX, e.clientY, appState.map);
  if (!tile) return;

  if (tile.x !== appState.cursor.x || tile.y !== appState.cursor.y) {
    appState.cursor = tile;
    if (appState.mode === 'move_select' && appState.selectedUnit && appState.moveRange) {
      appState.previewPath = updatePreviewPath(
        appState.selectedUnit,
        appState.moveRange,
        tile.x,
        tile.y,
        appState.previewPath,
        appState.map,
        appState.units
      );
    }
    updateCursorHud();
  }
});

window.addEventListener('mouseup', (e) => {
  if (!isDragging) return;
  isDragging = false;
  if (!dragMoved && e.button === 0 && appState.screen === 'battle') {
    const tile = renderer.screenToTile(e.clientX, e.clientY, appState.map);
    if (tile) handleTileClick(tile.x, tile.y);
  }
});

canvas.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  if (appState.screen !== 'battle') return;
  if (appState.mode === 'forecast' || appState.mode === 'target_select') {
    sound.uiCancel();
    hideForecast();
    appState.targetSet = null;
    appState.mode = 'action_menu';
    openActionMenu(appState.selectedUnit);
    return;
  }
  if (appState.mode === 'action_menu' || appState.mode === 'move_select') {
    sound.uiCancel();
    cancelSelectionToIdle();
    return;
  }
  const tile = renderer.screenToTile(e.clientX, e.clientY, appState.map);
  if (tile) {
    const u = knownUnit(tile.x,tile.y);
    if (u) openUnitModal(u);
  }
});

canvas.addEventListener('wheel', (e) => {
  if (appState.screen !== 'battle' || !appState.map) return;
  e.preventDefault();
  const delta = e.deltaY < 0 ? 0.1 : -0.1;
  renderer.zoomAt(delta, e.clientX, e.clientY, appState.map);
}, { passive: false });

window.addEventListener('keydown', async (e) => {
  if (appState.screen !== 'battle') return;
  const unitModal = document.getElementById('unit-modal');
  if (!unitModal.classList.contains('hidden')) {
    if (e.key === 'Escape' || e.key === 'x' || e.key === 'X') {
      unitModal.classList.add('hidden');
      sound.uiCancel();
    }
    return;
  }

  if (battlePlayer.running) {
    if (e.key === ' ' || e.key === 'Enter' || e.key === 'z' || e.key === 'Z') {
      battlePlayer.fastForward = true;
    }
    return;
  }

  hideDialogue();
  if (appState.phase !== 'player' || appState.mode === 'busy' || appState.mode === 'ended') return;

  const key = e.key;
  let dx = 0;
  let dy = 0;
  if (key === 'ArrowUp' || key === 'w' || key === 'W') dy = -1;
  else if (key === 'ArrowDown' || key === 's' || key === 'S') dy = 1;
  else if (key === 'ArrowLeft' || key === 'a' || key === 'A') dx = -1;
  else if (key === 'ArrowRight' || key === 'd' || key === 'D') dx = 1;

  if (dx !== 0 || dy !== 0) {
    e.preventDefault();
    const nx = Math.max(0, Math.min(appState.map.cols - 1, appState.cursor.x + dx));
    const ny = Math.max(0, Math.min(appState.map.rows - 1, appState.cursor.y + dy));
    if (nx !== appState.cursor.x || ny !== appState.cursor.y) {
      appState.cursor = { x: nx, y: ny };
      sound.uiCursor();
      renderer.ensureTileVisible(nx, ny, appState.map);
      if (appState.mode === 'move_select' && appState.selectedUnit && appState.moveRange) {
        appState.previewPath = updatePreviewPath(
          appState.selectedUnit,
          appState.moveRange,
          nx,
          ny,
          appState.previewPath,
          appState.map,
          appState.units
        );
      }
      updateCursorHud();
    }
    return;
  }

  if (key === 'Enter' || key === 'z' || key === 'Z') {
    e.preventDefault();
    if (appState.mode === 'forecast' && appState.selectedUnit && appState.pendingTarget) {
      const attacker = appState.selectedUnit;
      const target = appState.pendingTarget;
      await executeCombatExchange(attacker, target);
      if (appState.mode !== 'ended') finishUnitTurn(attacker);
    } else {
      handleTileClick(appState.cursor.x, appState.cursor.y);
    }
  } else if (key === 'Escape' || key === 'x' || key === 'X') {
    e.preventDefault();
    if (appState.mode === 'forecast' || appState.mode === 'target_select') {
      sound.uiCancel();
      hideForecast();
      appState.targetSet = null;
      appState.mode = 'action_menu';
      openActionMenu(appState.selectedUnit);
    } else if (appState.mode === 'action_menu' || appState.mode === 'move_select') {
      sound.uiCancel();
      cancelSelectionToIdle();
    }
  } else if (key === 'e' || key === 'E') {
    appState.showDangerZone = !appState.showDangerZone;
    sound.uiCursor();
    updateBattleHud();
  } else if (key === 'i' || key === 'I') {
    const u = knownUnit(appState.cursor.x,appState.cursor.y) || appState.selectedUnit;
    if (u) openUnitModal(u);
  } else if (key === 'Tab') {
    e.preventDefault();
    const ready = getLivingUnits(appState.units).filter(u => u.faction === 'player' && !u.acted);
    if (ready.length > 0) {
      const curIdx = ready.findIndex(u => u.x === appState.cursor.x && u.y === appState.cursor.y);
      const next = ready[(curIdx + 1) % ready.length];
      appState.cursor = { x: next.x, y: next.y };
      renderer.focusTile(next.x, next.y, appState.map, false);
      sound.uiCursor();
      updateCursorHud();
    }
  }
});

// ==================== BUTTON WIRING ====================
document.getElementById('hub-lang-btn').addEventListener('click', () => {
  toggleLang();
  renderTownHub();
});

const hubBackSouth = document.getElementById('hub-back-south-btn');
if (hubBackSouth) {
  hubBackSouth.addEventListener('click', () => {
    sound.unlock();
    sound.uiCancel();
    openAtlas(focusStage);
  });
}

document.getElementById('hub-mute-btn').addEventListener('click', () => {
  sound.unlock();
  sound.toggleMute();
  renderTownHub();
});

document.getElementById('btn-lang').addEventListener('click', () => {
  toggleLang();
  updateBattleHud();
  if (appState.mode === 'forecast' && appState.selectedUnit && appState.pendingTarget) {
    openForecast(appState.selectedUnit, appState.pendingTarget);
  } else if (appState.mode === 'action_menu' && appState.selectedUnit) {
    openActionMenu(appState.selectedUnit);
  }
});

document.getElementById('btn-mute').addEventListener('click', () => {
  sound.unlock();
  sound.toggleMute();
  updateBattleHud();
});

function switchPlayback() {
  appState.fullAnimations = !appState.fullAnimations;
  savePlayback(appState.fullAnimations);
  if (appState.fullAnimations && appState.screen === 'battle') battlePlayer.preload(appState.units);
  sound.uiCursor();
  renderPlaybackButton('hub-anim-btn');
  renderPlaybackButton('btn-anim');
}
document.getElementById('btn-anim').addEventListener('click', switchPlayback);
document.getElementById('hub-anim-btn').addEventListener('click', switchPlayback);
window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  appState.fullAnimations = fullPlayback();
  renderPlaybackButton('hub-anim-btn');
  renderPlaybackButton('btn-anim');
});

document.getElementById('btn-danger').addEventListener('click', () => {
  appState.showDangerZone = !appState.showDangerZone;
  sound.uiCursor();
  updateBattleHud();
});

document.getElementById('btn-end-turn').addEventListener('click', () => {
  if (appState.phase === 'player' && appState.mode !== 'busy' && appState.mode !== 'ended') {
    sound.uiSelect();
    // Allies still able to act mean the server will not start the enemy phase by itself.
    const unacted = getLivingUnits(appState.units).some(u => u.faction === 'player' && !u.acted);
    if (unacted) recordCampaignAction({ endTurn: true });
    startEnemyPhase();
  }
});

document.getElementById('campaign-fit').onclick=()=>renderer.centerOnMap(appState.map);
document.getElementById('btn-back-town').addEventListener('click', () => {
  sound.uiCancel();
  showTownScreen();
});

document.getElementById('fc-confirm-btn').addEventListener('click', async () => {
  if (appState.mode !== 'forecast' || !appState.selectedUnit || !appState.pendingTarget) return;
  const attacker = appState.selectedUnit;
  const target = appState.pendingTarget;
  await executeCombatExchange(attacker, target);
  if (appState.mode !== 'ended') finishUnitTurn(attacker);
});

document.getElementById('fc-cancel-btn').addEventListener('click', () => {
  sound.uiCancel();
  hideForecast();
  appState.targetSet = null;
  appState.mode = 'action_menu';
  openActionMenu(appState.selectedUnit);
});

document.getElementById('dialogue-banner').addEventListener('click', () => {
  sound.uiCursor();
  hideDialogue();
});

document.getElementById('um-close-btn').addEventListener('click', () => {
  sound.uiCancel();
  document.getElementById('unit-modal').classList.add('hidden');
});

document.getElementById('unit-modal').addEventListener('click', (e) => {
  if (e.target.id === 'unit-modal') {
    document.getElementById('unit-modal').classList.add('hidden');
  }
});

// ==================== MAIN RENDER LOOP ====================
function frame(timeMs) {
  if (appState.screen === 'battle' && appState.map) {
    renderer.render(appState, timeMs);
  }
  requestAnimationFrame(frame);
}

if (new URLSearchParams(location.search).get('lang') === 'en') toggleLang();
renderTownHub();
requestAnimationFrame(frame);
listenForGameParty(applyGameParty);
refreshOrders();
applyGameParty(readSavedGameParty());
openAtlas();


