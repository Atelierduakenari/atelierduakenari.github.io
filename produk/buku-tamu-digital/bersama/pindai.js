// Pindai QR dari <video>: BarcodeDetector bila ada (Chrome Android), selain itu jsQR (iPad/iPhone Safari tidak punya BarcodeDetector).
// Pakai: const baca = await BT_PINDAI.detektor(); const teks = await baca(video);  // null = belum ada QR di gambar
window.BT_PINDAI = {
  // QR undangan berisi link (…?e=slug&u=kode) atau kode saja
  kode(teks) { const t = String(teks || '').trim(); try { return new URL(t).searchParams.get('u') || t; } catch { return t; } },
  // Pemindai QR USB/Bluetooth = "keyboard" yang mengetik sangat cepat lalu Enter. Ditangkap di mana pun fokusnya,
  // jadi kru cukup menyorotkan pemindai ke HP tamu. Ketikan manusia (>60 ms per huruf) tidak ikut tertangkap.
  alat(onKode) {
    let buf = '', last = 0, el = null;
    addEventListener('keydown', (e) => {
      if (e.timeStamp - last > 60) { buf = ''; el = e.target; } // a pause starts a new burst
      last = e.timeStamp;
      if (e.key === 'Enter') {
        if (buf.length >= 4) {
          e.preventDefault(); e.stopPropagation();
          if (el && typeof el.value === 'string' && el.value.endsWith(buf)) el.value = el.value.slice(0, -buf.length); // undo its typing in a field
          onKode(BT_PINDAI.kode(buf));
        }
        buf = ''; return;
      }
      if (e.key.length === 1) buf += e.key;
    }, true);
  },
  bisa: !!navigator.mediaDevices?.getUserMedia,
  async detektor() {
    if ('BarcodeDetector' in window) {
      const det = new BarcodeDetector({ formats: ['qr_code'] });
      return async (v) => ((await det.detect(v).catch(() => []))[0]?.rawValue ?? null);
    }
    if (!window.jsQR) await new Promise((ok, no) => document.head.appendChild(Object.assign(document.createElement('script'),
      { src: 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js', integrity: 'sha384-b5Ya4Bq3qCyz39m2ISh+4DxjAIljdeFwK/BsXLuj9gugaNwAcj/ia15fxNZL9Nlx', crossOrigin: 'anonymous', onload: ok, onerror: no })));
    const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
    return async (v) => {
      if (!v.videoWidth) return null;
      const k = Math.min(1, 640 / Math.max(v.videoWidth, v.videoHeight)); // small frame: fast enough on old iPads
      c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k);
      g.drawImage(v, 0, 0, c.width, c.height);
      return window.jsQR(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: 'dontInvert' })?.data ?? null;
    };
  },
};
