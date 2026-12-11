import { mainGameWeapon } from './nft-loadout.js?v=20261211b';

/**
 * Hope Town / 希望镇 — South Gate tactics: durability (remaining uses) consumed in tactics.
 *
 * Weapon swaps made in tactics stay session-only. Durability lost in battle does not:
 * this ledger remembers, per NFT and per weapon slot (the equipped weapon, or one
 * small-backpack weapon), the uses that weapon had when tactics received it from the
 * main game (baseline) and how many uses battles took off it.
 *
 * Only decreases count. Whetstone oil inside tactics can restore uses for the tactics
 * session, but it never cancels recorded consumption, so the main game never gets more
 * durability back than it had.
 *
 * Each battle (including retry / next stronghold) rebuilds its units from the roster the
 * main game sent, so a new battle re-bases observation without counting the reset.
 */

function finiteNumber(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) return Number(value);
  return null;
}

function ledgerKey(tokenId, slotKey) {
  return String(tokenId) + '|' + String(slotKey);
}

export function createDurabilityLedger() {
  return { entries: new Map(), battlesStarted: 0 };
}

function recordEntry(ledger, tokenId, entry, refreshBaseline) {
  const key = ledgerKey(tokenId, entry.key);
  let rec = ledger.entries.get(key);
  if (rec && refreshBaseline) {
    const uses = finiteNumber(entry.uses);
    if (uses != null) {
      rec.baseline = Math.max(0, Math.floor(uses));
      rec.observed = rec.baseline;
    }
    if (entry.rowId != null && entry.rowId !== '') rec.rowId = entry.rowId;
    return rec;
  }
  if (!rec) {
    const uses = finiteNumber(entry.uses);
    rec = {
      tokenId: String(tokenId),
      slotKey: entry.key,
      source: entry.source === 'pack' ? 'pack' : 'equipped',
      packIndex: entry.source === 'pack' && Number.isInteger(entry.packIndex) ? entry.packIndex : null,
      rowId: entry.rowId != null && entry.rowId !== '' ? entry.rowId : null,
      weaponId: entry.mainId || String(entry.id || '').replace(/_/g, '-'),
      baseline: uses == null ? null : Math.max(0, Math.floor(uses)),
      consumed: 0,
      observed: uses == null ? null : Math.max(0, Math.floor(uses))
    };
    ledger.entries.set(key, rec);
  }
  return rec;
}

/** Remember the baseline (main-game) uses of every weapon slot of every NFT in the roster. */
export function recordRosterBaseline(ledger, roster) {
  // Before the first battle nothing can have been consumed, so a newer roster (the parent
  // game posts its party after the iframe may have read the saved game) replaces baselines.
  const refresh = !(ledger.battlesStarted > 0);
  (roster || []).forEach(nft => {
    if (!nft || nft.tokenId == null) return;
    if (nft.weaponId) {
      const uses = finiteNumber(nft.weaponUses);
      const base = mainGameWeapon(nft.weaponId);
      if (!base) return;
      // Unknown uses means the main game treats the weapon as full.
      recordEntry(ledger, nft.tokenId, {
        key: 'equipped',
        source: 'equipped',
        id: base.id,
        mainId: base.mainId,
        uses: uses == null ? base.maxUses : uses,
        rowId: nft.equippedRowId
      }, refresh);
    }
    (Array.isArray(nft.pack) ? nft.pack : []).forEach((row, i) => {
      const base = row && mainGameWeapon(row.id);
      if (!base) return;
      const uses = finiteNumber(row.uses);
      recordEntry(ledger, nft.tokenId, {
        key: `pack-${i}`,
        source: 'pack',
        packIndex: Number.isInteger(row.packIndex) ? row.packIndex : i,
        id: base.id,
        mainId: base.mainId,
        uses: uses == null ? base.maxUses : uses,
        rowId: row.rowId
      }, refresh);
    });
  });
}

function forEachNftUnit(units, fn) {
  (units || []).forEach(unit => {
    if (!unit || !unit.nftSourced || unit.nftTokenId == null || !Array.isArray(unit.nftLoadout)) return;
    fn(unit);
  });
}

/** A battle just started: units were rebuilt from the roster, so re-base observation. */
export function beginBattleObservation(ledger, units) {
  ledger.battlesStarted = (ledger.battlesStarted || 0) + 1;
  forEachNftUnit(units, unit => {
    unit.nftLoadout.forEach(entry => {
      const rec = recordEntry(ledger, unit.nftTokenId, entry);
      const uses = finiteNumber(entry.uses);
      rec.observed = uses == null ? rec.observed : Math.max(0, Math.floor(uses));
    });
  });
}

/** Compare each NFT weapon slot with what was last observed; count decreases as consumed. */
export function observeUnits(ledger, units) {
  forEachNftUnit(units, unit => {
    unit.nftLoadout.forEach(entry => {
      const rec = recordEntry(ledger, unit.nftTokenId, entry);
      const raw = finiteNumber(entry.uses);
      if (raw == null) return;
      const now = Math.max(0, Math.floor(raw));
      if (rec.observed != null && now < rec.observed) {
        rec.consumed += rec.observed - now;
      }
      rec.observed = now;
    });
  });
}

/**
 * Durability to write back to the main game: one row per weapon slot that lost uses.
 * uses = baseline - consumed (never below 0, never above baseline).
 */
export function durabilityWriteback(ledger, units) {
  observeUnits(ledger, units);
  const out = [];
  ledger.entries.forEach(rec => {
    if (!(rec.consumed > 0) || rec.baseline == null) return;
    const uses = Math.max(0, rec.baseline - rec.consumed);
    if (uses >= rec.baseline) return;
    const row = {
      tokenId: rec.tokenId,
      slot: rec.source,
      weaponId: rec.weaponId,
      baseline: rec.baseline,
      consumed: rec.baseline - uses,
      uses
    };
    if (rec.source === 'pack') row.packIndex = rec.packIndex;
    if (rec.rowId != null) row.rowId = rec.rowId;
    out.push(row);
  });
  return out;
}
