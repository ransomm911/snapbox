# SnapBox — Web Photobooth Application

**SnapBox** adalah aplikasi web photobooth berbasis React, Express, PostgreSQL/Supabase, dan n8n yang dikembangkan oleh **Edward Putra Wisnu** (Kelas **RJ23C**, Politeknik Negeri Media Kreatif Jakarta) untuk mata kuliah **Digital Image Processing (DIP)**. Aplikasi ini memungkinkan pengguna mengambil 4 foto berurutan dengan countdown, menerapkan 6 algoritma pengolahan citra digital (DIP) berbasis piksel, menyusun photo strip dari 3 template, mengunduh hasil PNG, menyimpan sesi ke galeri pribadi, serta memantau sistem melalui Dashboard Admin.

## Fitur Utama

- **Live Camera & Auto-Capture:** Akses webcam browser (`getUserMedia`), mode cermin, flash visual, dan pengambilan 4 foto otomatis dengan countdown 3 detik.
- **Digital Image Processing (DIP):** 6 algoritma pemrosesan piksel langsung pada Canvas `ImageData` (Grayscale ITU-R BT.601, Thresholding, Brightness, Contrast, Histogram Equalization, Sobel Edge Detection) + alat batch.
- **Photo Strip Composer:** 3 template (`Classic Vertical`, `Modern Grid 2x2`, `Vintage Film Strip`), 6 preset warna latar, kustomisasi judul, tanggal, dan dekorasi.
- **Autentikasi & RBAC:** Registrasi, login, manajemen profil, dan pemisahan hak akses `user` vs `admin` berbasis JWT custom claims.
- **Galeri Pribadi & Penyimpanan:** Penyimpanan foto asli, foto hasil edit, dan photo strip dengan proteksi kepemilikan serta fitur unduh & hapus sesi.
- **Dashboard Admin:** Statistik akun/sesi/foto/strip/storage, manajemen role pengguna, dan inspeksi sesi.
- **Integrasi Otomasi n8n:** Pengiriman event webhook `photo_saved` secara non-blocking pasca penyimpanan sesi.

> **Catatan Status Proyek:** Lihat [`docs/PROJECT_STATE.md`](docs/PROJECT_STATE.md) untuk status verifikasi berbasis bukti terkini per fitur, rencana stabilisasi lokal FASE 02, rencana Guest / Quick Booth Mode FASE 03, serta rencana publikasi HTTPS FASE 04–05.

## Stack Aktual (Baseline Lokal)

- **Frontend:** React 18 + Vite 5 + Custom CSS (`frontend/`, port `5173`)
- **Backend API:** Node.js 20 + Express 4 (`backend/`, port `3001`)
- **Database & Auth (Lokal):** PostgreSQL 15 melalui Supabase Self-Hosted, GoTrue Auth, PostgREST, Kong 2.8 (`8000`), Supabase Studio (`3000`)
- **Automation:** n8n `1.60.0` (`5678`)
- **Storage (Lokal):** Local filesystem pada Docker named volume `uploads_data` (`/app/uploads`)

## Menjalankan Secara Lokal (Docker Compose — Baseline Akademik)

> **Peringatan Keselamatan Data:** Jangan pernah menjalankan `docker compose down -v` karena akan menghapus persistent volume database (`postgres_data`), foto (`uploads_data`), dan workflow n8n (`n8n_data`). Pastikan juga memperhatikan pembatasan port host ke loopback (`127.0.0.1`) yang dijadwalkan pada FASE 02 (`SB-P2-010`) serta rotasi secret produksi pada FASE 04.

1. Salin template environment (jika belum memiliki `.env`):
   ```bash
   cp .env.example .env
   ```
2. Jalankan seluruh layanan lokal:
   ```bash
   docker compose up --build -d
   ```
3. Akses layanan lokal:
   - Frontend: `http://localhost:5173`
   - Backend Health: `http://localhost:3001/health`
   - Kong API Gateway: `http://localhost:8000`
   - Supabase Studio: `http://localhost:3000`
   - n8n Editor: `http://localhost:5678`

## Dokumentasi Resmi (Single Source of Truth)

Seluruh arsitektur, kebutuhan produk, aturan kerja, status proyek, hasil audit, roadmap, dan rencana deployment dikelola terpusat di folder `docs/`:

- [`docs/BLUEPRINT.md`](docs/BLUEPRINT.md) — Visi & arsitektur teknis sistem
- [`docs/PRD.md`](docs/PRD.md) — Product Requirements Document & acceptance criteria
- [`docs/RULES.md`](docs/RULES.md) — Aturan kerja, standar keamanan, backup, migrasi, & testing
- [`docs/PROJECT_STATE.md`](docs/PROJECT_STATE.md) — Status fitur berbasis bukti, bug, & risiko terkini
- [`docs/ROADMAP.md`](docs/ROADMAP.md) — Rencana pengembangan Phase-Gated (FASE 01–05)
- [`docs/CHANGELOG.md`](docs/CHANGELOG.md) — Riwayat perubahan proyek
- [`docs/DEPLOYMENT_PLAN.md`](docs/DEPLOYMENT_PLAN.md) — Strategi Local Baseline & Public HTTPS Deployment
- [`docs/audit/PROJECT_AUDIT_REPORT.md`](docs/audit/PROJECT_AUDIT_REPORT.md) — Laporan Audit Forensik FASE 01
- [`docs/MASTER_PROMPT_ANTIGRAVITY.md`](docs/MASTER_PROMPT_ANTIGRAVITY.md) — Panduan operasional Developer (Antigravity)
