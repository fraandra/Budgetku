# Budgetku — Static Website

Versi statis dari aplikasi **Budgetku / Budgeting Planner** yang sebelumnya berjalan dengan CodeIgniter 4. Tampilan dan alur modul mengikuti aplikasi sumber, tetapi bagian server/database diganti dengan JavaScript dan `localStorage` agar dapat di-host sebagai situs statis.

## Fitur yang tersedia

- Dashboard ringkasan saldo, pemasukan, pengeluaran, distribusi kategori, grafik arus kas enam bulan, dan transaksi terbaru.
- Transaksi pemasukan dan pengeluaran: tambah, edit, hapus, filter, pencarian, ekspor CSV, dan cetak melalui dialog browser.
- Budget Planner: kategori pemasukan/pengeluaran, batas anggaran, serta progress penggunaan per kategori.
- Dompet: rekening bank, tunai, e-wallet, saldo berjalan, dompet utama, arsip, dan transfer antar dompet.
- Transaksi berulang: aturan mingguan/bulanan, edit, jeda, aktifkan, dan hapus.
- Target tabungan: target, tenggat, kontribusi, dan progress.
- Profil: ubah nama/email, unggah foto profil, hapus foto, tema gelap/terang.
- Layout responsif desktop, tablet, dan ponsel; sidebar dapat diciutkan pada desktop.
- Navigasi memakai URL hash (`#dashboard`, `#transactions`, dan seterusnya) sehingga tidak membutuhkan server-side routing.

## Menjalankan di komputer lokal

### Opsi A — XAMPP

1. Ekstrak folder `budgetku-static`.
2. Salin folder tersebut ke `C:\xampp\htdocs\budgetku-static`.
3. Jalankan Apache dari XAMPP Control Panel.
4. Buka `http://localhost/budgetku-static/`.

### Opsi B — Python

Dari terminal pada folder `budgetku-static` jalankan:

```bash
python -m http.server 8000
```

Buka `http://localhost:8000/`.

> Jangan membuka `index.html` langsung dengan `file://`. Aplikasi memakai JavaScript ES Modules yang perlu diakses melalui HTTP/HTTPS.

## Login dan data demo

Di halaman masuk, pilih **Buka dashboard demo** untuk membuka data contoh tanpa membuat profil. Alternatifnya, buat profil lokal melalui tab **Daftar**.

Data yang dibuat akan disimpan di `localStorage` browser dengan key `budgetku-static-v1`. Data tidak dikirim ke server dan tidak otomatis tersedia di browser/perangkat lain. Tombol **Reset demo** mengembalikan data ke contoh awal.

## Deploy ke GitHub Pages

1. Buat repository GitHub baru.
2. Ekstrak ZIP ini dan unggah **isi folder `budgetku-static`** ke root repository. Pastikan `index.html` berada langsung di root repository.
3. Buka **Settings → Pages**.
4. Pada **Build and deployment**, pilih **Deploy from a branch**.
5. Pilih branch `main` dan folder `/ (root)`, lalu simpan.
6. Tunggu GitHub Pages menyelesaikan deployment dan buka URL yang diberikan.

Tidak diperlukan build command, Node.js, Composer, PHP, atau database. File `.nojekyll` disertakan agar GitHub Pages menyajikan folder aset tanpa pemrosesan Jekyll.

## Deploy ke Vercel

1. Push isi folder ini ke repository GitHub, atau jalankan deploy melalui Vercel CLI dari folder proyek.
2. Di Vercel, pilih **Add New → Project**, lalu import repository.
3. Pilih **Other** sebagai Framework Preset.
4. Kosongkan Build Command dan Install Command.
5. Isi Output Directory dengan `.` (root proyek), lalu deploy.

File `vercel.json` sudah disertakan. Tidak ada proses build.

## Struktur folder

```text
budgetku-static/
├── index.html
├── vercel.json
├── .nojekyll
├── README.md
└── assets/
    ├── css/app.css
    ├── img/
    │   ├── favicon-32x32.png
    │   └── logo-mark.webp
    └── js/
        ├── app.js
        ├── store.js
        ├── utils.js
        └── views.js
```

## Batasan versi statis

Versi ini merupakan **frontend mandiri untuk demo/penggunaan lokal satu browser**, bukan pengganti backend CodeIgniter 4 untuk produksi.

- Autentikasi masuk/daftar hanya simulasi UI. Password tidak disimpan, tidak ada verifikasi email, reset password, atau login Google.
- `localStorage` bukan penyimpanan aman untuk informasi keuangan sensitif. Pengguna browser yang sama dapat mengakses data tersebut.
- Data tidak tersinkron ke server dan tidak memiliki multi-user atau kontrol akses.
- Transaksi berulang disimpan sebagai aturan/pengingat; tidak ada scheduler/background job yang membuat transaksi otomatis.
- Ekspor tersedia sebagai CSV. PDF dilakukan dengan fitur **Cetak → Save as PDF** pada browser.
- Foto profil disimpan sebagai data URL di localStorage; ukuran unggahan dibatasi 1 MB untuk menjaga kapasitas penyimpanan browser.

Untuk aplikasi produksi multi-perangkat, pertahankan backend CodeIgniter 4 dan gunakan frontend ini sebagai dasar UI, lalu hubungkan setiap aksi ke API yang memiliki autentikasi, validasi server, dan database.
