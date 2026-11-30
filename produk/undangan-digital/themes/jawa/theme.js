// Keraton Jawa: a gold gunungan fills the screen, then parts left and right to reveal the couple's names.
(() => {
  const GUNUNGAN = `<svg viewBox="0 0 200 300" aria-hidden="true">
    <defs><linearGradient id="jwg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E7C27A"/><stop offset="1" stop-color="#A8732C"/></linearGradient></defs>
    <path d="M100 4 C128 52 172 112 184 186 C190 228 172 262 142 284 L58 284 C28 262 10 228 16 186 C28 112 72 52 100 4 Z" fill="url(#jwg)" stroke="#5A3517" stroke-width="3"/>
    <path d="M100 30 V250 M100 80 C80 96 64 118 58 146 M100 80 C120 96 136 118 142 146 M100 120 C84 132 72 150 68 172 M100 120 C116 132 128 150 132 172 M100 160 C88 170 80 186 78 204 M100 160 C112 170 120 186 122 204" fill="none" stroke="#5A3517" stroke-width="2.4" stroke-linecap="round"/>
    <g fill="#5A3517"><circle cx="58" cy="146" r="5"/><circle cx="142" cy="146" r="5"/><circle cx="68" cy="172" r="4"/><circle cx="132" cy="172" r="4"/><circle cx="100" cy="30" r="5"/></g>
    <path d="M74 284 V238 H126 V284 M86 284 V252 H114 V284" fill="#7A4A20" stroke="#5A3517" stroke-width="2.4"/>
    <path d="M70 238 L100 220 L130 238 Z" fill="#7A4A20" stroke="#5A3517" stroke-width="2.4"/>
  </svg>`;
  window.UNDANGAN_THEME = {
    fonts: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;1,500&family=Lora:wght@400;600&family=Marcellus&display=swap',
    openLabel: 'Buka Undangan',
    // Lukisan adegan: taruh latar.webp, pintu.webp, depan.webp di adegan/ (lihat adegan/BACA-SAYA.md). Tambah nama lain ke daftar bila ada.
    adegan: { lapisan: ['latar', 'pintu', 'depan'] },
    script: { family: 'Pinyon Script', url: 'https://fonts.googleapis.com/css2?family=Pinyon+Script&display=swap' }, // ev.huruf = 'script'
    // gunungan outline (0..1 box): frames every portrait and is drawn as a thin gold line
    bingkai: 'M.5 0C.6 .1.93 .22 1 .44V1H0V.44C.07 .22.4 .1.5 0Z',
    open(stage, ev) {
      return new Promise((done) => {
        stage.innerHTML = `<div class="jw-stage kawung"><div class="jw-name">${ev.names.map((n) => n.replace(/[<>&]/g, '')).join(' &amp; ')}</div>
          <div class="jw-half jw-l">${GUNUNGAN}</div><div class="jw-half jw-r">${GUNUNGAN}</div></div>`;
        const s = stage.firstElementChild;
        setTimeout(() => s.classList.add('jw-open'), 700);
        setTimeout(done, 2900);
      });
    },
  };
})();
