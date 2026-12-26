# Kamar Kos 3D Interaktif — Komputer Grafik (IF38022)

Aplikasi web 3D interaktif bertema **Kamar Kos** menggunakan **Three.js (`0.147.0`)** untuk mempraktikkan pemodelan objek 3D, transformasi, kamera & proyeksi, pencahayaan, shading, serta tekstur.

## Cara Menjalankan

1. **Langsung di Browser (Tanpa Server):**
   - Cukup klik dua kali file `index.html` untuk membukanya di Chrome, Edge, atau Firefox (pastikan ada koneksi internet untuk memuat Three.js dari CDN).
2. **Melalui Server Lokal / Hosting Web:**
   - Bisa dijalankan memakai ekstensi **Live Server** (VS Code), `python -m http.server 8000`, atau langsung di-deploy ke **GitHub Pages / Vercel / Netlify**.

## Fitur Sesuai Syarat Minimum

1. **Objek 3D & Batas Area**
   - Lantai parket bertekstur, karpet tengah, dua dinding kamar dengan jendela langit dinamis, serta batas area depan/kanan.
   - **7 Objek Interaktif** (melebihi syarat minimal 5):
     1. Meja Belajar (lengkap dengan laptop dan buku)
     2. Kursi Belajar
     3. Lemari Pakaian
     4. Lampu Meja (dengan cahaya titik internal)
     5. Tanaman Hias Pot
     6. Tempat Tidur (kasur, bantal, selimut)
     7. Bingkai Foto Anggota Kelompok
2. **Transformasi (Mouse & Tombol/Slider)**
   - Pilih objek dengan mengklik langsung di ruang 3D (`Raycaster`) atau melalui dropdown.
   - Atur **Posisi (X, Y, Z)**, **Rotasi (X, Y, Z)**, dan **Skala (X, Y, Z + tombol Perbesar/Perkecil)** melalui panel kontrol ataupun langsung dengan gizmo mouse (`TransformControls`: `W` Geser, `E` Putar, `R` Skala, `Esc` Nonaktif).
3. **Kamera & Proyeksi**
   - Rotasi dan zoom bebas dengan mouse menggunakan `OrbitControls`.
   - Tombol sudut pandang tetap: **Tampak Depan**, **Tampak Atas**, dan **Isometrik**.
4. **Pencahayaan & Shading**
   - Tombol **Mode Siang / Malam** yang mengubah latar langit, cahaya matahari/bulan, dan lampu meja.
   - Slider **Intensitas Cahaya Utama**, **Intensitas Ambient**, dan **Warna Cahaya** (color picker & hue slider).
   - Pilihan **Mode Shading**: Smooth Shading (`MeshStandardMaterial`), Flat Shading, dan Wireframe.
5. **Tekstur Foto Anggota Kelompok**
   - Bingkai foto di dinding otomatis menampilkan tekstur foto kelompok bawaan (`CanvasTexture` / `assets/foto-kelompok.svg`).
   - Bisa diganti langsung dari UI lewat tombol **Unggah Foto Anggota Kelompok**.

## Contoh Pembagian Tugas (3 Anggota Kelompok di GitHub)

| Anggota | Tanggung Jawab Kode | File Terkait |
| :--- | :--- | :--- |
| **Anggota 1** | Arsitektur Kamar Kos, Pemodelan 7 Objek 3D, Aset Foto Kelompok | `js/objects.js`, `assets/` |
| **Anggota 2** | Tekstur Prosedural, Pencahayaan Siang/Malam, Shading | `js/textures.js`, `js/lighting.js` |
| **Anggota 3** | Kamera (Orbit & Preset), Transformasi (Gizmo & Raycaster), UI/UX | `js/controls.js`, `js/main.js`, `index.html`, `styles.css` |

## Hosting Web (Gratis)

- **GitHub Pages**: Push folder ini ke repository GitHub → buka **Settings → Pages → Source: Deploy from a branch (`main` / root)**.
- **Vercel / Netlify**: Hubungkan repository GitHub, tidak perlu build command (cukup static site root `.`).
