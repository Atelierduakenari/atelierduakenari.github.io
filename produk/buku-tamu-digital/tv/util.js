// Bantuan kecil untuk mode TV dan poster.
window.TV_UTIL = {
  // Angka acak yang sama setiap kali untuk seed yang sama (bentuk pohon tidak berubah-ubah).
  rng: (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296),
  rgb(h) {
    const m = /rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/.exec(h); if (m) return [+m[1], +m[2], +m[3]];
    h = String(h).trim().replace('#', ''); if (h.length === 3) h = [...h].map((c) => c + c).join(''); const n = parseInt(h.slice(0, 6), 16) || 0; return [n >> 16, (n >> 8) & 255, n & 255]; },
  // Campur dua warna hex: t=0 -> a, t=1 -> b. Hasil "rgb(...)" / "rgba(...)".
  mix(a, b, t, alpha = 1) {
    const A = TV_UTIL.rgb(a), B = TV_UTIL.rgb(b), c = A.map((v, i) => Math.round(v + (B[i] - v) * t));
    return alpha < 1 ? `rgba(${c.join(',')},${alpha})` : `rgb(${c.join(',')})`;
  },
};
