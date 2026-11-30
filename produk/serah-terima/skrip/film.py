"""Film ucapan: klip video booth + pesan suara (Telepon) jadi satu film bertema acara.

Resep: setiap klip dibuat seragam (1920x1080 atau 1080x1920, 30 fps, suara 48 kHz, volume disamakan),
klip tegak/miring diberi latar buram dari klip itu sendiri, masuk-keluar memudar lembut, pesan suara jadi
layar warna tema + gelombang suara + nama tamu. Lalu: judul pembuka, semua klip urut waktu, penutup berisi
nama-nama tamu, musik pemilik di bawah suara (otomatis mengecil saat ada orang bicara).

Aman diulang: setiap klip yang sudah jadi disimpan di folder kerja dan dipakai lagi.
"""
import hashlib
import json
import shutil
import subprocess
from pathlib import Path

VERSI = "5"  # naikkan bila resep berubah, supaya klip lama dibuat ulang
UKURAN = {"lebar": (1920, 1080), "tegak": (1080, 1920)}
FPS = 30
ENCODE = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "21", "-pix_fmt", "yuv420p", "-r", str(FPS),
          "-video_track_timescale", "30000", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-ac", "2"]
PUDAR = 0.4
MAKS_KLIP = 90  # detik; klip lebih panjang dipotong


def _jalan(args, cwd=None):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *args], cwd=cwd, capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError(r.stderr.strip()[-800:] or "ffmpeg gagal")


def periksa_ffmpeg():
    if not shutil.which("ffmpeg") or not shutil.which("ffprobe"):
        raise SystemExit("ffmpeg belum terpasang. Lihat README bagian 'Pasang ffmpeg'.")
    out = subprocess.run(["ffmpeg", "-hide_banner", "-h", "filter=drawtext"], capture_output=True, text=True).stdout
    if "text_align" not in out:
        raise SystemExit("Versi ffmpeg terlalu lama. Pasang versi 7 atau lebih baru (lihat README).")


def probe(path):
    """(durasi detik, ada_video, ada_suara) atau None bila file rusak."""
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_type", "-of", "json", str(path)],
                       capture_output=True, text=True)
    try:
        info = json.loads(r.stdout)
        jenis = {s.get("codec_type") for s in info.get("streams", [])}
        dur = float(info["format"]["duration"])
    except (ValueError, KeyError, TypeError):
        return None
    return dur, "video" in jenis, "audio" in jenis


def cari_font(nama, cadangan):
    """Huruf tema dari folder skrip/font/ (unduh .ttf dari Google Fonts), atau huruf bawaan komputer."""
    folder = Path(__file__).parent / "font"
    if nama:
        kunci = nama.lower().replace(" ", "")
        for f in folder.glob("*.[ot]tf"):
            if f.stem.lower().replace(" ", "").replace("-", "").startswith(kunci):
                return f
    for c in cadangan:
        if Path(c).exists():
            return Path(c)
    raise SystemExit(f"Huruf tidak ditemukan. Taruh file .ttf di {folder}")


SERIF = ["C:/Windows/Fonts/georgia.ttf", "/System/Library/Fonts/Supplemental/Georgia.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"]
SANS = ["C:/Windows/Fonts/segoeui.ttf", "/System/Library/Fonts/Supplemental/Arial.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]


def sidik(path):
    """Sidik isi file (bukan tanggalnya): file yang diunduh ulang tetap dikenali sama."""
    h = hashlib.md5()
    with open(path, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def _warna(h, cadangan):
    h = (h or "").strip()
    return "0x" + h[1:7] if len(h) >= 7 and h.startswith("#") else cadangan


class Film:
    def __init__(self, kerja, tema=None, format="lebar"):
        self.kerja = Path(kerja)
        self.kerja.mkdir(parents=True, exist_ok=True)
        self.W, self.H = UKURAN[format]
        t = tema or {}
        self.bg, self.fg, self.ac = _warna(t.get("bg"), "0xFBF6EC"), _warna(t.get("fg"), "0x2A2320"), _warna(t.get("accent"), "0x8A6D3B")
        # Huruf disalin ke folder kerja supaya ffmpeg tidak repot dengan spasi/titik dua di jalur Windows.
        shutil.copy(cari_font(t.get("font_display"), SERIF), self.kerja / "judul.ttf")
        shutil.copy(cari_font(t.get("font_body"), SANS), self.kerja / "isi.ttf")
        self.format = format
        self.no = 0

    # ---------- teks ----------
    def _teks(self, isi):
        self.no += 1
        nama = f"t{self.no}.txt"
        (self.kerja / nama).write_text(isi, encoding="utf-8")
        return nama

    def _tulis(self, isi, font, ukuran, warna, y, extra=""):
        return (f"drawtext=fontfile={font}.ttf:textfile={self._teks(isi)}:fontsize={ukuran}:fontcolor={warna}:"
                f"x=(w-text_w)/2:y={y}:text_align=C{extra}")

    def _kunci(self, *bagian):
        return hashlib.sha1("|".join(map(str, (VERSI, self.format, self.bg, self.fg, self.ac) + bagian)).encode()).hexdigest()[:16]

    # ---------- segmen ----------
    def klip_video(self, src, nama=None, mulai=0.0, maks=MAKS_KLIP):
        src = Path(src)
        out = self.kerja / f"v-{self._kunci(sidik(src), nama, mulai, maks)}.mp4"
        if out.exists():
            return out
        p = probe(src)
        if not p or not p[1] or p[0] < 1:
            return None  # rusak / terlalu pendek: lewati, jangan gagalkan seluruh film
        mulai = mulai if p[0] - mulai >= 2 else 0.0
        dur = min(p[0] - mulai, maks)
        W, H = self.W, self.H
        args = (["-ss", f"{mulai:.2f}"] if mulai else []) + ["-i", str(src.resolve())]
        if not p[2]:
            args += ["-f", "lavfi", "-t", f"{dur:.3f}", "-i", "anullsrc=r=48000:cl=stereo"]
        a = "1:a" if not p[2] else "0:a"
        label = ""
        if nama:
            label = "," + self._tulis(nama, "isi", H // 26, "white", f"h-{H // 9}",
                                      f":box=1:boxcolor=black@0.35:boxborderw={H // 70}")
        fc = (f"[0:v]fps={FPS},split[a][b];"
              f"[a]scale={W // 8}:{H // 8}:force_original_aspect_ratio=increase,crop={W // 8}:{H // 8},boxblur=6:2,"
              f"scale={W}:{H},eq=brightness=-0.08[bg];"
              f"[b]scale={W}:{H}:force_original_aspect_ratio=decrease,setsar=1[fg];"
              f"[bg][fg]overlay=(W-w)/2:(H-h)/2{label},format=yuv420p,"
              f"fade=t=in:d={PUDAR},fade=t=out:st={dur - PUDAR:.3f}:d={PUDAR}[v];"
              f"[{a}]aresample=48000,aformat=channel_layouts=stereo,dynaudnorm=f=200:g=11:p=0.9:m=8,alimiter=limit=0.95,"
              f"afade=t=in:d=0.3,afade=t=out:st={dur - PUDAR:.3f}:d={PUDAR}[o]")
        tmp = out.with_suffix(".part.mp4")
        _jalan([*args, "-filter_complex", fc, "-map", "[v]", "-map", "[o]", "-t", f"{dur:.3f}", *ENCODE, str(tmp.name)], cwd=self.kerja)
        tmp.replace(out)
        return out

    def klip_suara(self, src, nama=None):
        src = Path(src)
        out = self.kerja / f"s-{self._kunci(sidik(src), nama)}.mp4"
        if out.exists():
            return out
        p = probe(src)
        if not p or not p[2] or p[0] < 1:
            return None
        dur = min(p[0], MAKS_KLIP) + 0.8
        W, H = self.W, self.H
        judul = self._tulis("PESAN SUARA", "isi", H // 28, self.ac, f"{H * 24 // 100}")
        siapa = self._tulis(nama or "Dari seorang tamu", "judul", H // 13, self.fg, f"{H * 31 // 100}")
        fc = (f"[1:a]aresample=48000,aformat=channel_layouts=stereo,dynaudnorm=f=200:g=11:p=0.9:m=8,alimiter=limit=0.95,"
              f"adelay=400|400,apad=whole_dur={dur:.3f},asplit[o0][w];"
              f"[w]showwaves=s={W * 3 // 4}x{H // 5}:mode=cline:rate={FPS}:colors={self.ac}[wv];"
              f"[0:v][wv]overlay=(W-w)/2:{H * 52 // 100},{judul},{siapa},format=yuv420p,"
              f"fade=t=in:d={PUDAR},fade=t=out:st={dur - PUDAR:.3f}:d={PUDAR}[v];"
              f"[o0]afade=t=out:st={dur - PUDAR:.3f}:d={PUDAR}[o]")
        tmp = out.with_suffix(".part.mp4")
        _jalan(["-f", "lavfi", "-i", f"color=c={self.bg}:s={W}x{H}:r={FPS}:d={dur:.3f}", "-i", str(src.resolve()),
                "-filter_complex", fc, "-map", "[v]", "-map", "[o]", "-t", f"{dur:.3f}", *ENCODE, str(tmp.name)], cwd=self.kerja)
        tmp.replace(out)
        return out

    def kartu(self, baris, dur=5.0, kunci="kartu"):
        """baris: [(teks, 'judul'|'isi', ukuran relatif tinggi, 'fg'|'ac')]"""
        out = self.kerja / f"k-{self._kunci(kunci, json.dumps(baris), dur)}.mp4"
        if out.exists():
            return out
        W, H = self.W, self.H
        total = sum(int(H * u) * 1.5 for _, _, u, _ in baris)
        y = (H - total) / 2
        tulis = []
        for teks, font, u, w in baris:
            tulis.append(self._tulis(teks, font, int(H * u), self.fg if w == "fg" else self.ac, f"{int(y)}"))
            y += int(H * u) * 1.5
        fc = f"[0:v]{','.join(tulis)},format=yuv420p,fade=t=in:d=0.8,fade=t=out:st={dur - 0.8:.2f}:d=0.8[v]"
        tmp = out.with_suffix(".part.mp4")
        _jalan(["-f", "lavfi", "-i", f"color=c={self.bg}:s={W}x{H}:r={FPS}:d={dur}", "-f", "lavfi", "-t", str(dur), "-i", "anullsrc=r=48000:cl=stereo",
                "-filter_complex", fc, "-map", "[v]", "-map", "1:a", "-t", str(dur), *ENCODE, str(tmp.name)], cwd=self.kerja)
        tmp.replace(out)
        return out

    def kredit(self, judul, nama_nama, merek="dibuat oleh dua kenari"):
        """Penutup: 'Terima kasih' lalu nama-nama tamu bergulir pelan, diakhiri merek kecil."""
        nama_nama = [n for n in dict.fromkeys(n.strip() for n in nama_nama) if n][:400]
        out = self.kerja / f"c-{self._kunci('kredit', judul, json.dumps(nama_nama), merek)}.mp4"
        if out.exists():
            return out
        W, H = self.W, self.H
        uk = H // 24
        tinggi = len(nama_nama) * uk * 1.6
        laju = H / 9  # piksel per detik
        dur = max(8.0, 3.0 + (H * 0.55 + tinggi) / laju + 3.0)
        atas = self._tulis(judul, "judul", H // 12, self.fg, f"{H * 18 // 100}", ":alpha='min(1,t/1)'")
        daftar = self._tulis("\n".join(nama_nama) or " ", "isi", uk, self.fg, f"h*0.42+{H * 0.12:.0f}-max(0\\,t-3)*{laju:.2f}",
                             f":line_spacing={int(uk * 0.6)}")
        bawah = self._tulis(merek or " ", "isi", H // 32, self.ac, f"h-{H // 10}")
        # nama bergulir hanya terlihat di bawah judul: tutup area atas dengan warna latar
        fc = (f"[0:v]{daftar},drawbox=x=0:y=0:w=iw:h={H * 36 // 100}:color={self.bg}:t=fill,{atas},"
              f"drawbox=x=0:y={H - H // 6}:w=iw:h={H // 6}:color={self.bg}:t=fill,{bawah},"
              f"format=yuv420p,fade=t=in:d=0.8,fade=t=out:st={dur - 1.2:.2f}:d=1.2[v]")
        tmp = out.with_suffix(".part.mp4")
        _jalan(["-f", "lavfi", "-i", f"color=c={self.bg}:s={W}x{H}:r={FPS}:d={dur:.2f}", "-f", "lavfi", "-t", f"{dur:.2f}", "-i", "anullsrc=r=48000:cl=stereo",
                "-filter_complex", fc, "-map", "[v]", "-map", "1:a", "-t", f"{dur:.2f}", *ENCODE, str(tmp.name)], cwd=self.kerja)
        tmp.replace(out)
        return out

    # ---------- rangkai ----------
    def rangkai(self, segmen, hasil, musik=None, lapor=print):
        hasil = Path(hasil)
        segmen = [s for s in segmen if s]
        tanda = {"segmen": [s.name for s in segmen], "musik": None}
        if musik:
            tanda["musik"] = sidik(musik)
        catatan = hasil.with_suffix(".json")
        if hasil.exists() and catatan.exists() and json.loads(catatan.read_text(encoding="utf-8")) == tanda:
            lapor("  film sudah ada dan tidak berubah, dilewati")
            return hasil
        daftar = self.kerja / "daftar.txt"
        daftar.write_text("".join(f"file '{s.name}'\n" for s in segmen), encoding="utf-8")
        gabung = self.kerja / "gabung.mp4"
        _jalan(["-f", "concat", "-safe", "0", "-i", "daftar.txt", "-c", "copy", "gabung.mp4"], cwd=self.kerja)
        total = probe(gabung)[0]
        tmp = hasil.with_suffix(".part.mp4")
        hasil.parent.mkdir(parents=True, exist_ok=True)
        if musik:
            # Musik dikecilkan otomatis setiap ada suara orang (sidechain), lalu memudar di akhir.
            fc = (f"[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.55[m];[0:a]asplit[s][k];"
                  f"[m][k]sidechaincompress=threshold=0.02:ratio=12:attack=20:release=500[md];"
                  f"[s][md]amix=inputs=2:duration=first:normalize=0,afade=t=out:st={max(0, total - 4):.2f}:d=4[a]")
            _jalan(["-i", str(gabung), "-stream_loop", "-1", "-i", str(Path(musik).resolve()), "-filter_complex", fc,
                    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", f"{total:.3f}",
                    "-movflags", "+faststart", str(tmp)])
        else:
            _jalan(["-i", str(gabung), "-c", "copy", "-movflags", "+faststart", str(tmp)])
        tmp.replace(hasil)
        catatan.write_text(json.dumps(tanda), encoding="utf-8")
        gabung.unlink(missing_ok=True)
        return hasil


def buat_film(klip, hasil, kerja, tema, nama_pasangan, tanggal, nama_tamu, musik=None, format="lebar", lapor=print,
              merek="dibuat oleh dua kenari", judul="FILM UCAPAN"):
    """klip: daftar dict {path, jenis: 'video'|'suara', nama} sudah urut waktu. Mengembalikan (path, durasi, dilewati)."""
    periksa_ffmpeg()
    f = Film(kerja, tema, format)
    seg = [f.kartu([(judul, "isi", 0.036, "ac"), (nama_pasangan, "judul", 0.11, "fg"), (tanggal, "isi", 0.04, "fg")],
                   dur=5.5, kunci="pembuka")]
    dilewati = []
    for i, k in enumerate(klip, 1):
        try:
            if k["jenis"] == "kartu":  # mis. pertanyaan wawancara sebelum jawaban-jawabannya
                s = f.kartu([(t, "judul", 0.055, "fg") for t in k["baris"]], dur=3.5, kunci="teks")
            elif k["jenis"] == "video":
                s = f.klip_video(k["path"], k.get("nama"))
            else:
                s = f.klip_suara(k["path"], k.get("nama"))
        except RuntimeError as e:  # satu klip bermasalah tidak boleh menggagalkan seluruh film
            lapor(f"  klip {Path(k.get('path', 'kartu')).name} gagal diolah, dilewati: {str(e).splitlines()[0][:120]}")
            s = None
        if s:
            seg.append(s)
        else:
            dilewati.append(Path(k.get("path", "kartu")).name)
        if i % 10 == 0 or i == len(klip):
            lapor(f"  klip {i}/{len(klip)} siap")
    seg.append(f.kredit("Terima kasih", nama_tamu, merek))
    out = f.rangkai(seg, hasil, musik, lapor)
    return out, probe(out)[0], dilewati


def buat_highlight(klip, hasil, kerja, tema, nama_pasangan, tanggal, musik=None, merek="dibuat oleh dua kenari", lapor=print):
    """Video tegak 9:16 maksimal 60 detik untuk Instagram pengantin: judul, potongan 4,5 detik dari
    paling banyak 10 klip video (tersebar dari awal sampai akhir acara), penutup. None bila tidak ada klip video."""
    periksa_ffmpeg()
    video = [k for k in klip if k["jenis"] == "video"]
    if not video:
        return None
    langkah = max(1, len(video) // 10)
    pilih = video[::langkah][:10]
    f = Film(kerja, tema, "tegak")
    seg = [f.kartu([(nama_pasangan, "judul", 0.055, "fg"), (tanggal, "isi", 0.022, "ac")], dur=3.5, kunci="hl-pembuka")]
    for k in pilih:
        try:
            seg.append(f.klip_video(k["path"], None, mulai=0.5, maks=4.5))
        except RuntimeError:
            pass
    seg.append(f.kartu([("TERIMA KASIH", "isi", 0.022, "ac"), (nama_pasangan, "judul", 0.05, "fg")] +
                       ([(merek, "isi", 0.016, "ac")] if merek else []), dur=4, kunci="hl-tutup"))
    return f.rangkai(seg, hasil, musik, lapor)
