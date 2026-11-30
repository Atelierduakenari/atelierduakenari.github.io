"""Paket Buku Tamu untuk halaman Serah Terima (dijalankan tim Dua Kenari di laptop setelah acara).

1. Buka buku tamu acara (halaman moderasi > "Buku tamu & PDF"), tekan "Unduh PDF" -> tersimpan sebagai buku-tamu.pdf.
2. Jalankan (sekali pasang: pip install pymupdf):
     python paket-serah-terima.py "C:/Users/.../Downloads/buku-tamu.pdf" "D:/Serah/2027-02-14 Laras Bima"

Hasil di folder tujuan (nama file sesuai yang dibaca produk serah-terima):
  buku-tamu.pdf            salinan PDF A5 siap cetak
  buku/halaman-001.jpg ... gambar per halaman untuk flipbook di halaman Serah Terima
  buku-tamu.json           potongan manifest: {"guestbook": {"pdf": ..., "pages": [...]}}
Aman diulang: gambar lama ditimpa, tidak ada file dobel.
"""
import json, shutil, sys
from pathlib import Path

import pymupdf


def main(src, out):
    src, out = Path(src), Path(out)
    if not src.exists():
        sys.exit(f"PDF tidak ditemukan: {src}")
    (out / "buku").mkdir(parents=True, exist_ok=True)
    pdf = out / "buku-tamu.pdf"
    if src.resolve() != pdf.resolve():
        shutil.copyfile(src, pdf)
    doc = pymupdf.open(pdf)
    if doc.page_count < 3 or not any(p.get_text().strip() for p in doc):
        sys.exit(f"PDF ini kosong atau hanya {doc.page_count} halaman. Unduh ulang dari halaman buku tamu setelah halamannya selesai dimuat.")
    for old in (out / "buku").glob("halaman-*.jpg"):
        old.unlink()
    pages = []
    for i, page in enumerate(doc, 1):
        name = f"buku/halaman-{i:03d}.jpg"
        page.get_pixmap(dpi=150).save(out / name, jpg_quality=85)
        pages.append({"src": name})
    manifest = {"guestbook": {"pdf": {"src": "buku-tamu.pdf", "size": pdf.stat().st_size}, "pages": pages}}
    (out / "buku-tamu.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Selesai: {doc.page_count} halaman -> {out}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
