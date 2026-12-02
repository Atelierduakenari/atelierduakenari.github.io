// Umpan balik bersama: getar 10 ms + riak di setiap tekanan, dan pembantu untuk aksi yang menunggu jaringan.
const diam = matchMedia('(prefers-reduced-motion: reduce)');
export const getar = (pola = 10) => { try { if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(pola); } catch {} }; // browser menolak getar sebelum ada sentuhan nyata

document.addEventListener('pointerdown', (e) => {
  const el = e.target.closest('button, .btn, [role="button"], .seret, .opsi');
  if (!el || el.disabled || el.getAttribute('aria-busy') === 'true') return;
  getar(10);
  if (diam.matches) return;
  const r = el.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2;
  const k = document.createElement('span');
  k.className = 'riak'; k.setAttribute('aria-hidden', 'true');
  k.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
  el.append(k);
  k.addEventListener('animationend', () => k.remove());
}, { passive: true });
document.addEventListener('change', (e) => { if (e.target.matches('input[type=checkbox], input[type=range], input[type=radio], select')) getar(10); });

// Ulang kelas animasi walau masih menempel dari ketukan sebelumnya.
export function tanda(el, kelas, ms = 800) {
  if (!el) return;
  el.classList.remove(kelas); void el.offsetWidth; el.classList.add(kelas);
  clearTimeout(el[`_t_${kelas}`]); el[`_t_${kelas}`] = setTimeout(() => el.classList.remove(kelas), ms);
}
export const goyang = (el) => { tanda(el, 'goyang', 500); getar([20, 40, 20]); };

// Jalankan aksi async dengan spinner di tombol; berhasil → cincin, gagal → goyang (galat diteruskan ke pemanggil).
// Spinner baru muncul setelah 150 ms supaya aksi cepat tidak berkedip.
export async function proses(el, kerja) {
  if (!el) return kerja();
  if (el.getAttribute('aria-busy') === 'true') return;
  el.setAttribute('aria-busy', 'true');
  const t = setTimeout(() => el.classList.add('memuat'), 150);
  try { const hasil = await kerja(); tanda(el, 'berhasil'); return hasil; }
  catch (err) { tanda(el, 'gagal', 500); getar([20, 40, 20]); throw err; }
  finally { clearTimeout(t); el.classList.remove('memuat'); el.removeAttribute('aria-busy'); }
}
