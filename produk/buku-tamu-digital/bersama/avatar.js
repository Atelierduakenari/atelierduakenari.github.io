// Avatar pixel tamu (check-in): bentuk & warna dipilih dari nama, jadi tamu yang sama selalu mendapat avatar yang sama.
// Dipakai halaman check-in dan sambutan di TV.
window.BT_AVATAR = (() => {
  const T = {
    jas: [['...pppp...', '..pppppp..', '..hssssh..', '..skssks..', '..ssssss..', '...ssss...', '..bbwwbb..', '.bbbwrbbb.', '.bbbwwbbb.', '.sbbbbbbs.', '..bbbbbb..', '..bb..bb..', '..bb..bb..', '..kk..kk..'],
          ['...pppp...', '..pppppp..', '..hssssh..', '..skssks..', '..ssssss..', '...ssss...', '..bbwwbb..', '.bbbwrbbb.', '.bbbwwbbb.', '.sbbbbbbs.', '..bbbbbb..', '.bb....bb.', '.bb....bb.', '.kk....kk.']],
    kebaya: [['...hhhh...', '..hhhhhh..', '.hhssssh..', '.hskssks..', '.hssssss..', '.h.ssss...', '..bbbbbb..', '.sbbrrbbs.', '..bbbbbb..', '..rrrrrr..', '..rrrrrr..', '.rrrrrrrr.', '.rrrrrrrr.', '..kk..kk..'],
             ['...hhhh...', '..hhhhhh..', '.hhssssh..', '.hskssks..', '.hssssss..', '.h.ssss...', '..bbbbbb..', '.sbbrrbbs.', '..bbbbbb..', '..rrrrrr..', '..rrrrrr..', '.rrrrrrrr.', 'rrrrrrrrrr', '.kk....kk.']],
    hijab: [['...jjjj...', '..jjjjjj..', '.jjssssjj.', '.jjksskjj.', '.jjssssjj.', '.jjjssjjj.', '..jbbbbj..', '.sbbbbbbs.', '..bbbbbb..', '..rrrrrr..', '..rrrrrr..', '.rrrrrrrr.', '.rrrrrrrr.', '..kk..kk..'],
            ['...jjjj...', '..jjjjjj..', '.jjssssjj.', '.jjksskjj.', '.jjssssjj.', '.jjjssjjj.', '..jbbbbj..', '.sbbbbbbs.', '..bbbbbb..', '..rrrrrr..', '..rrrrrr..', '.rrrrrrrr.', 'rrrrrrrrrr', '.kk....kk.']],
  };
  const SKIN = ['#F2C29B', '#E0AC7E', '#C68A5C', '#9C6B45'];
  const HAIR = ['#2B1B12', '#4A2E1E', '#1A1A1A', '#5C3A24'];
  const CLOTH = ['#5E1C26', '#2C4A7A', '#3B6E4A', '#7A4A9A', '#C2733A', '#1F6F78', '#B0405A', '#8A6D3B'];
  const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };

  // Dua frame (diam/melangkah) sebagai canvas 10x14 piksel, siap diperbesar tajam.
  function sprites(name) {
    const h = hash(name.toLowerCase().trim()), kinds = Object.keys(T), kind = kinds[h % 3];
    const pal = {
      s: SKIN[(h >>> 3) % 4], h: HAIR[(h >>> 5) % 4], p: (h >>> 7) % 2 ? '#1A1A1A' : HAIR[(h >>> 5) % 4], k: '#1A1A1A',
      b: CLOTH[(h >>> 9) % 8], r: CLOTH[(h >>> 13) % 8], w: '#F7F1E3', j: CLOTH[(h >>> 17) % 8],
    };
    if (pal.r === pal.b) pal.r = CLOTH[((h >>> 13) + 3) % 8];
    return T[kind].map((rows) => {
      const c = document.createElement('canvas'); c.width = 10; c.height = 14;
      const g = c.getContext('2d');
      rows.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } }));
      return c;
    });
  }
  return { sprites };
})();
