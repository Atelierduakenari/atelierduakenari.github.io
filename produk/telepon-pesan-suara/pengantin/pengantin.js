// Kotak surat suara pengantin (FITUR-200 no. 80): pengantin/?e=<slug>&k=<kunci dengar dari pemilik (audio_new_listen_key)>.
// LIVE: audio_inbox → r2-sign GET (kunci pengantin, maks. 200 file per panggilan) → daftar + "Putar semua".
// MODE CONTOH (tanpa server / tanpa kunci di acara contoh): pesan dari IndexedDB tablet yang sama.
(() => {
  const $ = (s) => document.querySelector(s);
  const q = new URLSearchParams(location.search);
  const slug = (q.get('e') || '').toLowerCase(), key = q.get('k') || '';
  const SB = window.UNDANGAN_CONFIG || {};
  const live = !!(SB.SUPABASE_URL && SB.SUPABASE_ANON_KEY) && !!key;
  const show = (s) => document.querySelectorAll('[data-state]').forEach((el) => (el.hidden = el.dataset.state !== s));
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  let items = [], cur = -1, all = false;

  async function rpc(fn, args) {
    const r = await fetch(`${SB.SUPABASE_URL}/rest/v1/rpc/${fn}`, {
      method: 'POST', cache: 'no-store',
      headers: { apikey: SB.SUPABASE_ANON_KEY, Authorization: `Bearer ${SB.SUPABASE_ANON_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
    });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || `HTTP ${r.status}`);
    return r.json();
  }
  const localAll = () => new Promise((res) => {
    const r = indexedDB.open('telepon-pesan-suara', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('messages', { keyPath: 'id' }).createIndex('event_slug', 'event_slug');
    r.onerror = () => res([]);
    r.onsuccess = () => { const g = r.result.transaction('messages').objectStore('messages').index('event_slug').getAll(slug); g.onsuccess = () => res(g.result.filter((m) => !m.deleted)); g.onerror = () => res([]); };
  });

  async function load() {
    show('loading');
    if (!/^[a-z0-9-]{3,60}$/.test(slug)) { $('#fail-msg').textContent = 'Link tidak lengkap. Minta link kotak suara ke Atelier Dua Kenari.'; return show('fail'); }
    try {
      let info;
      if (live) {
        info = await rpc('audio_inbox', { p_slug: slug, p_key: key });
        const keys = info.messages.map((m) => m.r2_key), urls = {};
        for (let i = 0; i < keys.length; i += 200) {
          const r = await fetch(`${SB.SUPABASE_URL}/functions/v1/r2-sign`, {
            method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB.SUPABASE_ANON_KEY },
            body: JSON.stringify({ mode: 'get', slug, key, product: 'telepon-pesan-suara', files: keys.slice(i, i + 200) }),
          });
          if (!r.ok) throw new Error('r2');
          Object.assign(urls, (await r.json()).urls);
        }
        items = info.messages.map((m) => ({ name: m.guest_name, at: m.recorded_at, dur: m.duration, src: urls[m.r2_key] }));
      } else {
        $('#sample').hidden = false;
        info = await fetch(`../../undangan-digital/events/${slug}.json`).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
        if (!info.is_sample) { $('#fail-msg').textContent = 'Link ini tidak lengkap. Minta link kotak suara ke Atelier Dua Kenari.'; return show('fail'); }
        items = (await localAll()).sort((a, b) => a.created_at.localeCompare(b.created_at))
          .map((m) => ({ name: m.guest_name, at: m.created_at, dur: m.duration, src: URL.createObjectURL(new Blob([m.audio], { type: m.mime })) }));
      }
      const t = window.DK_TEMA.terapkan({ motif: info.style, ...info.theme });
      $('meta[name="theme-color"]').content = t.accent;
      $('#names').textContent = (info.names || []).join(' & ');
      $('.maker').hidden = info.kredit === false;
      $('#count').textContent = `${items.length} pesan · ${fmt(items.reduce((s, m) => s + Number(m.dur || 0), 0))}`;
      if (!items.length) return show('empty');
      $('#msgs').replaceChildren(...items.map((m, i) => {
        const li = document.createElement('li'), b = document.createElement('button');
        const when = new Date(m.at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
        b.innerHTML = '<span class="ico" aria-hidden="true">▶</span><span><b></b><span class="t"></span></span><span class="d"></span>';
        b.querySelector('b').textContent = m.name || 'Tamu tanpa nama';
        b.querySelector('.t').textContent = `pukul ${when}`;
        b.querySelector('.d').textContent = fmt(m.dur);
        b.onclick = () => { all = false; play(i); };
        li.append(b); return li;
      }));
      show('ready');
    } catch (e) {
      $('#fail-msg').textContent = !navigator.onLine ? 'Sedang offline. Sambungkan internet, lalu coba lagi.'
        : /Link dengar salah/.test(e.message) ? 'Link ini sudah tidak berlaku. Minta link baru ke Atelier Dua Kenari.' : 'Server sedang sibuk. Coba lagi sebentar lagi.';
      show('fail');
    }
  }

  function play(i) {
    cur = i;
    document.querySelectorAll('.msgs li').forEach((li, k) => li.setAttribute('aria-current', String(k === i)));
    const m = items[i], p = $('#player');
    $('#now-label').textContent = `${i + 1}/${items.length} · ${m.name || 'Tamu tanpa nama'}`;
    p.src = m.src; p.play().catch(() => {});
  }
  $('#player').onended = () => { if (all && cur + 1 < items.length) play(cur + 1); else all = false; };
  $('#play-all').onclick = () => { all = true; play(0); };
  $('#retry').onclick = load;
  load();
})();
