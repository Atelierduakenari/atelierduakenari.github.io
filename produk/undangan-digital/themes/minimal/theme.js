// Modern Minimal: the couple's names set letter by letter, then a single accent rule draws underneath.
(() => {
  window.UNDANGAN_THEME = {
    fonts: 'https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,500;1,6..96,500&family=Jost:wght@400;500;600&display=swap',
    openLabel: 'Buka undangan',
    open(stage, ev) {
      return new Promise((done) => {
        const text = `${ev.names[0]} & ${ev.names[1] || ''}`.trim();
        // Letters animate one by one, but each word stays together so a name never breaks across lines.
        let i = 0;
        const letters = text.split(' ').map((word) => `<span style="display:inline-block;white-space:nowrap;opacity:1;animation:none;transform:none">${[...word].map((ch) => {
          const safe = ch.replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
          return `<span${ch === '&' ? ' class="amp"' : ''} style="animation-delay:${i++ * 55}ms">${safe}</span>`;
        }).join('')}</span>`).join(' ');
        stage.innerHTML = `<div class="mn-stage"><div><div class="mn-word">${letters}</div><div class="mn-rule"></div></div></div>`;
        setTimeout(done, 1200 + text.length * 55 + 700);
      });
    },
  };
})();
