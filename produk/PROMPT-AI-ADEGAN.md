# Prompt AI untuk gambar adegan undangan (semua adat)

> **Sejak 1 Des 2026 gaya Jawa memakai karya antik asli, bukan AI** (lihat `produk/undangan-digital/themes/jawa/SUMBER-LUKISAN.md` dan `brand/STANDAR-DESAIN.md`). Prompt di bawah hanya cadangan untuk adat yang karya antiknya tidak ditemukan.

Dipakai pemilik untuk membuat gambar adegan undangan sinematik dengan AI (ChatGPT, Gemini, atau Canva AI). Hasilnya diserahkan ke chat Undangan atau chat utama, lalu dipasang di `produk/undangan-digital/themes/<gaya>/adegan/`.

## Cara pakai (dari HP)

1. Pilih adat di bawah, lalu salin **prompt LATAR**. Tempel di ChatGPT (atau Gemini), minta ukuran **tegak 9:16**, lalu unduh hasilnya.
2. Untuk lapisan lain (depan, tengah, pintu, acara, penutup), salin **template lapisan** lalu ganti teks `{…}` dengan elemen adat tersebut.
3. Lapisan yang harus **transparan** (depan, tengah, bingkai): minta "transparent background, PNG". Kalau AI tidak bisa, buat dengan latar putih polos lalu hapus latarnya di Canva (Remove background).
4. Kirim semua gambar ke chat Dua Kenari. Gambar akan diperkecil ke WebP, dipotong, dan diberi nama otomatis.

Aturan:
- **Jangan menyalin** gambar atau nama vendor lain (Simanten, invitingart, dan lain-lain). Jangan menulis "in the style of <vendor>".
- **Tanpa teks atau tulisan** di gambar. Nama dan tanggal dipasang oleh kode.
- **Tanpa orang dan wajah** di lapisan latar, karena foto pasangan dipasang terpisah.
- **Tokoh berlisensi tidak boleh** (Spider-Man, Disney, Marvel, anime, dan sejenisnya).
- **Adat dengan benda sakral** (Toraja, Dayak, Kutai, Bali): pakai ornamen dan arsitektur saja. Benda ritual, figur sakral, dan burung enggang tidak dipakai, kecuali keluarga klien setuju.

## Gaya dasar (sudah ada di setiap prompt)

> vintage antique hand-painted illustration, soft watercolor and gouache on aged cream paper, delicate fine linework, muted earthy palette with gold accents, dreamy morning mist, highly detailed, elegant wedding invitation background, vertical 9:16 composition, empty space in the upper-middle for a title, no text, no letters, no people, no watermark

## Lapisan dan nama file

| File | Isi | Transparan? |
|---|---|---|
| `latar.webp` | Pemandangan utama: bangunan adat dan alam | tidak |
| `tengah-kiri.webp` / `tengah-kanan.webp` | Ornamen samping (gunungan, ukiran, tiang, tanaman tinggi) | **ya** |
| `depan.webp` | Bunga dan dedaunan di bawah serta pojok, tirai di atas | **ya** |
| `pintu.webp` | Satu daun pintu atau gerbang adat (sisi kanan dicerminkan oleh kode) | tidak |
| `acara.webp` | Adegan untuk bagian jadwal acara (pelaminan, aula) | tidak |
| `penutup.webp` | Adegan penutup (candi, bukit, matahari terbenam) | tidak |

Untuk gaya `jawa-keraton` yang sudah ada: `gebyok` = `pintu`, `pelaminan` = `acara`, `candi` = `penutup`.

## Template lapisan (ganti `{…}`)

- **DEPAN:** `foreground frame of {BUNGA DAN DAUN} hanging from the top corners and growing from the bottom edge, {TIRAI ATAU KAIN} draped at the top, isolated on transparent background, PNG, vintage antique hand-painted watercolor illustration, delicate gold accents, center completely empty, no text, no people`
- **TENGAH (satu sisi):** `tall decorative side ornament: {ORNAMEN SAMPING}, standing upright, isolated on transparent background, PNG, vintage antique hand-painted watercolor illustration, gold details, no text, no people`
- **PINTU:** `one tall ornate {PINTU ATAU GERBANG} door panel, front view, filling the whole frame, carved wood with gold leaf details, vintage antique hand-painted illustration, no text, no people, vertical 9:32`
- **ACARA:** `{RUANG ACARA ADAT}, elegant decorated wedding stage with flowers, empty, vintage antique hand-painted watercolor illustration on aged cream paper, muted palette with gold accents, vertical 9:16, no text, no people`
- **PENUTUP:** `{PEMANDANGAN PENUTUP} at golden sunset, birds flying far away, vintage antique hand-painted watercolor illustration on aged cream paper, dreamy mist, vertical 9:16, empty sky at top for text, no text, no people`

---

## Adat Nusantara

### Jawa (Keraton Solo/Yogya)
- **LATAR:** `A grand Javanese joglo pendopo pavilion with carved teak pillars and a tiered roof, flanked by banyan trees and jasmine, golden janur decorations, misty mountain in the far background, vintage antique hand-painted illustration, soft watercolor and gouache on aged cream paper, delicate fine linework, muted earthy palette with gold accents, dreamy morning mist, highly detailed, elegant wedding invitation background, vertical 9:16 composition, empty space in the upper-middle for a title, no text, no letters, no people, no watermark`
- Bunga: melati, kantil, mawar merah tua · Tirai: beludru marun · Samping: gunungan wayang berukir emas · Pintu: pintu gebyok ukir Jepara · Acara: pelaminan basahan dengan gebyok emas · Penutup: candi Prambanan bersiluet

### Sunda
- **LATAR:** `A traditional Sundanese imah panggung house with julang ngapak roof beside terraced rice fields and bamboo groves, a calm pond with lotus, Mount Tangkuban Perahu in soft mist, vintage antique hand-painted illustration, soft watercolor and gouache on aged cream paper, delicate fine linework, muted earthy palette with gold accents, dreamy morning mist, highly detailed, elegant wedding invitation background, vertical 9:16 composition, empty space in the upper-middle for a title, no text, no letters, no people, no watermark`
- Bunga: melati, sedap malam, daun pisang · Tirai: kain batik mega mendung · Samping: rumpun bambu dan janur · Pintu: pintu kayu Sunda berukir sederhana · Acara: pelaminan siger Sunda · Penutup: sawah berundak saat senja

### Betawi
- **LATAR:** `A traditional Betawi kebaya house with green and yellow gigi balang carved eaves, a wide front porch, ondel-ondel-free courtyard with mango trees and kembang kelapa decorations, vintage antique hand-painted illustration, soft watercolor and gouache on aged cream paper, delicate fine linework, muted earthy palette with gold accents, dreamy morning mist, highly detailed, elegant wedding invitation background, vertical 9:16 composition, empty space in the upper-middle for a title, no text, no letters, no people, no watermark`
- Bunga: mawar, kembang kelapa warna-warni · Tirai: kain merah emas · Samping: tiang dengan lisplang gigi balang · Pintu: pintu rumah kebaya hijau · Acara: pelaminan Betawi merah emas · Penutup: pesisir Teluk Jakarta tempo dulu

### Bali
- **LATAR:** `A Balinese temple courtyard with a candi bentar split gate and tiered meru pagodas, frangipani trees, penjor bamboo decorations, lotus pond, terraced hills and a misty waterfall behind, vintage antique hand-painted illustration, soft watercolor and gouache on aged cream paper, delicate fine linework, muted earthy palette with gold accents, dreamy morning mist, highly detailed, elegant wedding invitation background, vertical 9:16 composition, empty space in the upper-middle for a title, no text, no letters, no people, no watermark`
- Bunga: kamboja, kembang sepatu, lotus · Tirai: kain poleng dan prada emas · Samping: penjor bambu melengkung · Pintu: pintu kori ukir Bali bercat emas · Acara: bale bengong berhias bunga · Penutup: pura di tebing laut saat senja

### Minang
- **LATAR:** `A Minangkabau rumah gadang with sweeping gonjong buffalo-horn roofs and carved wooden walls, beside a waterfall and rice paddies, Mount Marapi in soft mist, hibiscus and orchids, vintage antique hand-painted illustration, soft watercolor and gouache on aged cream paper, delicate fine linework, muted earthy palette with gold accents, dreamy morning mist, highly detailed, elegant wedding invitation background, vertical 9:16 composition, empty space in the upper-middle for a title, no text, no letters, no people, no watermark`
- Bunga: anggrek, kembang sepatu, melati · Tirai: kain songket merah emas · Samping: ukiran kayu motif pucuak rabuang · Pintu: pintu rumah gadang berukir · Acara: pelaminan Minang merah emas dengan tabia · Penutup: Danau Maninjau saat senja

### Batak
- **LATAR:** `A traditional Batak Toba bolon house with a dramatic saddle roof and red-white-black carved gorga ornaments, on the shore of Lake Toba with pine hills and soft mist, vintage antique hand-painted illustration, soft watercolor and gouache on aged cream paper, delicate fine linework, muted earthy palette with gold accents, dreamy morning mist, highly detailed, elegant wedding invitation background, vertical 9:16 composition, empty space in the upper-middle for a title, no text, no letters, no people, no watermark`
- Bunga: bunga hutan putih, pakis · Tirai: kain ulos merah hitam · Samping: panel ukiran gorga · Pintu: pintu rumah bolon berukir gorga · Acara: aula pesta adat dengan ulos · Penutup: Danau Toba dan Pulau Samosir saat senja

### Aceh
- **LATAR:** `A traditional Acehnese rumoh Aceh stilt house with carved wooden panels, beside a white mosque dome in the distance, coconut palms, lush hills and soft mist, vintage antique hand-painted illustration, soft watercolor and gouache on aged cream paper, delicate fine linework, muted earthy palette with gold accents, dreamy morning mist, highly detailed, elegant wedding invitation background, vertical 9:16 composition, empty space in the upper-middle for a title, no text, no letters, no people, no watermark`
- Bunga: melati, mawar · Tirai: kain songket Aceh · Samping: tiang berukir motif Aceh · Pintu: pintu rumoh Aceh berukir · Acara: pelaminan Aceh merah emas · Penutup: pantai Aceh saat senja

### Palembang (Melayu)
- **LATAR:** `A Palembang limas house with stepped floors and golden carved panels, beside the wide Musi river with traditional boats and a grand red bridge silhouette in mist, vintage antique hand-painted illustration, soft watercolor and gouache on aged cream paper, delicate fine linework, muted earthy palette with gold accents, dreamy morning mist, highly detailed, elegant wedding invitation background, vertical 9:16 composition, empty space in the upper-middle for a title, no text, no letters, no people, no watermark`
- Bunga: melati, cempaka · Tirai: kain songket Palembang emas · Samping: panel ukiran limas keemasan · Pintu: pintu limas berukir emas · Acara: pelaminan Aesan Gede · Penutup: Sungai Musi saat senja

### Bugis-Makassar
- **LATAR:** `A traditional Bugis rumah panggung stilt house with a timpalaja layered gable, beside a calm sea bay with pinisi sailing ships at anchor, coconut palms and soft mist, vintage antique hand-painted illustration, soft watercolor and gouache on aged cream paper, delicate fine linework, muted earthy palette with gold accents, dreamy morning mist, highly detailed, elegant wedding invitation background, vertical 9:16 composition, empty space in the upper-middle for a title, no text, no letters, no people, no watermark`
- Bunga: melati, kembang sepatu · Tirai: kain sutra Bugis merah dan hijau · Samping: tiang rumah panggung berukir · Pintu: pintu rumah Bugis berukir · Acara: lamming (pelaminan Bugis) berhias emas · Penutup: kapal pinisi di laut saat senja

### Toraja
- **LATAR:** `A row of Torajan tongkonan houses with boat-shaped curved roofs and geometric carved panels in red, black, white and yellow, terraced rice fields and misty mountains, vintage antique hand-painted illustration, soft watercolor and gouache on aged cream paper, delicate fine linework, muted earthy palette with gold accents, dreamy morning mist, highly detailed, elegant wedding invitation background, vertical 9:16 composition, empty space in the upper-middle for a title, no text, no letters, no people, no buffalo horns display, no watermark`
- Bunga: anggrek hutan, pakis · Tirai: kain tenun Toraja · Samping: panel ukiran pa'ssura geometris · Pintu: pintu tongkonan berukir · Acara: aula dengan kain tenun · Penutup: pegunungan Toraja berkabut

### Banjar
- **LATAR:** `A traditional Banjar bubungan tinggi house with a steep tall roof on stilts, beside a river floating market with jukung boats, nipa palms and soft morning mist, vintage antique hand-painted illustration, soft watercolor and gouache on aged cream paper, delicate fine linework, muted earthy palette with gold accents, dreamy morning mist, highly detailed, elegant wedding invitation background, vertical 9:16 composition, empty space in the upper-middle for a title, no text, no letters, no people, no watermark`
- Bunga: melati, kenanga · Tirai: kain sasirangan hijau kuning · Samping: tiang berukir motif Banjar · Pintu: pintu rumah Banjar berukir · Acara: pelaminan Banjar kuning emas · Penutup: Sungai Martapura saat senja

### Kutai (Samarinda/Tenggarong)
- **LATAR:** `A grand Kutai Malay royal palace pavilion with yellow and gold carved eaves beside the wide Mahakam river, tropical forest and soft morning mist, vintage antique hand-painted illustration, soft watercolor and gouache on aged cream paper, delicate fine linework, muted earthy palette with gold accents, dreamy morning mist, highly detailed, elegant wedding invitation background, vertical 9:16 composition, empty space in the upper-middle for a title, no text, no letters, no people, no watermark`
- Bunga: melati, anggrek hitam Kalimantan · Tirai: kain ulap doyo dan songket kuning · Samping: tiang berukir sulur Kutai · Pintu: pintu istana berukir kuning emas · Acara: pelaminan Kutai kuning emas · Penutup: Sungai Mahakam saat senja

### Dayak
- **LATAR:** `A long Dayak lamin longhouse on stilts with bold curling black, white, yellow and red carved patterns, deep Borneo rainforest, river and soft mist, vintage antique hand-painted illustration, soft watercolor and gouache on aged cream paper, delicate fine linework, muted earthy palette with gold accents, dreamy morning mist, highly detailed, elegant wedding invitation background, vertical 9:16 composition, empty space in the upper-middle for a title, no text, no letters, no people, no hornbills, no ritual objects, no watermark`
- Bunga: anggrek hitam, pakis hutan · Tirai: kain manik-manik motif sulur · Samping: panel ukiran sulur Dayak · Pintu: pintu lamin berukir · Acara: aula lamin berhias manik · Penutup: sungai hutan Kalimantan saat senja

### Peranakan (Tionghoa)
- **LATAR:** `A Peranakan Chinese shophouse mansion with pastel facade, ornate gold carvings, red lanterns, a courtyard with peonies and plum blossoms, misty hills behind, vintage antique hand-painted illustration, soft watercolor and gouache on aged cream paper, delicate fine linework, muted earthy palette with gold accents, dreamy morning mist, highly detailed, elegant wedding invitation background, vertical 9:16 composition, empty space in the upper-middle for a title, no text, no Chinese characters, no letters, no people, no watermark`
- Bunga: peony, bunga plum, anggrek · Tirai: kain sutra merah bordir emas · Samping: lentera merah dan tiang ukir · Pintu: pintu kayu Tionghoa berukir emas · Acara: ruang tamu Peranakan dengan meja altar bunga · Penutup: kolam teratai saat senja

### Islami (umum)
- **LATAR:** `A serene grand mosque courtyard with white domes, slender minarets and pointed arches, reflecting pool, date palms and white roses, soft dawn light and mist, vintage antique hand-painted illustration, soft watercolor and gouache on aged cream paper, delicate fine linework, muted palette of ivory, sage green and gold, highly detailed, elegant wedding invitation background, vertical 9:16 composition, empty space in the upper-middle for a title, no text, no calligraphy, no letters, no people, no watermark`
- Bunga: mawar putih, melati · Tirai: kain sutra hijau tua bersulam emas · Samping: lengkung pintu berpola geometris · Pintu: pintu kayu bergaya Timur Tengah berpola geometris · Acara: aula dengan lengkungan dan lampu gantung · Penutup: kubah masjid saat senja

---

## Non-adat

### Taman Cat Air
- **LATAR:** `A romantic English garden with a white gazebo, climbing roses, wisteria arches and a small lake with swans, soft watercolor illustration on cream paper, pastel palette of blush, sage and ivory, dreamy light, highly detailed, elegant wedding invitation background, vertical 9:16, empty space in the upper-middle for a title, no text, no people, no watermark`

### Modern Minimal
- **LATAR:** `Minimal fine-art botanical composition: a few elegant olive branches and white blossoms on warm off-white textured paper, lots of negative space, soft shadows, refined and calm, vertical 9:16, no text, no people, no watermark`

### Pesta / Sweet Seventeen
- **LATAR:** `A glamorous night garden party with string lights, a starry purple sky, floating balloons and confetti, a decorated arch of flowers and gold drapes, dreamy illustrated style, vertical 9:16, empty space in the upper-middle for a title, no text, no people, no watermark`

### Ulang Tahun Anak (tokoh orisinal)
- **LATAR:** `A cheerful cartoon city skyline at sunset with a friendly ORIGINAL caped kid superhero silhouette flying with a star emblem, balloons and confetti, bright playful colors, children's book illustration, vertical 9:16, empty space in the middle for a big age number and title, no text, no copyrighted characters, no logos, no watermark`
- Alternatif (ganti tokohnya): dinosaurus ramah di hutan, astronot cilik di bulan, putri dan istana awan, kereta api mainan, laut dan ikan lucu.

### Tiket Bioskop
- **LATAR:** `A grand vintage 1950s movie palace interior with red velvet curtains, golden art deco ornaments, a glowing empty cinema screen and rows of plush seats, warm spotlight beams, illustrated style, vertical 9:16, no text, no people, no watermark`

### Surat & Perangko
- **LATAR:** `A vintage writing desk scene from above: aged envelopes, wax seal, postage stamps with flowers, a fountain pen, dried roses and twine on old paper, soft warm light, illustrated style, vertical 9:16, empty space in the middle, no text, no people, no watermark`

### Scrapbook Polaroid
- **LATAR:** `A cozy scrapbook page with washi tape, pressed flowers, empty polaroid frames, ticket stubs and lace on kraft paper, warm nostalgic tones, illustrated style, vertical 9:16, no text, no people, no watermark`

### Vinyl & Kaset
- **LATAR:** `A retro 1970s living room corner with a record player, vinyl records, cassette tapes, a warm lamp and potted plants, film grain, warm amber tones, illustrated style, vertical 9:16, no text, no people, no logos, no watermark`

### Pixel
Tetap memakai gambar pixel buatan kode (8-bit). Tidak perlu AI.
