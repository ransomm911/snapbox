# SnapBox — Current Project State

> **Status Dokumen:** Active (Single Source of Truth — Kondisi Terkini)  
> **Tanggal Update:** 2026-11-24 (FASE 03 — Batch 03-05 Final Closure Pra-Merge)  
> **Fase Aktif:** FASE 03 — Feature Completion, Guest Mode & Infra Hardening (`READY FOR PHASE GATE QC & MERGE APPROVAL` pada branch `phase-03/guest-mode-and-hardening`; belum di-merge ke `master`; **FASE 04 BELUM DISETUJUI**)  
> **Status Git & Working Tree:** Branch `phase-03/guest-mode-and-hardening` di atas `master` @ `40a057c` (checkpoint commits: `c1c2a0a` Batch 03-01 kickoff, `e2014d5` Batch 03-02 `BUG-10`, `0a3009d` Batch 03-03 `FR-11` Guest Mode & login redirect fix, `7c248df` Batch 03-04 Studio Auth via Kong & n8n `INT-01`, serta commit lokal Batch 03-05 untuk finalisasi dokumentasi penutupan). File `.env` berstatus ignored sesuai `.gitignore` dan tidak pernah dimasukkan ke Git.

## 1. Ringkasan Progres Berbasis Bukti (17 Kriteria — Tanpa Skor Bobot Buatan)

Dari **17 kriteria utama proyek** pasca-verifikasi FASE 03 (pemisahan eksplisit antara `FR-11` Guest Mode yang telah `VERIFIED` dan Public HTTPS Deployment + `SEC-03` yang tetap ditunda ke FASE 04–05):

| Kategori Status | Jumlah Kriteria | Keterangan Objektif |
| :--- | :---: | :--- |
| **`VERIFIED` (Berhasil Diuji pada Runtime / Automated Browser QA)** | **16 / 17** | UI/UX Design System, Akses Kamera, Capture 4 Foto + Countdown + Review, DIP Editor (`BUG-10` selesai — `e2014d5`), Photo Strip Composer (`BUG-10` selesai — `e2014d5`), Final Strip Preview/Download/Save, Backend Storage & Photos API (`T05`–`T11`), Gallery Pribadi, Auth/RBAC (`T02`–`T06`, `T10` + login redirect fix `0a3009d`), Admin Dashboard UI & Admin API, DB Schema `01`–`07`, Local Docker 9 Services + Loopback `127.0.0.1` + Autentikasi Supabase Studio Basic Auth via Kong (`401`/`200`, `7c248df`), Integrasi Webhook n8n `INT-01` (`N8N_WEBHOOK_SECRET`, `401`/`200`, E2E `201`->`200`, non-blocking `201`, ekspor bersih `n8n/workflows/snapbox-photo-saved.json`, `7c248df`), Automated Test Suite (`tests/e2e_phase2.mjs` `12/12 PASS` + Automated Browser CDP FASE 03 `consoleErrors=0`), Guest / Quick Booth Mode (`FR-11` Option 1 client-side + proteksi API `401`, `0a3009d`), Dokumentasi Resmi (`docs/`). |
| **`STATIC VERIFIED` (Kode/Build OK, Belum Runtime Penuh)** | **0 / 17** | Tidak ada (seluruh item `BUG-10` pada #4 & #5 telah naik ke `VERIFIED` pada Batch 03-02 & 03-05). |
| **`UNVERIFIED` (Belum Dapat Dibuktikan Penuh)** | **0 / 17** | Tidak ada (`INT-01` n8n telah terverifikasi penuh end-to-end dan non-blocking pada Batch 03-04 & 03-05). |
| **`NOT IMPLEMENTED` (Belum Tersedia di Workspace)** | **1 / 17** | Public Deployment HTTPS (Link RJ23C) & Rotasi Penuh Secret Produksi (`SEC-03`) — tetap ditunda ke **FASE 04–05**. |
| **`IN PROGRESS` (Non-Kode)** | **0 / 17** | Tidak ada. |
| **`FAILED` (Pengujian Dijalankan & Gagal)** | **0 / 17** | Tidak ada. |
| **`BLOCKED`** | **0 / 17** | Tidak ada blocker teknis aktif. |

## 2. Status Detail Per Fitur & Komponen (17 Kriteria)

| # | Fitur / Komponen | Dibuat? | Terintegrasi? | Diuji Runtime? | Terbukti Berjalan? | Status Klasifikasi |
| :-: | :--- | :---: | :---: | :---: | :---: | :--- |
| 1 | UI/UX Design System (`theme.css`, `Icon.jsx`, `Navbar`, `ProfileMenu`, `ProtectedRoute.jsx`) | Ya | Ya | Ya (`vite build` + Manual UI Owner + Browser CDP) | Ya | `VERIFIED` |
| 2 | Akses Kamera (`CameraPreview.jsx`) | Ya | Ya | Ya (Manual UI Owner + Fake Camera CDP `1280x720`) | Ya | `VERIFIED` |
| 3 | Capture 4 Foto + Countdown + Review (`PhotoboothPage.jsx`) | Ya | Ya | Ya (`vite build` + Manual UI Owner + Browser CDP) | Ya | `VERIFIED` |
| 4 | DIP Editor (6 Algoritma Piksel Client-Side — `BUG-10` Selesai) | Ya | Ya (Client-Side)* | Ya (Automated Browser CDP `e2014d5`, slider responsif + resolusi penuh terjaga, `consoleErrors=0`) | Ya | `VERIFIED` |
| 5 | Photo Strip Composer (3 Template + Dekorasi `vintage_film` — `BUG-10` Selesai) | Ya | Ya | Ya (Automated Browser CDP `e2014d5`, dekorasi `sparkles` & `hearts` ter-render, `consoleErrors=0`) | Ya | `VERIFIED` |
| 6 | Final Strip Preview, Download & Save | Ya | Ya | Ya (API `T05`–`T11` + Manual UI Owner + Browser CDP) | Ya | `VERIFIED` |
| 7 | Backend Storage (`/app/uploads` + DB) | Ya | Ya | Ya (`T05`, `T07`–`T09`, `T11`) | Ya | `VERIFIED` |
| 8 | Gallery Pribadi (`GalleryPage.jsx`) | Ya | Ya | Ya (API `T05`, `T09` + Manual UI Owner) | Ya | `VERIFIED` |
| 9 | Auth & RBAC (GoTrue + JWT + RLS + `07_security_hardening.sql` + Login Redirect Fix) | Ya | Ya | Ya (`T02`–`T06`, `T10` + Browser CDP `0a3009d`) | Ya | `VERIFIED` |
| 10 | Admin Dashboard UI & Admin API | Ya | Ya | Ya (Backend `T10` + Manual UI Owner) | Ya | `VERIFIED` |
| 11 | Database Schema & SQL Init (`01`–`07`) | Ya | Ya | Ya (FASE 02 + Regresi `T02`, `T05`, `T06`) | Ya | `VERIFIED` |
| 12 | Local Docker & Docker Compose (9 Service, Loopback `127.0.0.1` + Studio Basic Auth via Kong) | Ya | Ya | Ya (`T01` + Studio Auth `401`/`200`, direct port `studio` ditutup — `7c248df`) | Ya | `VERIFIED` |
| 13 | Integrasi Webhook n8n (`INT-01` / `FR-10` — `N8N_WEBHOOK_SECRET` + `n8n/workflows/snapbox-photo-saved.json`) | Ya | Ya | Ya (`401` tanpa/salah secret, `200` valid, E2E `201`->`200`, non-blocking `201` saat stop — `7c248df`) | Ya | `VERIFIED` |
| 14 | Automated Test Suite (`tests/e2e_phase2.mjs` + Automated Browser CDP FASE 03) | Ya | Ya | Ya (`12/12 PASS` + Cleanup PASS + Smoke CDP `consoleErrors=0`) | Ya | `VERIFIED` |
| 15 | Guest / Quick Booth Mode (`FR-11` — Option 1 Client-Side + Isolasi API `401`) | Ya | Ya | Ya (Automated Browser CDP fake camera `0a3009d` + Smoke Batch 03-05, `0` tulisan DB/disk) | Ya | `VERIFIED` |
| 16 | Public Deployment HTTPS (Link RJ23C) & Rotasi Secret Produksi (`SEC-03`) | Belum | Belum | Belum | Belum | `NOT IMPLEMENTED` |
| 17 | Dokumentasi Resmi (`docs/` + `README.md`) | Ya | Ya | Ya (Verifikasi QC FASE 01–03 & Scan Redaksi `SCAN_HITS=0`) | Ya (Docs) | `VERIFIED` |

*\*Catatan #4: Seluruh 6 algoritma DIP bekerja 100% client-side di frontend dan telah dioptimasi pada `BUG-10` (`e2014d5`); tabel `public.filters` di DB tetap terjaga utuh (`12` baris) sebagai katalog referensi.*

### Baseline Data & Penyimpanan Terverifikasi (Snapshot Pasca Regresi Batch 03-05)
- `auth.users`: `52` | `public.filters`: `12` | `public.photos`: `177` | `public.profiles`: `52` | `public.sessions`: `21` | `public.strips`: `21` | `public.user_roles`: `52`
- `/app/uploads`: `177` file (`leftover_e2e_users = 0`, `0` file uji tersisa)
- Backup eksternal aman tersedia di luar repo (`..\SnapBox-backups\phase02_batch1_20261124_012140` dan `..\SnapBox-backups\phase-03-batch-04`).

## 3. Keputusan Produk Owner (Final)
- **Guest / Quick Booth Mode (Option 1 / `FR-11`):** Selesai & `VERIFIED` pada **FASE 03** (`0a3009d`).
- **Fitur Hapus Sesi Admin (Lintas User):** Di luar scope FASE 03 sesuai keputusan Owner (tetap tercatat ditunda).
- **Baseline Akademik Lokal:** Local Docker Deployment (RAM 16 GB, 9 service loopback `127.0.0.1`) dipertahankan penuh sebagai baseline akademik.
- **Ruang Lingkup FASE 03:** 100% lokal dan gratis; `0` sentuhan pada `SEC-03` (rotasi secret produksi) maupun Public HTTPS Deployment (keduanya ditunda ke FASE 04–05).

## 4. Daftar Temuan Bug, Keamanan, Konfigurasi & Jaringan Lokal

### P0 — Critical (Lokal FASE 02)
1. **`SEC-01` — `VERIFIED` (Closed di FASE 02, Regresi PASS di FASE 03):** `07_security_hardening.sql` membatasi `EXECUTE` fungsi `SECURITY DEFINER` + privilege tabel/sequence `public` (`T06` PASS).
2. **`SEC-02` — `VERIFIED` (Closed di FASE 02, Regresi PASS di FASE 03):** Policy `strips_select_owner_or_admin` mengisolasi `public.strips` (`T05` PASS).
3. **`SEC-04` — `VERIFIED` (Closed di FASE 02, Regresi PASS di FASE 03):** `req.query.token` dihapus (`T04` `?token=`=`401`) dan frontend memakai `Authorization: Bearer`.
4. **`CFG-01` — `VERIFIED` (Closed di FASE 02, Regresi PASS di FASE 03):** `CORS_ORIGINS` berbasis env var + security headers (`T12` PASS) & `frontend/src/` berbasis `VITE_*`.

### P0 — Production Readiness Blocker (Target FASE 04)
5. **`SEC-03` — `NOT IMPLEMENTED / DITUNDA ke FASE 04`:** Rotasi penuh secret sensitif produksi pada `.env` (`POSTGRES_PASSWORD`, `JWT_SECRET`, `SERVICE_ROLE_KEY`, `DASHBOARD_PASSWORD`) sebelum public deployment.

### P1 — Important (Core Bugs, Security & Local Docker Hygiene)
6. **`SEC-05` — `VERIFIED` (Closed di FASE 02, Regresi PASS di FASE 03):** Validasi `header.alg === 'HS256'`, `crypto.timingSafeEqual`, `exp`/`nbf` (`T04` PASS).
7. **`SEC-06` — `VERIFIED` (Closed di FASE 02 & Diperketat FASE 03):** Published host ports terikat eksklusif ke `127.0.0.1`; port langsung container `studio` ditutup dan dialihkan ke `kong` dengan Basic Auth (`7c248df`).
8. **`BUG-01` — `VERIFIED` (Closed di FASE 02, Regresi PASS di FASE 03):** Magic bytes guard + atomic rollback DB & disk (`T08` PASS).
9. **`BUG-02` — `VERIFIED` (Closed di FASE 02, Regresi PASS di FASE 03):** `download_count` hanya naik saat `download=1`/`true` (`T09` PASS).
10. **`BUG-03` — `VERIFIED` (Closed di FASE 02, Regresi PASS di FASE 03):** Validasi UUID `:id` pada `admin.js` & `photos.js` (`T07`, `T10` PASS).
11. **`BUG-04` — `VERIFIED` (Closed di FASE 02, Regresi PASS di FASE 03):** Self-demotion admin diblokir (`T10` PASS).
12. **`BUG-05` / `BUG-05b` — `VERIFIED` (Closed di FASE 02, Regresi PASS di FASE 03):** `total_photos` mengecualikan `photo_type='strip'` (`157===157`), `strip.file_size_bytes > 0`, `stripInPhotos=0` (`T10` PASS).
13. **`BUG-06` — `VERIFIED` (Closed di FASE 02):** `ProtectedRoute.jsx` memindahkan `navigate('/login')` ke `useEffect` + token `theme.css`.
14. **`INT-01` — `VERIFIED` (Closed di FASE 03 — `7c248df`):** `n8nService.js` mengirim header `X-SnapBox-Webhook-Secret` dari env `N8N_WEBHOOK_SECRET`; workflow bersih `n8n/workflows/snapbox-photo-saved.json` (`SnapBoxWhSaved01`, `0` secret literal) aktif di `snapbox-n8n` dengan validasi `$env.N8N_WEBHOOK_SECRET` (`401` tanpa/salah secret, `200` valid, E2E simpan sesi `201` -> HTTP `200`, non-blocking `201` saat `n8n` dihentikan).
15. **`TST-01` — `VERIFIED` (Closed di FASE 02, Regresi PASS di FASE 03):** `tests/e2e_phase2.mjs` lulus `12/12 PASS` + Cleanup PASS (`0` leftover users) dilengkapi verifikasi automated browser CDP FASE 03 (`consoleErrors=0`, `pageExceptions=0`).

### P2 — Polish & Hygiene
16. **`BUG-07` — `VERIFIED` (Closed di FASE 02):** `--r-img: 12px` didefinisikan di `theme.css`.
17. **`BUG-08` — `VERIFIED` (Closed di FASE 02):** `PhotoboothPage.jsx` memisahkan ref interval/timeout + guard `captureFrame()`.
18. **`BUG-09` — `VERIFIED` (Closed di FASE 02):** `AuthContext.jsx` + `services/auth.js` memanggil `clearSession()` saat backend `401`.
19. **`BUG-10` — `VERIFIED` (Closed di FASE 03 — `e2014d5`):** Optimasi performa preview slider DIP di `PhotoEditor.jsx` tanpa menurunkan resolusi ekspor + render dekorasi `sparkles` & `hearts` pada `vintage_film` di `PhotoStripComposer.jsx` (`consoleErrors=0`).
20. **`INF-01` — `VERIFIED` (Closed di FASE 02 & FASE 03 — `7c248df`):** `kong` menunggu `auth: service_healthy`, lockfiles backend/frontend aktif (FASE 02), dan autentikasi Basic Auth Supabase Studio (`DASHBOARD_USERNAME`/`DASHBOARD_PASSWORD`) aktif melalui Kong pada `127.0.0.1:3000` (`401` tanpa/salah kredensial, `200` kredensial sah, direct host port container `studio` ditutup).
