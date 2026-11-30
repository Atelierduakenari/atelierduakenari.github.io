"""Paket Buku Tamu untuk halaman Serah Terima (dijalankan tim Dua Kenari di laptop setelah acara).

1. Buka buku tamu acara (halaman moderasi > "Buku tamu & PDF"), tekan "Unduh PDF" -> tersimpan sebagai buku-tamu.pdf.
2. Jalankan (sekali pasang: pip install pymupdf), tujuannya folder `tambahan` acara milik skrip Serah Terima:
     python paket-serah-terima.py "C:/Users/.../Downloads/buku-tamu.pdf" "<folder acara serah terima>/tambahan"
3. Poster Pohon (poster-pohon.png) cukup disalin ke folder `tambahan` yang sama.

Hasil (langsung di folder tujuan, tanpa subfolder; skrip serah-terima membaca semua file di `tambahan`):
  buku-tamu.pdf                    PDF A5 siap cetak
  halaman-001.jpg, halaman-002.jpg gambar per halaman untuk flipbook di halaman Serah Terima
Aman diulang: gambar halaman lama dihapus dulu, tidak ada file dobel.
"""
import shutil, sys
from pathlib import Path

import pymupdf


def main(src, out):
    src, out = Path(src), Path(out)
    if not src.exists():
        sys.exit(f"PDF tidak ditemukan: {src}")
    doc = pymupdf.open(src)   # dicek dulu, supaya PDF rusak tidak ikut masuk ke folder serah terima
    if doc.page_count < 3 or not any(p.get_text().strip() for p in doc):
        sys.exit(f"PDF ini kosong atau hanya {doc.page_count} halaman. Unduh ulang dari halaman buku tamu setelah halamannya selesai dimuat.")
    out.mkdir(parents=True, exist_ok=True)
    pdf = out / "buku-tamu.pdf"
    if src.resolve() != pdf.resolve():
        shutil.copyfile(src, pdf)
    for old in out.glob("halaman-*.jpg"):
        old.unlink()
    for i, page in enumerate(doc, 1):
        page.get_pixmap(dpi=150).save(out / f"halaman-{i:03d}.jpg", jpg_quality=85)
    print(f"Selesai: {doc.page_count} halaman -> {out}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
