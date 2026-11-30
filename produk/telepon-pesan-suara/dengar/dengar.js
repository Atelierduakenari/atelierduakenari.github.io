// Halaman dengar ulang tamu: dengar/?e=<slug>&t=<token>. Token hanya membuka pesan miliknya sendiri (get_my_message).
// LIVE: RPC get_my_message → r2-sign GET (URL sementara) → <audio>. MODE CONTOH: cari pesan di IndexedDB tablet yang sama.
(() => {
  const $ = (s) => document.querySelector(s);
  const q = new URLSearchParams(location.search);
  const slug = (q.get('e') || '').toLowerCase(), token = q.get('t') || '';
  const SB = window.UNDANGAN_CONFIG || {};
  const live = !!(SB.SUPABASE_URL && SB.SUPABASE_ANON_KEY);
  const show = (s) => document.querySelectorAll('[data-state]').forEach((el) => (el.hidden = el.dataset.state !== s));
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  let localMsg;

  async function rpc(fn, args) {
    const r = await fetch(`${SB.SUPABASE_URL}/rest/v1/rpc/${fn}`, {
      method: 'POST', cache: 'no-store',
      headers: { apikey: SB.SUPABASE_ANON_KEY, Authorization: `Bearer ${SB.SUPABASE_ANON_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
    });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  }
  function localFind() {
    return new Promise((res) => {
      const r = indexedDB.open('telepon-pesan-suara', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('messages', { keyPath: 'id' }).createIndex('event_slug', 'event_slug');
      r.onerror = () => res(null);
      r.onsuccess = () => {
        const g = r.result.transaction('messages').objectStore('messages').getAll();
        g.onsuccess = () => res(g.result.find((m) => m.token === token && m.event_slug === slug && !m.deleted) || null);
        g.onerror = () => res(null);
      };
    });
  }
  function head(names, theme) {
    const t = window.DK_TEMA.terapkan(theme || {});
    $('meta[name="theme-color"]').content = t.accent;
    $('#names').textContent = (names || []).join(' & ');
  }
  function ready(name, duration, at, src) {
    $('#meta').textContent = [name && `dari ${name}`, fmt(duration), at && new Date(at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })].filter(Boolean).join(' · ');
    $('#player').src = src;
    show('ready');
  }

  async function load() {
    show('loading');
    if (!/^[a-z0-9-]{3,60}$/.test(slug) || token.length < 16 || token.length > 40) { $('#fail-msg').textContent = 'Link tidak lengkap. Pindai ulang QR dari telepon acara.'; return show('fail'); }
    try {
      if (!live) {
        $('#sample').hidden = false;
        const ev = await fetch(`../../undangan-digital/events/${slug}.json`).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
        head(ev.names, { motif: ev.style, ...ev.theme });
        $('.maker').hidden = ev.kredit === false;
        localMsg = await localFind();
        if (!localMsg) return show('sending');
        return ready(localMsg.guest_name, localMsg.duration, localMsg.created_at, URL.createObjectURL(new Blob([localMsg.audio], { type: localMsg.mime })));
      }
      const m = await rpc('get_my_message', { p_token: token });
      head(m.names, { motif: m.style, ...m.theme });
      $('.maker').hidden = m.kredit === false;
      if (m.status === 'dihapus') return show('deleted');
      if (m.status !== 'ada') return show('sending');
      const r = await fetch(`${SB.SUPABASE_URL}/functions/v1/r2-sign`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB.SUPABASE_ANON_KEY },
        body: JSON.stringify({ mode: 'get', slug, key: token, product: 'telepon-pesan-suara', files: [m.r2_key] }),
      });
      if (!r.ok) throw new Error('r2');
      const { urls } = await r.json();
      ready(m.guest_name, m.duration, m.recorded_at, urls[m.r2_key]);
    } catch {
      $('#fail-msg').textContent = navigator.onLine ? 'Server sedang sibuk. Coba lagi sebentar lagi.' : 'HP Anda sedang offline. Sambungkan internet, lalu coba lagi.';
      show('fail');
    }
  }

  $('#delete').onclick = async () => {
    if (!confirm('Hapus pesan suara ini? Pengantin juga tidak akan bisa mendengarnya lagi.')) return;
    try {
      if (live) await rpc('delete_my_message', { p_token: token });
      else await new Promise((res, rej) => {
        const r = indexedDB.open('telepon-pesan-suara', 1);
        r.onsuccess = () => { localMsg.deleted = true; const tx = r.result.transaction('messages', 'readwrite'); tx.objectStore('messages').put(localMsg); tx.oncomplete = res; tx.onerror = rej; };
        r.onerror = rej;
      });
      $('#player').pause(); show('deleted');
    } catch { alert('Belum berhasil dihapus. Periksa internet, lalu coba lagi.'); }
  };
  $('#again').onclick = $('#retry').onclick = load;
  load();
})();
