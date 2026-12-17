# Loket Riuh (EN: Counter Rush)

Game manajemen kantor cabang bank, bagian dari Rhadzor Arcade. Nasabah masuk dari pintu membawa kebutuhan, dan pemain memasang loket untuk melayaninya. Dua nyawa: kas (kalah di bawah −300 rb) dan reputasi (kalah di 0). Satu hari = 75 detik permainan (08.00–15.00). Jam 15.00 pintu ditutup, nasabah yang masih di dalam tetap dilayani (paling lama 14 detik), lalu gaji dan kredit macet dipotong dan muncul laporan harian berisi pilihan satu dari tiga kebijakan.

Gagasan permainan (trafik bertipe, dua nyawa, tombol 3×, tips saat kalah) terilhami pshenok/server-survival (MIT). Kodenya ditulis sendiri, tidak disalin. Purwarupa dibuat 16 Des 2026; belum punya repo, Pages, maupun kartu di studio.

## Kebutuhan dan loket bertahap
| Hari | Kebutuhan baru | Dilayani di |
|---|---|---|
| 1 | Setor S, Tarik T, Rekening R | Teller (S,T), ATM (T), CS (R). Kursi tunggu tersedia. |
| 2 | Kredit K, penipu | CS lalu Analis (K→K2). Analis dan Satpam terbuka. |
| 3 | Angsuran A, Komplain ! | Teller (A); CS (!). Komplain datang dari 35% nasabah yang pulang kesal. |
| 4 | Deposito ★ (nasabah prioritas) | Meja Prioritas saja (di bilah alat: "VIP"). |
| 5 | Bayar tagihan B | Teller atau ATM (ATM kosong tetap bisa melayani B). |
| 6 | Kejadian kunjungan Direksi | — |

Kejadian (`EVENTS`, mulai hari 2, menurut `day`): gajian, promo Tamasha, core banking lambat (bisa dihentikan dengan biaya), rombongan penipu (hari 3), listrik padam (hari 4, ATM mati, bisa dihentikan dengan genset), kunjungan Direksi (hari 6, nasabah kesal dihitung dua kali, +10 reputasi kalau lolos tanpa keluhan).

## Stack
- Satu berkas `index.html`: CSS, overlay HTML, JS (kanvas 2D, Web Audio sintetis). Tanpa build.
- Font Google: Big Shoulders Display (angka, judul), DotGothic16 (papan teks berjalan, papan antrean, jam), Plus Jakarta Sans (teks).
- Bahasa lewat `I18N` + `data-key`, pilihan di localStorage `rhadzor-lang`. Label bilah alat bisa dipendekkan lewat kunci `tb_<loket>`. Simpanan: `lr_best`, `lr_muted`.

## Struktur index.html
- `ST`: harga, gaji, kebutuhan yang dilayani, lama layanan, dan `day` terbuka per loket. `INCOME`, `WHO`, `NEED_DAY` per kebutuhan. `LV_*`: efek tingkat 1–3. `PERK`: kebijakan harian. `EXT_COST`: harga perluasan kantor.
- Semua kabar (kejadian, petunjuk, peringatan, jam tutup) tampil di papan teks berjalan `#ticker` di antara HUD dan lantai, **tidak boleh menumpang di atas papan**. Prioritas di `updTicker()`: kejadian > tutup > kabar baik > petunjuk > peringatan (`alertMsg`) > pesan bank berganti.
- Ketuk loket = menu kecil `#pop` (tingkatkan, isi ulang ATM, bongkar). ATM kosong yang diketuk langsung diisi ulang.
- Harga loket naik 8% per loket sejenis yang sudah ada (`costOf`). Loket baru perlu `READY`=4 detik orientasi sebelum melayani; satpam baru masuk dari pintu lalu berjalan ke pos.
- Satpam: `s.g` posisi orangnya, `s.gs` = post / chase / escort. Hanya memeriksa penipu saat di pos; selama menggiring penipu ke pintu, posnya kosong.
- Kursi tunggu: nasabah yang tak mendapat loket duduk di kursi kosong terdekat (kesabaran berkurang 0,45×). `c.spot` = seat / stand.
- Buku kredit `loans` (berisi tingkat Analis yang menyetujui). Debitur kembali sebagai A; tiap sore tiap kredit bisa macet dengan peluang `NPL[lv]`.
- Perluasan kantor (di laporan harian): tegak menambah baris di sisi jauh dari pintu (semua `cy` digeser +1), mendatar menambah kolom di kanan. `ext` dibaca `layoutFor()`.
- Jalan nasabah lurus tanpa pencarian jalur (`shortcut: tidak menghindari meja, tingkatkan kalau denah diberi dinding`). `separate()` mendorong nasabah yang berdiri/berjalan supaya tidak bertumpuk (yang dekat pintu dikecualikan supaya tetap bisa keluar).
- Putaran: dt dibatasi 0,1 detik; 3× dijalankan sebagai tiga sub-langkah `update(dt)`. Laporan harian menghentikan `update` lewat `between`.
- Gerak (kosmetik): `moveTo` mempercepat/memperlambat, fase langkah `ph` mengikuti jarak tempuh (kaki tidak meluncur), arah hadap `fa` berbelok halus lewat `turn()`. `person()` menggambar pose (`fwd` menyerahkan berkas, `up` angkat tangan, `phone`), ekspresi `mood`, tongkat lansia, kacamata, tas, dasi nasabah prioritas. `flies` = uang/berkas berpindah tangan. Pintu kaca geser `doorO`. Sore makin jingga, listrik padam meredup.

## Jebakan
- `.overlay:not(.on) *{pointer-events:none !important}` wajib dipertahankan (pelajaran dari game Arcade lain).
- Posisi nasabah dalam piksel; sesudah `resize` atau perluasan mereka berjalan ke posisi baru, tidak dipindah seketika.
- Nama kelas CSS dipakai bersama antara bilah alat dan laporan pernah bentrok (`.nw`); kotak "Mulai besok" sekarang `.dnew`.

## Keseimbangan (diukur 17 Des 2026)
- Kedatangan: interval `max(0,06; 3,0×0,8^(hari−1)) × (1,25 − rep/200) / rush()`. `rush()` = gelombang ramai jam 08.00 dan 12.00. Tak ada batas atas lagi; luas lantai yang jadi pembatas. Lobi berisi 90 orang = nasabah baru balik badan (−0,5 reputasi).
- Kesabaran `28 − min(14, (hari−1)×1,4)` detik. Tambahan reputasi per layanan `max(0,15; 0,6×0,9^(hari−1))`. Gaji naik 14%/hari.
- Bot `uji/bot-keseimbangan.js` (5 permainan per gaya, dijalankan lewat `periksa.py --aksi "skrip:…"`): pemain malas (1 teller + 1 CS) kalah hari 3–4; bot yang langsung membangun saat antrean ≥3 kalah hari 15–22; bot yang bereaksi tiap 8 detik kalah hari 15–19. Hampir semua karena reputasi. Bot bereaksi lebih cepat dari manusia.
- Belum beres: hari 5–12 masih tenang untuk pemain yang rajin membangun (bot nyaris nol nasabah kesal), dan kas pemain kuat tetap menumpuk puluhan juta di akhir walau sudah ada peningkatan dan perluasan.
