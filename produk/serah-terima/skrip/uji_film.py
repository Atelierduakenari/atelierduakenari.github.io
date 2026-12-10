"""Uji film ucapan dengan 50 klip campuran (gaya iPhone/Android, tegak/miring, ada/tanpa suara, rusak) + pesan suara.
Jalankan:  python skrip/uji_film.py [folder-kerja]
Lolos bila: film jadi, ukuran 1920x1080, ada suara, durasi = jumlah klip yang sah (+ judul & penutup), klip rusak dilewati,
dan jalan kedua memakai ulang semua klip (tidak membuat ulang).
"""
import json
import subprocess
import sys
import tempfile
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import film  # noqa: E402

ROOT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(tempfile.gettempdir()) / "uji-film-dua-kenari"
SRC = ROOT / "klip"
SRC.mkdir(parents=True, exist_ok=True)


def ff(*a):
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *a], check=True)


# (nama, w, h, fps, codec, wadah, ada_suara, rotasi, detik)
RESEP = [
    ("iphone-tegak", 1080, 1920, 30, "libx264", "mov", True, 0, 3),
    ("iphone-hevc-60", 1080, 1920, 60, "libx265", "mov", True, 0, 2.5),
    ("iphone-diputar", 1920, 1080, 30, "libx264", "mov", True, 90, 3),  # direkam miring, metadata putar 90
    ("android-miring", 1920, 1080, 30, "libx264", "mp4", True, 0, 3),
    ("podcast-ipad-lanskap", 1920, 1080, 30, "libx264", "mp4", True, 0, 3),  # mode Podcast: 2 tamu sebingkai, mendatar
    ("android-webm", 1280, 720, 25, "libvpx-vp9", "webm", True, 0, 2.5),
    ("android-tegak-720", 720, 1280, 30, "libx264", "mp4", True, 0, 2),
    ("tanpa-suara", 1080, 1920, 30, "libx264", "mp4", False, 0, 2),
    ("persegi", 1080, 1080, 30, "libx264", "mp4", True, 0, 2),
    ("sangat-pendek", 1080, 1920, 30, "libx264", "mp4", True, 0, 0.6),  # < 1 detik: harus dilewati
    ("kecil-lama", 640, 480, 24, "libx264", "mp4", True, 0, 2),
]


def buat_klip():
    klip = []
    warna = ["0xC06C84", "0x6C5B7B", "0x355C7D", "0xF67280", "0x99B898", "0xE8A87C", "0x41B3A3", "0x8D8741"]
    for i in range(50):
        n, w, h, fps, codec, wadah, suara, rot, dur = RESEP[i % len(RESEP)]
        out = SRC / f"{i + 1:02}-{n}.{wadah}"
        if not out.exists():
            args = ["-f", "lavfi", "-i", f"testsrc2=s={w}x{h}:r={fps}:d={dur}", "-f", "lavfi", "-i",
                    f"color=c={warna[i % len(warna)]}:s={w}x{h}:r={fps}:d={dur}"]
            if suara:
                args += ["-f", "lavfi", "-i", f"sine=f={300 + i * 9}:d={dur}"]
            vf = f"[1:v][0:v]blend=all_mode=overlay:all_opacity=0.5,drawtext=fontfile='C\\:/Windows/Fonts/arial.ttf':text='{i + 1} {n}':fontsize={h // 14}:fontcolor=white:x=40:y=40[v]"
            args += ["-filter_complex", vf, "-map", "[v]"]
            if suara:
                args += ["-map", "2:a", "-c:a", "libopus" if wadah == "webm" else "aac"]
            args += ["-c:v", codec, "-pix_fmt", "yuv420p"]
            if codec == "libx265":
                args += ["-tag:v", "hvc1", "-x265-params", "log-level=error"]
            if codec == "libvpx-vp9":
                args += ["-b:v", "1M", "-deadline", "realtime"]
            tmp = out.with_name("tmp-" + out.name)
            ff(*args, str(tmp))
            if rot:
                ff("-display_rotation", str(rot), "-i", str(tmp), "-c", "copy", str(out))
                tmp.unlink()
            else:
                tmp.replace(out)
        klip.append({"path": out, "jenis": "video", "nama": None if i % 3 else f"Tamu {i + 1}"})
    rusak = SRC / "51-rusak.mp4"
    rusak.write_bytes(b"bukan video" * 100)
    klip.insert(20, {"path": rusak, "jenis": "video"})
    for j, (fmt, codec) in enumerate([("m4a", "aac"), ("webm", "libopus"), ("m4a", "aac")]):
        s = SRC / f"suara-{j + 1}.{fmt}"
        if not s.exists():
            ff("-f", "lavfi", "-i", f"sine=f={220 + j * 60}:d={4 + j}", "-af", "tremolo=f=5:d=0.7", "-c:a", codec, str(s))
        klip.insert(10 + j * 15, {"path": s, "jenis": "suara", "nama": ["Bu Ratna", "Om Bambang", "Dimas & Laras"][j]})
    return klip


def main():
    t0 = time.time()
    klip = buat_klip()
    print(f"{len(klip)} file uji siap ({time.time() - t0:.0f} dtk)")
    tema = {"bg": "#F4EBD6", "fg": "#3A2412", "accent": "#8C6420"}
    musik = ROOT / "musik.m4a"
    if not musik.exists():
        ff("-f", "lavfi", "-i", "sine=f=262:d=20", "-f", "lavfi", "-i", "sine=f=330:d=20", "-filter_complex", "amix=2,volume=0.6", str(musik))
    tamu = [f"Tamu {i}" for i in range(1, 61)]
    hasil = ROOT / "film-ucapan.mp4"
    t1 = time.time()
    out, dur, lewat = film.buat_film(klip, hasil, ROOT / "kerja", tema, "Sekar & Wisnu", "6 JUNI 2027", tamu, musik)
    t_pertama = time.time() - t1

    info = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height,r_frame_rate",
                                      "-of", "json", str(out)], capture_output=True, text=True).stdout)["streams"]
    v = next(s for s in info if s["codec_type"] == "video")
    ada_suara = any(s["codec_type"] == "audio" for s in info)
    sah = [k for k in klip if film.probe(k["path"]) and film.probe(k["path"])[0] >= 1]
    print(f"film: {dur:.1f} dtk, {v['width']}x{v['height']} {v['r_frame_rate']} fps, suara={ada_suara}, dilewati={lewat}")
    print(f"waktu pertama: {t_pertama:.0f} dtk")

    # jalan kedua: harus memakai ulang semuanya
    t2 = time.time()
    film.buat_film(klip, hasil, ROOT / "kerja", tema, "Sekar & Wisnu", "6 JUNI 2027", tamu, musik, lapor=lambda *_: None)
    t_kedua = time.time() - t2
    print(f"waktu jalan kedua: {t_kedua:.1f} dtk")

    # lembar cuplikan untuk dilihat mata
    sheet = ROOT / "cuplikan.jpg"
    film._jalan(["-i", str(out), "-vf", f"fps={12 / dur:.5f},scale=480:-1,tile=4x3", "-frames:v", "1", str(sheet)])

    gagal = []
    if (v["width"], v["height"]) != (1920, 1080): gagal.append("ukuran salah")
    if not ada_suara: gagal.append("tanpa suara")
    harus_lewat = [f"{i + 1:02}-sangat-pendek.mp4" for i in range(50) if RESEP[i % len(RESEP)][0] == "sangat-pendek"] + ["51-rusak.mp4"]
    if sorted(lewat) != sorted(harus_lewat):  # dihitung dari RESEP, supaya resep baru tidak merusak uji
        gagal.append(f"yang dilewati tidak sesuai: {lewat}")
    if t_kedua > 10: gagal.append("jalan kedua membuat ulang klip")
    if dur < sum(min(film.probe(k["path"])[0], 90) for k in sah) * 0.95: gagal.append("durasi terlalu pendek")
    print("cuplikan:", sheet)
    print("LOLOS" if not gagal else "GAGAL: " + "; ".join(gagal))
    sys.exit(1 if gagal else 0)


if __name__ == "__main__":
    main()
