# Simpul Siaga

Prototipe frontend untuk membantu memilih pemuda penghubung dan menyimulasikan penyebaran informasi banjir. Aplikasi berjalan di browser dan tidak memerlukan instalasi dependensi.

## Menjalankan aplikasi

1. Buka `index.html` dengan browser modern, atau jalankan folder ini menggunakan ekstensi server statis seperti Live Server di VS Code.
2. Pilih **Masuk sebagai pengguna demo**. Login demo tidak meminta akun atau kata sandi.
3. Buka menu **Analisis** untuk mengunggah data dan menjalankan simulasi.

## Menyiapkan CSV

Unggah **kedua berkas** pada halaman Analisis. Gunakan CSV UTF-8 dengan pemisah koma dan nama kolom persis seperti berikut:

| Berkas | Kolom wajib | Keterangan |
| --- | --- | --- |
| `rumah.csv` | `id_rumah`, `rt`, `terisolasi` | Setiap `id_rumah` harus unik dan `rt` tidak boleh kosong. |
| `hubungan.csv` | `rumah_a`, `rumah_b` | Kedua ID harus tercantum di `rumah.csv`. |

Nilai `terisolasi` yang diterima: `ya`, `yes`, `true`, `1`, `tidak`, `no`, `false`, atau `0`. Setiap berkas dibatasi maksimal 5 MB.

Baris hubungan yang merujuk ID yang tidak dikenal, menghubungkan rumah dengan dirinya sendiri, atau menduplikasi hubungan akan ditandai sebagai galat dan dilewati. Berkas rumah harus memiliki setidaknya satu baris rumah yang valid. Jika tidak ada hubungan, berkas hubungan tetap harus ada dan memiliki header wajib.

CSV diproses di browser. Data tidak dikirim ke server dan tidak tersedia sebagai unduhan contoh di dalam aplikasi.

## Menjalankan analisis

Analisis aktif setelah kedua CSV berhasil dibaca. Atur parameter bila diperlukan:

- **Jumlah penghubung (k):** bilangan bulat 1–30 dan tidak boleh melebihi jumlah rumah.
- **Benih acak:** bilangan bulat minimal 1 agar hasil simulasi dapat diulang.
- **Peluang meneruskan** dan **peluang pintu dijawab:** nilai 0–1.
- **Ulangan simulasi:** bilangan bulat 10–500.

Parameter awalnya adalah 8 penghubung, benih 42, peluang meneruskan 0,15, 200 ulangan, dan peluang pintu dijawab 0,90. Asumsi waktu simulasi dan jumlah rumah yang dikunjungi ditampilkan di halaman Analisis.

Hasil menampilkan perbandingan empat metode, jangkauan 30 dan 60 menit, rumah terisolasi yang terjangkau, peta jaringan, daftar penghubung, dan daftar rumah yang disisir. Setelah analisis selesai, gunakan **Unduh Hasil CSV** atau **Cetak Laporan & Kartu Siaga**. Dialog cetak browser dapat digunakan untuk menyimpan laporan sebagai PDF.

Pilih **Kosongkan data** untuk menghapus CSV dan hasil dari halaman Analisis serta mengembalikan parameter ke nilai awal. Tindakan ini tidak menghapus riwayat analisis lokal.

## Halaman aplikasi

- **Dashboard:** ringkasan proyek demo dan pintasan.
- **Proyek:** membuat, memilih, atau menghapus proyek demo lokal.
- **Data & versi:** skema CSV dan informasi versi. Unggahan CSV belum disimpan sebagai versi proyek.
- **Analisis:** unggah CSV, jalankan simulasi, dan ekspor hasil.
- **Laporan:** melihat riwayat analisis yang tersimpan di browser ini.
- **Pengguna & peran:** gambaran antarmuka peran demo; bukan pengaturan akses sungguhan.

Wireframe tiap halaman tersedia di [wireframes.html](./wireframes.html).

## Batasan prototipe

- Tidak ada server, autentikasi sungguhan, atau sinkronisasi antarperangkat. Login hanya membuka mode demo.
- CSV yang diunggah hanya berada di halaman Analisis selama sesi berjalan; proyek dan riwayat demo disimpan lokal di browser.
- Dataset yang diunggah tidak otomatis menjadi versi proyek.
- Hasil simulasi adalah alat bantu keputusan, bukan peringatan otomatis atau pengganti verifikasi lapangan.
