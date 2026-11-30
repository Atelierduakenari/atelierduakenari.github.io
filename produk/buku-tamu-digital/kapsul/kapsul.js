// Kapsul waktu untuk pengantin: terkunci sampai ulang tahun pernikahan pertama (dijaga server, bukan hanya tampilan).
// Tim Dua Kenari mengirim link halaman ini lewat WhatsApp pada tanggalnya (lihat moderasi > Kapsul waktu).
(async () => {
  const $ = (s) => document.querySelector(s);
  let ev, c;
  try {
    ev = await BT.event(); await BT.look(true);
    if (!BT.paket().kapsul) return BT.blocked('Paket acara ini belum termasuk kapsul waktu.');
    c = await BT.capsule.open();
  }
  catch (e) {
    $('#loading').hidden = true; $('#failed').hidden = false;
    $('#failed-msg').textContent = /Kode/.test(e.message) ? 'Link kapsul tidak lengkap. Buka dari pesan WhatsApp tim Dua Kenari.' : 'Kapsul belum bisa dibuka. Periksa sinyal lalu muat ulang.';
    return;
  }
  document.title = `Kapsul Waktu · ${BT.names()}`;
  $('#names').textContent = BT.names();
  $('#contoh').hidden = !ev.is_sample;
  const tgl = c.open_on && BT.fmt(`${c.open_on}T12:00:00+08:00`, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  if (!c.count) $('#empty').hidden = false;
  else if (!c.items.length) {
    $('#locked').hidden = false;
    $('#count').textContent = c.count;
    const days = Math.ceil((Date.parse(`${c.open_on}T00:00:00+08:00`) - Date.now()) / 864e5);
    $('#when').textContent = `Bisa dibuka ${tgl}${days > 0 ? `, ${days} hari lagi` : ''}.`;
  } else {
    $('#opened').hidden = false;
    $('#preview').hidden = !c.preview;
    $('#intro').textContent = `Selamat ulang tahun pernikahan pertama! Satu tahun lalu, ${c.items.length} tamu menitipkan pesan ini untuk kalian.`;
    $('#letters').innerHTML = c.items.map((m) => `<li><p>${BT.esc(m.text)}</p><b>${BT.esc(m.name || 'Tamu undangan')}</b></li>`).join('');
  }
  $('#loading').hidden = true; $('#main').hidden = false;
})();
