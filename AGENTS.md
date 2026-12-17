# Loket Riuh (EN: Counter Rush)

Game manajemen kantor cabang bank, bagian dari Rhadzor Arcade. Nasabah masuk dari pintu membawa kebutuhan, dan pemain memasang loket untuk melayaninya. Dua nyawa: kas (kalah di bawah −300 rb) dan reputasi (kalah di 0). Satu hari = 75 detik permainan (08.00–15.00). Jam 15.00 pintu ditutup, nasabah yang masih di dalam tetap dilayani (paling lama 14 detik), lalu gaji dan kredit macet dipotong dan muncul laporan harian berisi pilihan satu dari tiga kebijakan.

Gagasan permainan (trafik bertipe, dua nyawa, tombol 3×, tips saat kalah) terilhami pshenok/server-survival (MIT). Kodenya ditulis sendiri, tidak disalin. Purwarupa dibuat 16 Des 2026; belum punya repo, Pages, maupun kartu di studio.

## Kebutuhan dan loket bertahap
| Hari | Yang baru | Dilayani di |
|---|---|---|
| 1 | Setor S, Tarik T, Rekening R | Teller (S,T), ATM (T), CS (R). Kursi tunggu tersedia. |
| 3 | Kredit K; Analis dan Satpam terbuka | CS lalu Analis (K→K2). |
| 4 | Penipu (`FRAUD_DAY`) | Dicegat Satpam. |
| 5 | Angsuran A | Teller. |
| 6 | Komplain ! (35% nasabah yang pulang kesal kembali) | CS. |
| 7 | Bayar tagihan B | Teller atau ATM (ATM kosong tetap bisa melayani B). |
| 9 | Deposito ★ (nasabah prioritas) | Meja Prioritas saja (di bilah alat: "VIP"). |
| 11 | Kejadian kunjungan Direksi | — |

Satu hal baru tiap 2–3 hari, atas permintaan pemilik 17 Des 2026 ("jangan terburu-buru, kalah di hari 6"). Jangan dirapatkan lagi tanpa mengukur ulang dengan bot gaya `human`.

Kejadian (`EVENTS`, mulai hari 3, menurut `day`): gajian, promo Tamasha, core banking lambat (bisa dihentikan dengan biaya), rombongan penipu (hari 6), listrik padam (hari 8, ATM mati, bisa dihentikan dengan genset), kunjungan Direksi (hari 11, nasabah kesal dihitung dua kali, +10 reputasi kalau lolos tanpa keluhan). Jeda antarkejadian `max(10, 32 − hari×1,5) + acak 20` detik.

## Stack
- Satu berkas `index.html`: CSS, overlay HTML, JS (kanvas 2D, Web Audio sintetis). Tanpa build.
- Font Google: Big Shoulders Display (angka, judul), DotGothic16 (papan teks berjalan, papan antrean, jam), Plus Jakarta Sans (teks).
- Bahasa lewat `I18N` + `data-key`, pilihan di localStorage `rhadzor-lang`. Label bilah alat bisa dipendekkan lewat kunci `tb_<loket>`. Simpanan: `lr_best`, `lr_muted`.

## Struktur index.html
- `ST`: harga, gaji, kebutuhan yang dilayani, lama layanan, dan `day` terbuka per loket. `INCOME`, `WHO`, `NEED_DAY` per kebutuhan.  `PERK`: kebijakan harian.
- Semua kabar (kejadian, petunjuk, peringatan, jam tutup) tampil di papan teks berjalan `#ticker` di antara HUD dan lantai, **tidak boleh menumpang di atas papan**. Prioritas di `updTicker()`: kejadian > tutup > kabar baik > petunjuk > peringatan (`alertMsg`) > pesan bank berganti.
- Ketuk loket = menu kecil `#pop` (isi ulang ATM, bongkar). ATM kosong yang diketuk langsung diisi ulang.
- Harga loket naik 8% per loket sejenis yang sudah ada (`costOf`). Loket baru perlu `READY`=4 detik orientasi sebelum melayani; satpam baru masuk dari pintu lalu berjalan ke pos.
- Satpam: `s.g` posisi orangnya, `s.gs` = post / chase / escort. Hanya memeriksa penipu saat di pos; selama menggiring penipu ke pintu, posnya kosong.
- Kursi tunggu, seperti bank sungguhan (ambil nomor, duduk, dipanggil): di tiap antrean hanya `STAND`=2 orang terdepan yang berdiri di depan loket; nomor 3 ke belakang duduk di kursi kosong terdekat (`queueSeat`) dan baru berdiri saat gilirannya masuk dua terdepan. Nasabah yang tak kebagian antrean juga duduk; kalau kursi habis, ia berdiri di lantai kosong dekat pintu (`standSpot`, paling dekat 1,2 petak dari pintu supaya mulut pintu tidak tertutup). Kesabaran yang duduk berkurang 0,45×. `c.spot` = seat / stand. Posisi antrean (`slotPos`) dijepit di dalam lantai.
- `loans` = jumlah kredit berjalan. Debitur kembali sebagai A; tiap sore tiap kredit bisa macet dengan peluang `NPL` (5%, separuhnya dengan kebijakan Komite kredit).
- Tidak ada tingkat loket maupun sewa ruko sebelah. Keduanya dicabut 17 Des 2026 atas permintaan pemilik sesudah bot (pemain cepat, sampai hari 60, 4 permainan per kombinasi) menunjukkan keduanya tidak menolong: HP tanpa keduanya hari 55, dengan keduanya 44; laptop 49,8 lawan 42,8. Tingkat menaikkan gaji hampir sebesar percepatannya, dan ruko menambah lantai di sisi jauh dari pintu.
- Lorong (17 Des 2026): nasabah dan satpam berjalan lewat lantai kosong, tidak menembus meja (`goTo` = jalur BFS antarpetak `pathTo`, tikungan dipotong kalau garisnya lapang `lineClear`). Pos satpam boleh dilewati. Petak pintu (`entrances()`: mendatar (0,3), tegak dua petak tengah bawah) hanya untuk satpam. `canPlace` menolak loket yang membuat meja/kursi tak punya petak depan atau memutus lantai kosong dari pintu; papan pratinjau merah dan muncul tulisan "menutup jalan". Tiap meja menghadap petak depannya (`s.front`, petak kosong terdekat ke pintu) dan digambar berputar ke sana; antrean memanjang di lorong menuju pintu (`s.qline`, `slotPos`). `rebuildNav()` tiap pasang/bongkar. `separate()` mendorong nasabah yang berdiri/berjalan supaya tidak bertumpuk, tapi tidak ke dalam meja.
- Target harian (`goal`, `dayGoal(prev)`): 70% dari perkiraan kedatangan, paling banyak jumlah dilayani kemarin +5%, kelipatan 5. Tercapai = bonus kas `100 + hari×30` dan reputasi +2 seketika (`dstat.bonus`, baris sendiri di laporan). HUD kolom TARGET `dilayani/target`, hijau kalau tercapai; tampil juga di HP.
- Putaran: dt dibatasi 0,1 detik; 3× dijalankan sebagai tiga sub-langkah `update(dt)`. Laporan harian menghentikan `update` lewat `between`.
- Gerak (kosmetik): `moveTo` mempercepat/memperlambat, fase langkah `ph` mengikuti jarak tempuh (kaki tidak meluncur), arah hadap `fa` berbelok halus lewat `turn()`. `person()` menggambar pose (`fwd` menyerahkan berkas, `up` angkat tangan, `phone`), ekspresi `mood`, tongkat lansia, kacamata, tas, dasi nasabah prioritas. `flies` = uang/berkas berpindah tangan. Pintu kaca geser `doorO`. Sore makin jingga, listrik padam meredup.

## Jebakan
- `.overlay:not(.on) *{pointer-events:none !important}` wajib dipertahankan (pelajaran dari game Arcade lain).
- Posisi nasabah dalam piksel; sesudah `resize` atau perluasan mereka berjalan ke posisi baru, tidak dipindah seketika.
- Nama kelas CSS dipakai bersama antara bilah alat dan laporan pernah bentrok (`.nw`); kotak "Mulai besok" sekarang `.dnew`.

## Keseimbangan (diukur ulang 17 Des 2026, sesudah pemilik kalah di hari 6)
- Kedatangan: interval `max(0,06; 3,0×0,88^(hari−1)) × (1,25 − rep/200) / rush()`. `rush()` = gelombang ramai jam 08.00 dan 12.00. Tak ada batas atas; luas lantai yang jadi pembatas. Lobi berisi 90 orang = nasabah baru balik badan (−0,25 reputasi).
- Penipu `min(0,25; 0,02 + (hari−4)×0,02)` mulai hari 4. Kesabaran `28 − min(12, (hari−1)×0,7)` detik. Tambahan reputasi per layanan `max(0,15; 0,6×0,95^(hari−1))`. Gaji ×1,08 per hari. Harga loket +6% per loket sejenis.
- Bot `uji/bot-keseimbangan.js` (5 permainan per gaya; `window.LR_STYLES` untuk memilih gaya). Hasil hari kalah: `naive` (1 teller + 1 CS) 6–7; `human` (satu tindakan tiap 12 detik, mendekati pemain biasa) 17–24; `slow` (tiap 8 detik) 32–40; `good` (tiap 3 detik) 33–40. Sesudah antrean duduk (17 Des 2026): `naive` 6–8, `human` 19–23 (sebelumnya diukur ulang 16–23), `slow` 34–40; `good` belum diukur ulang. Sesudah tingkat dan ruko dicabut: `naive` 6–8, `human` 18–23, `slow` 40 (batas uji), `good` 31–40. Sesudah lorong dan target harian (17 Des 2026, final): `naive` 6–8, `human` 17–20, `slow` 33–40, `good` 30–36.
- Denah terbaik di laptop sesudah ada lorong (bot rencana tetap, 12 permainan): "sisir", yaitu meja di baris 0/2/4/6 diselingi lorong di baris 1/3/5, dengan kolom 1 sebagai lorong tegak ke pintu; satpam di (0,3), (1,3), (1,2); tiga bangku di (5,3)–(7,3). Rata-rata hari 27,3 (22–33), target harian tercapai ±24 dari 27 hari. Denah rakus (petak sah terdekat pintu) 26,1 dengan sebaran 18–31. Panduan bergambar: `Pictures/loket-riuh-panduan-hari.png` milik pemilik.
- Lanjutan sesudah hari 15 (bot, 10–12 permainan per cara): berhenti membeli 25,7; hanya meja menurut antrean 27,2; hanya satu satpam tambahan 29,2; hanya dua satpam 28,7; dua satpam (hari 16 di (2,3), hari 18 di (1,4)) **plus** meja di kolom 6–10 menurut antrean 43 (33–56, sebagian kalah kas di hari 55-an karena gaji); urutan tetap yang sama 38,4 (31–52). Satpam ketiga tambahan tidak menambah (43,1), satpam lebih awal di hari 12/14 juga tidak (43,5). Petak (10,4) harus kosong supaya lorong (8–10,3) tetap tersambung. Panduan: `Pictures/loket-riuh-panduan-lanjutan.png`.
- Sebelum ada lorong (tidak berlaku lagi): kipas di sekitar pintu, tiga satpam di baris pintu, tiga bangku di sebelahnya, rata-rata hari 28,4 (26 sesudah tingkat loket dicabut). Satpam di pojok jauh kalah di hari 9. Menambah bangku lebih dari tiga tidak menolong (26–26,4). Hampir semua karena reputasi, dengan reputasi turun selama 2–3 hari terakhir.
- Belum beres: kas pemain yang bertahan tetap menumpuk puluhan juta, dan kerugian penipu di hari 20-an besar kalau satpam cuma satu.
