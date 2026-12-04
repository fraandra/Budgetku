# Deploy Budgetku ke GitHub Pages

1. Ekstrak `budgetku-static.zip`.
2. Buat repository baru di GitHub.
3. Upload seluruh **isi folder** hasil ekstrak ke root repository (bukan folder pembungkus ZIP).
4. Pastikan `index.html` sejajar dengan folder `assets/`, `.nojekyll`, dan `vercel.json`.
5. Buka Settings → Pages.
6. Source: Deploy from a branch.
7. Branch: `main`; Folder: `/ (root)`.
8. Klik Save, lalu tunggu hingga URL GitHub Pages tersedia.

Aplikasi menggunakan hash routing (`#dashboard`, `#transactions`, dan sebagainya), jadi navigasi internal tidak meminta file HTML baru ke server.
