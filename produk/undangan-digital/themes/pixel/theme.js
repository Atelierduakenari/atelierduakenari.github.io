// Pixel Kenangan: two pixel sprites walk in from both sides, a heart pops, a dialog box greets the guest by name.
// The chiptune is synthesised with WebAudio (an original loop), so there is no music file and no royalty question.
(() => {
  const SPR = {
    groom: ['...hhhh...', '..hhhhhh..', '..hssssh..', '..skssks..', '..ssssss..', '...ssss...', '..bbwwbb..', '.bbbwrbbb.', '.bbbwwbbb.', '.sbbbbbbs.', '..bbbbbb..', '..bb..bb..', '..bb..bb..', '..kk..kk..'],
    groom2: ['...hhhh...', '..hhhhhh..', '..hssssh..', '..skssks..', '..ssssss..', '...ssss...', '..bbwwbb..', '.bbbwrbbb.', '.bbbwwbbb.', '.sbbbbbbs.', '..bbbbbb..', '.bb....bb.', '.bb....bb.', '.kk....kk.'],
    bride: ['...hhhh...', '..hhhhhh..', '.whssssh..', '.wskssksw.', '.wssssssw.', '.w.ssss.w.', '..wwwwww..', '.swwwwwws.', '..wwwwww..', '..wwwwww..', '.wwwwwwww.', '.wwwwwwww.', 'wwwwwwwwww', '..kk..kk..'],
    heart: ['.rr.rr.', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'],
  };
  const PAL = { h: '#3B2416', s: '#F2C29B', k: '#1A1A1A', b: '#2C2F4A', w: '#FFFFFF', r: '#E0455A', g: '#FFC857' };
  const draw = (c, rows, x, y, p) => rows.forEach((row, j) => [...row].forEach((ch, i) => { if (PAL[ch]) { c.fillStyle = PAL[ch]; c.fillRect(x + i * p, y + j * p, p, p); } }));

  let ctx, loop;
  const music = {
    start() {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      ctx.resume();
      const lead = [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1047, 988, 784, 659, 587];
      const bass = [131, 131, 147, 147, 131, 131, 196, 196];
      const step = 0.2;
      const play = () => {
        const t0 = ctx.currentTime + 0.05;
        lead.forEach((f, i) => tone('square', f, t0 + i * step, step * 0.9, 0.035));
        bass.forEach((f, i) => tone('triangle', f, t0 + i * step * 2, step * 1.8, 0.06));
      };
      play(); clearInterval(loop); loop = setInterval(play, lead.length * step * 1000);
    },
    stop() { clearInterval(loop); ctx && ctx.suspend(); },
  };
  function tone(type, f, t, d, v) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + d);
  }

  window.UNDANGAN_THEME = {
    fonts: 'https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@400;600&family=Press+Start+2P&display=swap',
    openLabel: '▶ PRESS START',
    music,
    open(stage, ev, guest) {
      return new Promise((done) => {
        stage.innerHTML = '<div class="px-stage"><canvas></canvas><div class="px-dialog" hidden><b>' + ev.names.join(' & ').toUpperCase() + '</b><p></p><button type="button">▶ Lanjut</button></div></div>';
        const cv = stage.querySelector('canvas'), c = cv.getContext('2d');
        const W = stage.clientWidth, H = stage.clientHeight, dpr = Math.min(3, window.devicePixelRatio || 1);
        cv.width = W * dpr; cv.height = H * dpr; c.scale(dpr, dpr); c.imageSmoothingEnabled = false;
        // Big sprites, standing in the upper half so the dialog box never covers them.
        const p = Math.max(5, Math.round(Math.min(W, 520) / 40)), sw = 10 * p, gy = Math.round(H * 0.5 - 14 * p);
        const t0 = performance.now(), dur = 1800;
        const frame = (now) => {
          const k = Math.min(1, (now - t0) / dur), e = 1 - (1 - k) * (1 - k);
          c.clearRect(0, 0, W, H);
          c.fillStyle = '#3DA35D'; c.fillRect(0, gy + 14 * p, W, 16); c.fillStyle = '#6B4A2B'; c.fillRect(0, gy + 14 * p + 16, W, H);
          const gx = Math.round(-sw + (W / 2 - sw - p + sw) * e), bx = Math.round(W + (W / 2 + p - W) * e), bob = k < 1 && Math.floor(now / 140) % 2 ? p : 0;
          draw(c, k < 1 && Math.floor(now / 140) % 2 ? SPR.groom2 : SPR.groom, gx, gy - bob, p);
          draw(c, SPR.bride, bx, gy - (bob ? 0 : Math.round(p / 2)), p);
          if (k === 1) draw(c, SPR.heart, Math.round(W / 2 - 3.5 * p), gy - 9 * p, p);
          if (k < 1 && !shown) requestAnimationFrame(frame); else dialog();
        };
        requestAnimationFrame(frame);
        // Browsers pause animation frames in background tabs; never leave the guest stuck on the walk.
        let shown = false;
        setTimeout(() => dialog(), dur + 600);
        function dialog() {
          if (shown) return; shown = true;
          const box = stage.querySelector('.px-dialog'), txt = box.querySelector('p'), btn = box.querySelector('button');
          const msg = `Halo, ${guest}!\nKamu diundang ke ${ev.acara || 'pernikahan'} kami.`;
          box.hidden = false; let i = 0;
          const type = setInterval(() => { txt.textContent = msg.slice(0, ++i); if (i >= msg.length) clearInterval(type); }, 28);
          btn.focus();
          btn.onclick = () => { clearInterval(type); done(); };
        }
      });
    },
  };
})();
