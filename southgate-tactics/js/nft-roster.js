/**
 * Tactics deployment uses the party the player already has after entering Hope Town.
 * That party is the staked character NFTs saved by the main game.
 * This page does not connect a wallet.
 */
const SAVE_KEY = 'ashlamp-town-save-v1';
const PARTY_MESSAGE = 'hopetown-party';

const CLASS_TEMPLATE = {
  sword: 'leo',
  archer: 'sylvie',
  armor: 'marta',
  cavalier: 'theodore',
  thief: 'nicole',
  fighter: 'barton'
};

export function templateIdForClass(classKey) {
  return CLASS_TEMPLATE[classKey] || null;
}

function normalizeTokenId(value) {
  if (typeof value === 'bigint') return value > 0n ? value.toString() : null;
  if (typeof value === 'number') {
    if (!Number.isFinite(value) || value < 1) return null;
    return String(Math.floor(value));
  }
  if (typeof value === 'string') {
    const s = value.trim();
    if (/^\d+$/.test(s) && s !== '0') return s.replace(/^0+/, '') || null;
  }
  return null;
}

function classKeyOfUnit(unit) {
  if (!unit || typeof unit !== 'object') return null;
  const key = unit.classId || unit.classKey;
  return templateIdForClass(key) ? key : null;
}

function unitTokenId(unit, fallbackKey) {
  return normalizeTokenId(unit && (unit.chainTokenId || unit.tokenId || unit.nftId)) || normalizeTokenId(fallbackKey);
}

export function rosterFromGameSave(save) {
  const out = [];
  const seen = new Set();
  if (!save || typeof save !== 'object') return out;
  const ids = Array.isArray(save.stakedTokenIds) ? save.stakedTokenIds : [];
  const units = save.nftUnits && typeof save.nftUnits === 'object' ? save.nftUnits : {};
  ids.forEach(id => {
    const key = normalizeTokenId(id);
    if (!key || seen.has(key)) return;
    const unit = units[key] || units[String(id)];
    const classKey = classKeyOfUnit(unit);
    if (!classKey) return;
    seen.add(key);
    out.push({ tokenId: key, classKey, staked: true });
  });
  return out;
}

export function rosterFromMessage(data) {
  const out = [];
  const seen = new Set();
  const list = data && Array.isArray(data.units) ? data.units : [];
  list.forEach(unit => {
    const tokenId = unitTokenId(unit, unit && unit.tokenId);
    const classKey = classKeyOfUnit(unit);
    if (!tokenId || !classKey || seen.has(tokenId)) return;
    seen.add(tokenId);
    out.push({ tokenId, classKey, staked: true });
  });
  return out;
}

export function readSavedGameParty() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return [];
    return rosterFromGameSave(JSON.parse(raw));
  } catch (e) {
    return [];
  }
}

export function listenForGameParty(onParty) {
  window.addEventListener('message', event => {
    const data = event && event.data;
    if (!data || data.type !== PARTY_MESSAGE) return;
    onParty(rosterFromMessage(data));
  });
  if (window.parent && window.parent !== window) {
    try {
      window.parent.postMessage({ type: 'hopetown-party-request' }, '*');
    } catch (e) {}
  }
}
