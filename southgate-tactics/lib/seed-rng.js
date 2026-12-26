/** Campaign combat RNG — keep in sync with ashlamp-server southgate-pve.js / ranked rules.rng */
export function rng(seed) {
  let n = seed >>> 0;
  return () => {
    let a = (n = (n + 0x6d2b79f5) >>> 0);
    a = Math.imul(a ^ (a >>> 15), a | 1);
    a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
    return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
  };
}

export function mixSeed(seed, salt) {
  let h = (seed >>> 0) ^ 0x9e3779b9;
  const s = String(salt);
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 0x85ebca6b) >>> 0;
  }
  h = (h ^ (h >>> 13)) >>> 0;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
