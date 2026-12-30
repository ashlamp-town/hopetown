/**
 * Tactics deployment uses the party the player already has after entering Hope Town.
 * That party is the staked character NFTs saved by the main game.
 * This page does not connect a wallet.
 */
export const practice = typeof location !== 'undefined' &&
  ['localhost','127.0.0.1','[::1]'].includes(location.hostname) &&
  new URLSearchParams(location.search).get('play') === 'local';
const SAVE_KEY = practice ? 'hopetown-offline-party-v1' : 'ashlamp-town-save-v1';
const PARTY_MESSAGE = 'hopetown-party';
const SESSION_PARTY_KEY = practice ? 'hopetown-offline-tactics-cache-v1' : 'hopetown-tactics-party-cache-v1';

const CLASS_TEMPLATE = {
  priest: 'chaplain',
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

function finite(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) return Number(value);
  return null;
}

/** Remaining uses of the NFT's equipped weapon (main game keeps them in weaponUses[weaponId]). */
function equippedUsesOf(unit) {
  const direct = finite(unit.equippedUses);
  if (direct != null) return direct;
  const asNumber = finite(unit.weaponUses);
  if (asNumber != null) return asNumber;
  if (unit.weaponUses && typeof unit.weaponUses === 'object' && unit.weaponId) {
    const mapped = finite(unit.weaponUses[unit.weaponId]);
    if (mapped != null) return mapped;
  }
  return null;
}

/** The NFT's own data: level, promoted, stats, HP, equipped weapon and small backpack. */
function nftOwnData(unit) {
  const u = unit && typeof unit === 'object' ? unit : {};
  const equipped = u.equipped && typeof u.equipped === 'object' ? u.equipped : null;
  const weaponId = typeof u.weaponId === 'string' && u.weaponId
    ? u.weaponId
    : (equipped && typeof equipped.id === 'string' ? equipped.id : null);
  let uses = equippedUsesOf(u);
  if (uses == null && equipped) uses = finite(equipped.uses);
  const rawPack = Array.isArray(u.pack) ? u.pack : [];
  const pack = [];
  rawPack.forEach((row, i) => {
    if (!row || typeof row !== 'object' || typeof row.id !== 'string') return;
    if (row.type && row.type !== 'weapon') return;
    const idx = finite(row.packIndex);
    const item = { id: row.id, uses: finite(row.uses), packIndex: idx != null && idx >= 0 ? Math.floor(idx) : i };
    if (row.rowId != null && row.rowId !== '') item.rowId = row.rowId;
    pack.push(item);
  });
  return {
    level: finite(u.level),
    promoted: !!u.promoted,
    maxHp: finite(u.maxHp),
    hp: finite(u.hp),
    str: finite(u.str),
    skill: finite(u.skill),
    spd: finite(u.spd),
    luck: finite(u.luck),
    def: finite(u.def),
    mag: finite(u.mag), res: finite(u.res),
    weaponId,
    weaponUses: uses,
    equippedRowId: u.equippedRowId != null && u.equippedRowId !== '' ? u.equippedRowId : null,
    pack
  };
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
    out.push({ tokenId: key, classKey, staked: true, hungry: unit.hungry === true, ...nftOwnData(unit) });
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
    out.push({ tokenId, classKey, staked: true, hungry: unit.hungry === true, ...nftOwnData(unit) });
  });
  return out;
}

export function readSavedGameParty() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if (practice && Array.isArray(saved?.party)) {
        return rosterFromMessage({ units: saved.party.map((u,i) => ({...u,tokenId:String(u.tokenId||i+1),
          classKey:u.classId, weaponUses:u.weaponUses?.[u.weaponId]})) });
      }
      const fromSave = rosterFromGameSave(saved);
      if (fromSave.length > 0) return fromSave;
    }
  } catch (e) {}
  try {
    const cached = sessionStorage.getItem(SESSION_PARTY_KEY);
    if (cached) {
      const parsed = JSON.parse(cached);
      return rosterFromMessage({ units: parsed });
    }
  } catch (e) {}
  return [];
}

export function listenForGameParty(onParty) {
  window.addEventListener('message', event => {
    if (!event || event.origin !== location.origin) return;
    if (window.parent && window.parent !== window && event.source !== window.parent) return;
    const data = event && event.data;
    if (!data || data.type !== PARTY_MESSAGE) return;
    const list = rosterFromMessage(data);
    try {
      sessionStorage.setItem(SESSION_PARTY_KEY, JSON.stringify(Array.isArray(data.units) ? data.units : []));
    } catch (e) {}
    onParty(list);
  });
  if (window.parent && window.parent !== window) {
    try {
      window.parent.postMessage({ type: 'hopetown-party-request' }, location.origin);
    } catch (e) {}
  }
}
