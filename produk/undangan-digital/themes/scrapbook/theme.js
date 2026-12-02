// Scrapbook Polaroid: a teak desk of keepsakes. Opening: polaroids drop onto the desk and settle into a stack.
// The desk (hub) lets guests open each keepsake; every object jumps to an existing section of the invitation.
(() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.UNDANGAN_THEME = {
    fonts: 'https://fonts.googleapis.com/css2?family=Caveat:wght@600&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Jost:wght@400;500;600&display=swap',
    openLabel: 'Buka undangan',
    // Keraton Jawa standard: panel kit (and a painted scene where the theme has no opener of its own)
    adegan: { pembuka: 'lapis', tutup: 1500, gerak: true, lapisan: ['latar'] },
    hias: { buket: '../hiasan/buket-peony.webp', siluet: [] },
    open(stage, ev) {
      return new Promise((done) => {
        const date = new Intl.DateTimeFormat('id-ID', { timeZone: ev.timezone || 'Asia/Makassar', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(ev.date));
        const caps = [ev.label || 'Undangan', ev.names.join(' & '), date];
        stage.innerHTML = `<div class="sb-stage">${caps.map((c, i) => `<figure class="sb-pol sb-pol-${i}"><div class="sb-photo"></div><figcaption>${esc(c)}</figcaption></figure>`).join('')}</div>`;
        setTimeout(done, 2300);
      });
    },
    hub: {
      art: 'meja.svg',
      alt: 'Meja kayu jati berisi kartu doa, jurnal, polaroid, kartu tanggal, dan amplop bersegel',
      title: 'Meja kenangan',
      hint: 'Ketuk benda di atas meja untuk membukanya.',
      spots: [
        { to: 'quote', label: 'Doa untuk kami', x: 25, y: 18, w: 32, h: 24 },
        { to: 'wishes', label: 'Buku ucapan', x: 76, y: 24, w: 34, h: 31 },
        { to: 'hero', label: 'Kami berdua', x: 25, y: 52, w: 38, h: 30 },
        { to: 'schedule', label: 'Waktu & tempat', x: 74, y: 59, w: 37, h: 25 },
        { to: 'rsvp', label: 'Balas undangan', x: 50, y: 85, w: 48, h: 22 },
      ],
    },
  };
})();
