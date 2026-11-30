// Sambutan check-in di TV: avatar pixel tamu berjalan masuk dari kiri, berhenti, namanya disambut, lalu keluar ke kanan.
// Berjalan di atas mode apa pun, di jalur bawah layar. Satu tamu sekali tampil; antrean maks 30.
window.TV_SAMBUT = (L) => {
  const wrap = document.createElement('div'); wrap.className = 'tv-sambut'; wrap.setAttribute('aria-live', 'polite');
  wrap.innerHTML = '<canvas aria-hidden="true"></canvas><p class="tv-sambut-msg" hidden></p>';
  document.body.appendChild(wrap);
  const cv = wrap.querySelector('canvas'), ctx = cv.getContext('2d'), msg = wrap.querySelector('p');
  const H = 28;               // tinggi canvas kecil; diperbesar CSS (pixelated) -> avatar ±10% tinggi layar
  let W = 160, cur = null;
  const queue = [];
  function resize() { W = Math.round(H * innerWidth / (innerHeight * 0.2)); cv.width = W; cv.height = H; ctx.imageSmoothingEnabled = false; }
  resize(); addEventListener('resize', resize);

  function next() {
    const name = queue.shift(); if (!name) return;
    cur = { name, spr: BT_AVATAR.sprites(name), x: -14, stopX: Math.round(W * 0.2), t: 0, phase: 'in' };
  }
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    ctx.clearRect(0, 0, W, H);
    if (cur) {
      const speed = 22, step = Math.floor(now / 160) % 2;
      if (cur.phase === 'in') { cur.x += speed * dt; if (cur.x >= cur.stopX) { cur.x = cur.stopX; cur.phase = 'wave'; cur.t = 0; msg.textContent = `Selamat datang, ${cur.name}!`; msg.hidden = false; } }
      else if (cur.phase === 'wave') { cur.t += dt; if (cur.t > 6) { cur.phase = 'out'; msg.hidden = true; } }
      else { cur.x += speed * 1.4 * dt; if (cur.x > W + 14) { cur = null; next(); } }
      if (cur) {
        const moving = cur.phase !== 'wave', bob = cur.phase === 'wave' && Math.floor(now / 400) % 2 ? 1 : 0;
        ctx.drawImage(cur.spr[moving ? step : 0], Math.round(cur.x), H - 16 - bob, 10, 14);
        if (cur.phase === 'wave') { ctx.fillStyle = '#E0455A'; const hx = Math.round(cur.x) + 4, hy = H - 22 - (Math.floor(now / 300) % 3); ctx.fillRect(hx, hy, 1, 1); ctx.fillRect(hx + 2, hy, 1, 1); ctx.fillRect(hx, hy + 1, 3, 1); ctx.fillRect(hx + 1, hy + 2, 1, 1); }
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return { add(name) { if (!name) return; queue.push(name); if (queue.length > 30) queue.shift(); if (!cur) next(); } };
};
