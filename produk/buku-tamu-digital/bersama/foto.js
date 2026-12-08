// Foto besar: tap any <button data-foto="url"> (thumbnail inside) to open the photo full screen; pegas.js grows it out of the thumbnail.
(() => {
  let dlg;
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-foto]'); if (!b) return;
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.className = 'bt-foto'; dlg.dataset.pegas = 'foto';
      dlg.innerHTML = '<img alt=""><button type="button" class="btn">Tutup</button>';
      dlg.querySelector('button').onclick = () => dlg.close();
      dlg.addEventListener('click', (ev) => { if (ev.target === dlg) dlg.close(); }); // tap the dark area closes too
      document.body.append(dlg); window.DK_PEGAS?.pasang(); // set up before the first showModal, or the first open would not animate
    }
    const img = dlg.querySelector('img'), kecil = b.querySelector('img');
    img.src = b.dataset.foto; img.alt = kecil?.alt || 'Foto';
    dlg.setAttribute('aria-label', img.alt);
    dlg.showModal();
  });
})();
