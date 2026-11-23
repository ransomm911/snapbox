# SnapBox — Current Project State

> **Status Dokumen:** Active (Single Source of Truth — Kondisi Terkini)  
> **Tanggal Audit:** 2026-11-23 (FASE 01 — Final Freeze)  
> **Fase Aktif:** FASE 01 — Project Audit & Documentation (VERIFIED — Menunggu Persetujuan Final Git Commit; FASE 02 BELUM DISETUJUI)  
> **Status Git & Working Tree:** Branch `master` @ `994b32b`. Tracked files aplikasi bersih (`git diff` dan `git diff --cached` kosong); 15 dokumen resmi + `docs/audit/RAW_INSPECTION_DUMP.md` disiapkan untuk checkpoint Git dokumentasi FASE 01; file `.env` berstatus ignored sesuai `.gitignore` dan tidak boleh dimasukkan ke Git; `SnapBox_SB-P1-002_Handoff.zip` telah dipindahkan ke backup di luar repo.  

## 1. Ringkasan Progres Berbasis Bukti (16 Kriteria — Tanpa Skor Bobot Buatan)

Dari **16 kriteria utama proyek** yang dievaluasi pada FASE 01 (audit *read-only*):

| Kategori Status | Jumlah Kriteria | Keterangan Objektif |
| :--- | :---: | :--- |
| **`VERIFIED` (Berhasil Diuji pada Runtime)** | **1 / 16** | Dokumentasi resmi 15 file pada FASE 01; 0/15 untuk kriteria aplikasi/runtime karena FASE 01 bersifat read-only |
| **`STATIC VERIFIED` (Kode/Konfig Ada, Belum Diuji Runtime)** | **12 / 16** | Implementasi kode/konfigurasi lengkap atau substansial telah diperiksa langsung |
| **`UNVERIFIED` (Belum Dapat Dibuktikan Penuh)** | **1 / 16** | Integrasi n8n (backend sender `STATIC VERIFIED`, definisi workflow aktual di volume `n8n_data` belum diperiksa) |
| **`NOT IMPLEMENTED` (Belum Tersedia di Workspace)** | **2 / 16** | Automated Test Suite; Guest/Quick Booth Mode & Public Deployment HTTPS |
| **`IN PROGRESS` (Non-Kode)** | **0 / 16** | Tidak ada |
| **`FAILED` (Pengujian Dijalankan & Gagal)** | **0 / 16** | Belum ada pengujian yang dijalankan dan gagal |
| **`BLOCKED`** | **0 / 16** | Tidak ada blocker teknis aktif untuk eksekusi `SB-P1-002` |

*Catatan: Klaim lama mengenai progres 70% dan 21 test lulus tetap berstatus **`UNVERIFIED`** selama tidak ada bukti pengujian aktual yang mendukung.*

## 2. Status Detail Per Fitur & Komponen (16 Kriteria)

| # | Fitur / Komponen | Dibuat? | Terintegrasi? | Diuji Runtime? | Terbukti Berjalan? | Status Klasifikasi |
| :-: | :--- | :---: | :---: | :---: | :---: | :--- |
| 1 | UI/UX Design System (`theme.css`, `Icon.jsx`, `Navbar`, `ProfileMenu`) | Ya | Ya | Belum | Belum | `STATIC VERIFIED` |
| 2 | Akses Kamera (`CameraPreview.jsx`) | Ya | Ya | Belum | Belum | `STATIC VERIFIED` |
| 3 | Capture 4 Foto + Countdown + Review | Ya | Ya | Belum | Belum | `STATIC VERIFIED` |
| 4 | DIP Editor (6 Algoritma Piksel Client-Side) | Ya | Parsial* | Belum | Belum | `STATIC VERIFIED` |
| 5 | Photo Strip Composer (3 Template) | Ya | Ya | Belum | Belum | `STATIC VERIFIED` |
| 6 | Final Strip Preview, Download & Save | Ya | Ya | Belum | Belum | `STATIC VERIFIED` |
| 7 | Backend Storage (`/app/uploads` + DB) | Ya | Ya | Belum | Belum | `STATIC VERIFIED` |
| 8 | Gallery Pribadi (`GalleryPage.jsx`) | Ya | Ya | Belum | Belum | `STATIC VERIFIED` |
| 9 | Auth & RBAC (GoTrue + JWT + RLS) | Ya | Ya | Belum | Belum | `STATIC VERIFIED` |
| 10 | Admin Dashboard & Admin API | Ya | Ya | Belum | Belum | `STATIC VERIFIED` |
| 11 | Database Schema & SQL Init (`01`–`06`) | Ya | Ya | Belum | Belum | `STATIC VERIFIED` |
| 12 | Local Docker & Docker Compose (Baseline Akademik — 9 Service) | Ya | Ya | Belum | Belum | `STATIC VERIFIED` |
| 13 | Integrasi n8n (Backend Sender + Workflow Aktual) | Parsial | Parsial | Belum | Belum | `UNVERIFIED` |
| 14 | Automated Test Suite | Belum | Belum | Belum | Belum | `NOT IMPLEMENTED` |
| 15 | Guest / Quick Booth Mode & Public Deployment HTTPS (Link RJ23C) | Belum | Belum | Belum | Belum | `NOT IMPLEMENTED` |
| 16 | Dokumentasi Resmi (`docs/` + `README.md`) | Ya | Ya (Tersimpan di Repo) | Verifikasi QC & Checksum | Ya (Docs) | `VERIFIED` |

*\*Catatan #4: DIP bekerja client-side di frontend, namun tabel `public.filters` di DB dan kolom `filter_name`/`filter_params` belum terintegrasi.*

## 3. Keputusan Produk Owner (Final)

- **Guest / Quick Booth Mode (Option 1):** Pengunjung tanpa akun dapat langsung membuka photobooth, mengambil 4 foto, mengedit dengan 6 algoritma DIP, menyusun photo strip, melihat preview, dan mengunduh PNG langsung. Login hanya diperlukan untuk menyimpan sesi ke Galeri Pribadi. **Dijadwalkan pada FASE 03** (bukan FASE 02).
- **Baseline Akademik Lokal:** Local Docker Deployment di laptop Owner (RAM 16 GB) dipertahankan penuh sebagai baseline akademik; public deployment adalah target terpisah.
- **Ruang Lingkup FASE 02:** 100% lokal dan gratis (tidak menyentuh public deployment maupun layanan berbayar).

## 4. Daftar Temuan Bug, Keamanan, Konfigurasi & Jaringan Lokal

### P0 — Critical (Ruang Lingkup Penanganan FASE 02 — Lokal)
1. **`SEC-01` [Risiko Audit Statis — Belum Dibuktikan Runtime] Privilege RPC `public.set_user_role` & Audit Privilege Fungsi:** `supabase/volumes/db/init/05_profiles.sql:172-196` mendefinisikan `public.set_user_role(TEXT, public.app_role)` sebagai `SECURITY DEFINER` tanpa pembatasan `EXECUTE` terhadap `PUBLIC`/`anon`/`authenticated`. Penanganan pada FASE 02 (`SB-P2-003`) bersifat bersyarat setelah audit katalog privilege dan pemanggil aktual (`set_user_role()`, `get_user_role()`, `custom_access_token_hook()`, `handle_new_user()`, `sync_profile_role()`) agar jalur sah backend, GoTrue, trigger, dan RLS tidak rusak.
2. **`SEC-02` [Risiko Audit Statis — Belum Dibuktikan Runtime] Kebijakan RLS `strips_select_public`:** `supabase/volumes/db/init/02_rls.sql:132-135` menetapkan `USING (TRUE)` pada `public.strips`, sehingga secara konfigurasi statis membuka bacaan metadata strip untuk publik/anon. Penanganan di FASE 02 (`SB-P2-003`).
3. **`SEC-04` [Risiko Audit Statis] Token JWT Admin di URL Query:** `AdminDashboard.jsx:536,566` menaruh `?token=${token}` di `<a href>` yang diterima oleh `backend/src/middleware/auth.js:60-62`. Penanganan di FASE 02 (`SB-P2-004`, `SB-P2-005`).
4. **`CFG-01` [Konfigurasi & Portabilitas Deployment — Bukan Kebocoran Credential Kritis] Hardcoded URL & Public `ANON_KEY`:** `frontend/src/services/auth.js:6-8` men-hardcode `SUPABASE_AUTH_URL`, `BACKEND_API_URL`, dan public `ANON_KEY` (`ANON_KEY` dirancang untuk browser, bukan credential leak kritis, namun hardcode menghambat portabilitas env); `GalleryPage.jsx:6` & `AdminDashboard.jsx:12` men-hardcode `localhost:3001`; `backend/src/server.js:25-33` men-hardcode CORS `localhost`. Penanganan di FASE 02 (`SB-P2-004`, `SB-P2-005`).

### P0 — Production Readiness Blocker (Ruang Lingkup Penanganan FASE 04 — Sebelum Publikasi)
5. **`SEC-03` [P0 — PRODUCTION READINESS BLOCKER — Target FASE 04] Secret Sensitif Default Dev pada `.env` Lokal:** `POSTGRES_PASSWORD`, `JWT_SECRET`, `SERVICE_ROLE_KEY`, dan `DASHBOARD_PASSWORD` pada `.env` lokal identik dengan `.env.example`. Penanganan penuh dilakukan pada **FASE 04** sebelum public deployment melalui rotasi seluruh secret produksi (rotasi secret lokal terpisah bersifat opsional atas persetujuan Owner). Sementara itu, paparan jaringan lokal akibat port Docker ditangani pada FASE 02 (`SEC-06` / `SB-P2-010`).

### P1 — Important (Core Bugs, Security & Local Docker Hygiene — Ruang Lingkup FASE 02)
6. **`SEC-05` Hardening JWT Middleware:** `backend/src/middleware/auth.js:25-34` belum memakai `crypto.timingSafeEqual` dan belum memvalidasi `header.alg === 'HS256'`.
7. **`SEC-06` [Risiko Audit Statis — Local Network Exposure] Published Docker Ports Tanpa Loopback Binding (`127.0.0.1`):** `docker-compose.yml` mempublikasikan 6 layanan tanpa prefix host IP (`db:5432`, `kong:8000 & 8443`, `studio:3000`, `backend:3001`, `frontend:5173`, `n8n:5678`), sehingga secara default dapat mengikat seluruh interface host (`0.0.0.0`) dan memaparkan DB, Studio tanpa auth, n8n, serta API ke jaringan lokal (LAN/Wi-Fi). Status *localhost-only* belum terverifikasi. Mitigasi masuk ke **`SB-P2-010` — Local Docker Hygiene**.
8. **`BUG-01` Rollback Tidak Atomik:** `backend/src/routes/photos.js:232-235` menghapus file saat error, tetapi belum menghapus baris `sessions`/`photos`/`strips` yang sudah ter-insert di DB.
9. **`BUG-02` Inflasi `download_count`:** `backend/src/routes/photos.js:493-496` menaikkan `download_count` saat preview inline di Gallery (bukan hanya saat `download=1`).
10. **`BUG-03` Validasi UUID pada `:id`:** `admin.js:59,203-205` dan `photos.js:318,401,459,524` belum memvalidasi format UUID sebelum query PostgREST.
11. **`BUG-04` Self-Demotion Admin di Backend:** `PATCH /api/admin/users/:id/role` belum memblokir `id === req.user.id` di sisi server.
12. **`BUG-05` Bug UI & Data Admin Dashboard:** Mapping nama template salah (`classic_white`/`neon_party`/`pastel_dream` vs aktual `classic_vertical`/`modern_grid`/`vintage_film`), bacaan `strip.file_size_bytes` tidak ada di skema DB, dan strip tersimpan ganda di `public.photos`.
13. **`BUG-06` `ProtectedRoute.jsx`:** Memanggil `navigate('/login')` saat render body (harus di `useEffect`) dan masih memakai inline style tema ungu lama.
14. **`INT-01` Workflow n8n `UNVERIFIED`:** Tidak ada ekspor JSON di repo (bukan berarti hilang; kemungkinan ada di volume `n8n_data` yang belum diinspeksi); webhook belum memiliki shared secret header. *(Inspeksi read-only di FASE 02; ekspor & hardening di FASE 03).*
15. **`TST-01` Automated Test Suite (`NOT IMPLEMENTED`):** Belum ada script test aktif di workspace.

### P2 — Polish & Hygiene (Target FASE 02/03)
16. **`BUG-07` CSS Token `--r-img` Tidak Terdefinisi** di `theme.css`.
17. **`BUG-08` Timer Cleanup & Null Frame di `PhotoboothPage.jsx`:** `timerRef` mencampur `setInterval`/`setTimeout`; belum ada guard `captureFrame() === null`.
18. **`BUG-09` Penanganan `401` & Refresh Token di `AuthContext.jsx`:** `initAuth` masih fallback ke `localStorage` saat `fetchMyProfile` gagal.
19. **`BUG-10` Dekorasi `vintage_film` & Performa Slider DIP** di `PhotoStripComposer.jsx` dan `PhotoEditor.jsx`.
20. **`INF-01` Docker Local Hygiene Lainnya:** Belum ada `package-lock.json`, `studio` belum menggunakan `DASHBOARD_USERNAME`/`PASSWORD`, `kong` belum menunggu `auth: service_healthy`.
