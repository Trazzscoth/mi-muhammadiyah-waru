# Website MI Muhammadiyah Waru

Website profil madrasah untuk tugas mata kuliah Pemrograman Web Berbasis Framework. **Bukan website resmi MI Muhammadiyah Waru.** 

## Anggota

| Nama | NIM |
|---|---|
| Muhammad Valentino Khansa | L200240016 |
| Yoga Suryo Prabowo | L200240028 |

## AUM yang dipilih

| | |
|---|---|
| Nama | MI Muhammadiyah Waru |
| Jenis | AUM Pendidikan |
| Wilayah | Sukoharjo |
| Organisasi induk | PCM Baki |

## Sumber data

| Data | Sumber | Tanggal diambil |
|---|---|---|
| Visi dan misi | https://www.mimwaru.sch.id/visi-dan-misi | 26 Desember 2026 |
| Alamat, email, layanan | https://www.mimwaru.sch.id | 27 Desember 2026 |
| NPSN, akreditasi, SK operasional | https://referensi.data.kemdikbud.go.id/tabs.php?npsn=60711700 | 26 Desember 2026 |
| Sejarah dan telepon | http://mimwarubaki.blogspot.com/2017/05/profil-madrasah.html | 26 Desember 2026 |
| Tagline | https://www.instagram.com/mim.waru/ | 26 Desember 2026 |
| Berita Ceria Pandu Athfal | https://www.mimwaru.sch.id/berita/detail/996878/ceria-pandu-athfal-2026-/ | 27 Desember 2026 |
| Berita Safari Ramadhan | https://web.suaramuhammadiyah.id/2023/04/17/latih-kemandirian-sd-muhammadiyah-pk-kottabarat-ikuti-safari-ramadhan/ | 27 Desember 2026 |
| Berita PPL | https://www.stimsurakarta.ac.id/2022/12/15/kegiatan-mahasiswa-ppl-stim-surakarta-di-mi-muhammadiyah-waru/kegiatan-mahasiswa/ppl/ | 27 Desember 2026 |
| Logo Muhammadiyah | https://commons.wikimedia.org/wiki/File:Muhammadiyah.svg | 26 Desember 2026 |
| Foto gedung | Dokumentasi pribadi | 28 Desember 2026 |

Pengurus MI yang memberi izin: Sudah ada Dari Bapak Arkhanudin Mokhammad.

## Kode yang dipakai ulang dari Tugas 1

Tidak ada.

## Kontribusi

| Anggota | Bagian yang dikerjakan |
|---|---|
| Yoga Suryo Prabowo | Backend, frontend, database, deploy |
| Muhammad Valentino Khansa | Slide Presentasi, Datang Ke Sekolahan, frontend (mode gelap, efek kaca/glassmorphism, animasi gulir dan menu) |

## Arsitektur

```mermaid
flowchart LR
  B[Browser] --> F["Frontend React<br>mi-waru.vercel.app<br>Vercel"]
  F --> A["API Django REST<br>mi-waru-api.vercel.app<br>Vercel"]
  A --> D[("PostgreSQL<br>Supabase")]
  A --> S[("Gambar<br>Supabase Storage")]
```

## URL produksi

- Frontend: https://mi-waru.vercel.app
- API: https://mi-waru-api.vercel.app/api/
- Dokumentasi API: https://mi-waru-api.vercel.app/api/docs/
- Admin: https://mi-waru-api.vercel.app/admin/

## Domain

Belum memakai domain sendiri. Website diakses lewat https://mi-waru.vercel.app (HTTPS bawaan Vercel).

## Alasan memilih platform

Vercel dipilih karena paket gratisnya tidak meminta kartu dan mendukung Django serta Vite. Supabase dipilih karena menyediakan PostgreSQL dan penyimpanan gambar dalam satu layanan.

## Fitur

- Halaman publik: Beranda, Profil, Layanan, Berita, Agenda, Kontak, dan halaman 404.
- Pencarian berita dan formulir kontak dengan validasi dari backend.
- Dasbor pengurus: login, tambah, ubah, dan hapus berita beserta gambar, serta membaca pesan masuk.
- Tampilan responsif dengan tema petrol & emas, efek kaca (glassmorphism), mode terang/gelap (tersimpan di `localStorage`), animasi muncul saat digulir, paralaks hero, bilah progres gulir, dan animasi menu mobile.

## Teknologi

| Bagian | Yang dipakai |
|---|---|
| Frontend | React, Vite |
| Backend | Django, Django REST Framework, Simple JWT |
| Database | SQLite (pengembangan), PostgreSQL di Supabase (produksi) |
| Penyimpanan gambar | Supabase Storage |
| Hosting | Vercel |

GitHub Actions menjalankan test backend dan build frontend setiap push.

## Menjalankan di laptop

Siapkan Python 3.13 atau lebih baru, [uv](https://docs.astral.sh/uv/), dan Node.js.

### Backend

Buat file `backend/.env`:

```
SECRET_KEY=isi-dengan-teks-acak-yang-panjang
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
CSRF_TRUSTED_ORIGINS=
CORS_ALLOWED_ORIGINS=http://localhost:5173
```

`DATABASE_URL` yang tidak diisi berarti memakai SQLite. Variabel `SUPABASE_*` yang tidak diisi berarti gambar disimpan di folder `media`.

```
cd backend
uv sync
uv run python manage.py migrate
uv run python manage.py createsuperuser
uv run python manage.py runserver
```

### Frontend

Buat file `frontend/.env.local` (tanpa garis miring di akhir alamat):

```
VITE_API_URL=http://127.0.0.1:8000
```

```
cd frontend
npm install
npm run dev
```

Buka http://localhost:5173.

## Menjalankan lewat Docker

Jalankan `docker compose up --build`, lalu buka http://localhost:3000 (API: http://localhost:8000/api/, dokumentasi: http://localhost:8000/api/docs/).

Isi data: `docker compose exec api uv run python manage.py seed_data`

Buat akun staf: `docker compose exec api uv run python manage.py createsuperuser`

## Variabel lingkungan

Daftar variabel ada di `backend/.env.example` dan `frontend/.env.example`.

Selain variabel di atas (dengan `DEBUG=False`), backend memakai `DATABASE_URL`, `SUPABASE_PROJECT_REF`, `SUPABASE_S3_ACCESS_KEY_ID`, dan `SUPABASE_S3_SECRET_ACCESS_KEY`. Frontend memakai `VITE_API_URL`. Nilai rahasia tidak disimpan di repositori.

## Penyimpanan token

Token login disimpan di `sessionStorage`, sehingga hilang saat tab ditutup. Risikonya, skrip berbahaya yang berjalan di halaman (XSS) bisa membacanya. Karena itu aplikasi tidak menampilkan HTML mentah dari pengguna. Token akses yang kedaluwarsa diperbarui otomatis, dan jika gagal pengguna diminta masuk lagi.
