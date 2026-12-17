// Separate this release's preference from the legacy arena-only quick flag.
// Both game modes use full playback until the player explicitly chooses quick.
const key = 'ht-battle-playback-v2';
export function fullPlayback() {
  try { return localStorage.getItem(key) !== 'quick'; }
  catch { return true; }
}
export function savePlayback(full) {
  try { localStorage.setItem(key, full ? 'full' : 'quick'); }
  catch { /* When storage is disabled the current game still works. */ }
}
export function arenaLandscape(field, x, y) {
  const type = field.tiles[y][x];
  if (field.winter) return ['ice','snow','forest'].includes(type) || Math.abs(y - 6) >= 4 ? 3 : 2;
  return ['forest','mountain'].includes(type) || y <= 1 || y >= 11 ? 1 : 0;
}
export function campaignLandscape(map, terrain) {
  if (terrain.id === 'forest') return 1;
  if (['bridge','ford'].includes(terrain.id)) return 0;
  if (terrain.id === 'gate') return 2;
  return [1,1,2,0,1,2,0,1,2][map.order-1] ?? 0;
}
