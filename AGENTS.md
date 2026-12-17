# Loket Riuh (EN: Counter Rush)

Game manajemen kantor cabang bank, bagian dari Rhadzor Arcade. Nasabah masuk dari pintu dengan kebutuhan Setor (S), Tarik (T), Rekening (R), atau Kredit (K). Pemain memasang Teller, ATM, CS, Analis, dan Satpam. Dua nyawa: kas (kalah di bawah −300 rb) dan reputasi (kalah di 0). Satu hari = 75 detik permainan (08.00–15.00); gaji dipotong tiap sore. Kejadian mendadak mulai hari 2: gajian, promo Tamasha, core banking lambat (bisa diakhiri dengan "Telepon TI"), dan rombongan penipu (mulai hari 3).

Gagasan permainan (trafik bertipe, dua nyawa, tombol 3×, tips saat kalah) terilhami pshenok/server-survival (MIT). Kodenya ditulis sendiri, tidak disalin. Purwarupa dibuat 16 Des 2026; belum punya repo, Pages, maupun kartu di studio.

## Stack
- Satu berkas `index.html`: CSS, overlay HTML, JS (kanvas 2D, Web Audio sintetis). Tanpa build.
- Font Google: Big Shoulders Display (angka, judul), DotGothic16 (papan antrean LED dan jam), Plus Jakarta Sans (teks).
- Bahasa lewat `I18N` + `data-key`, pilihan di localStorage `rhadzor-lang`. Simpanan: `lr_best`, `lr_muted`.

## Struktur index.html
- `ST`: harga, gaji, kebutuhan yang dilayani, dan lama layanan per stasiun. `INCOME`: pendapatan per kebutuhan. `EVENTS`: kejadian. Konstanta keseimbangan di bawahnya (`DAY`, `CAP`, `PATIENCE`, `CATCH`, …).
- Kredit dua tahap: K dilayani CS, lalu berubah jadi K2 dan diarahkan ke Analis. Pendapatan kredit baru masuk di Analis.
- Denah: tegak (HP) 6×9 dengan pintu di bawah; mendatar 11×7 dengan pintu di kiri. Dipilih saat `reset()`, tidak berganti di tengah permainan.
- Jalan nasabah lurus tanpa pencarian jalur (`shortcut: tidak menghindari meja, tingkatkan kalau denah diberi dinding`).
- Putaran: dt dibatasi 0,1 detik; 3× dijalankan sebagai tiga sub-langkah `update(dt)` supaya kedatangan tetap akurat.
- Lapisan umpan balik visual (kosmetik, tak memengaruhi simulasi): `parts` partikel letusan (koin, bintang tangkapan, uap kesal), `doorT` ayunan daun pintu, `dayFlash` sorotan emas pergantian hari. Nasabah/pegawai digambar `person()` dengan rambut/kerudung, lengan-kaki berayun, dan arah hadap (`fx`/`fy`; menghadap menjauh = punggung kepala). Petugas menghadap nasabah yang dilayani, satpam menghadap nasabah terdekat. Suasana ruangan: karpet merah berpanah dari pintu (`drawCarpet`), dinding dua nada berlis kuningan, kolam cahaya lampu di lantai (`makeFloor`).

## Jebakan
- `.overlay:not(.on) *{pointer-events:none !important}` wajib dipertahankan (pelajaran dari game Arcade lain).
- Posisi nasabah dalam piksel; sesudah `resize` mereka berjalan ke posisi baru, tidak dipindah seketika.

## Keseimbangan (diukur 16 Des 2026, simulasi `update(0.1)` di denah 6×9)
- Kedatangan: interval `max(0,22; 3,0×0,8^(hari−1)) × (1,25 − rep/200)`; reputasi tinggi menarik lebih banyak nasabah. Penipu `min(0,28; 0,04 + hari×0,025)` mulai hari 2. Kesabaran `28 − min(10, (hari−1)×1,6)` detik. Gaji naik 12%/hari.
- Hasil: 1 teller saja kalah hari 3–4 (reputasi). Pemain bertahap wajar (teller+CS+satpam hari 1, analis hari 2, tambah loket tiap hari) kalah hari 9–13, selalu karena reputasi.
- Belum beres: kas pemain yang bertahan menumpuk (10–19 jt di akhir) karena tidak ada yang bisa dibeli selain loket baru. Butuh tempat belanja (mis. peningkatan loket) sebelum menyetel ulang angka.
