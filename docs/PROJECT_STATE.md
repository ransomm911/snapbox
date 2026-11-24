# SnapBox — Current Project State

> **Status Dokumen:** Active (Single Source of Truth — Kondisi Terkini)  
> **Tanggal Update:** 2026-11-24 (FASE 02 — Batch 4D Final Closure Pasca UI OK)  
> **Fase Aktif:** FASE 02 — Local Stabilization, Security Hardening & Core Fixes (`VERIFIED` pada Runtime API/DB/Docker & Manual UI oleh Owner; menunggu Gate Approval Owner untuk FASE 03; **FASE 03 BELUM DISETUJUI**)  
> **Status Git & Working Tree:** Branch `phase-02/stabilization-core-fixes` (checkpoint commits: `f7ef6c7` untuk 21 file Batch 2–3, `4aef832` untuk `tests/e2e_phase2.mjs` + 5 dokumen Batch 4C, serta commit lokal Batch 4D untuk finalisasi 5 dokumen pasca `UI OK`). File `.env` berstatus ignored sesuai `.gitignore` dan tidak pernah dimasukkan ke Git.

## 1. Ringkasan Progres Berbasis Bukti (16 Kriteria — Tanpa Skor Bobot Buatan)

Dari **16 kriteria utama proyek** pasca-verifikasi FASE 02 (Batch 1–4D, termasuk konfirmasi **`UI OK`** oleh Owner di `http://localhost:5173`):

| Kategori Status | Jumlah Kriteria | Keterangan Objektif |
| :--- | :---: | :--- |
| **`VERIFIED` (Berhasil Diuji pada Runtime / Manual UI Owner)** | **12 / 16** | UI/UX Design System, Akses Kamera, Capture 4 Foto + Countdown + Review, Final Strip Preview/Download/Save, Backend Storage & Photos API (`T05`–`T11`), Gallery Pribadi, Auth/RBAC (`T02`–`T06`, `T10` + UI `401`), Admin Dashboard UI & Admin API (`T10` + UI blob download), DB Schema `01`–`07`, Local Docker 9 Services + Port Loopback (`T01`, Langkah 5 Batch 4A), Automated Test Suite `tests/e2e_phase2.mjs` (`12/12 PASS` + Cleanup PASS), Dokumentasi Resmi (`docs/`). |
| **`STATIC VERIFIED` (Kode/Build OK, Optimasi/Polish Ditunda ke FASE 03)** | **2 / 16** | DIP Editor (6 algoritma piksel client-side) & Photo Strip Composer (3 template) *(bekerja di frontend & `vite build` sukses 0 error; perbaikan `BUG-10` — performa slider DIP & dekorasi `vintage_film` — ditunda ke FASE 03)*. |
| **`UNVERIFIED` (Belum Dapat Dibuktikan Penuh)** | **1 / 16** | Integrasi n8n: workflow `YeU6pVdlo1ClITqp` (`My workflow`, webhook `snapbox-photo-saved` `POST`, `authentication: null`) aktif & `Started` secara **read-only** (runtime + backup), namun pengiriman webhook aktual dari backend tidak diuji & hardening ditunda ke FASE 03. |
| **`NOT IMPLEMENTED` (Belum Tersedia di Workspace)** | **1 / 16** | Guest / Quick Booth Mode (`FR-11`) & Public Deployment HTTPS (Link RJ23C) — dijadwalkan di FASE 03–05. |
| **`IN PROGRESS` (Non-Kode)** | **0 / 16** | Tidak ada. |
| **`FAILED` (Pengujian Dijalankan & Gagal)** | **0 / 16** | Tidak ada. |
| **`BLOCKED`** | **0 / 16** | Tidak ada blocker teknis aktif. |

## 2. Status Detail Per Fitur & Komponen (16 Kriteria)

| # | Fitur / Komponen | Dibuat? | Terintegrasi? | Diuji Runtime? | Terbukti Berjalan? | Status Klasifikasi |
| :-: | :--- | :---: | :---: | :---: | :---: | :--- |
| 1 | UI/UX Design System (`theme.css`, `Icon.jsx`, `Navbar`, `ProfileMenu`, `ProtectedRoute.jsx`) | Ya | Ya | Ya (`vite build` + Manual UI Owner) | Ya | `VERIFIED` |
| 2 | Akses Kamera (`CameraPreview.jsx`) | Ya | Ya | Ya (Manual UI Owner) | Ya | `VERIFIED` |
| 3 | Capture 4 Foto + Countdown + Review (`PhotoboothPage.jsx`) | Ya | Ya | Ya (`vite build` + Manual UI Owner) | Ya | `VERIFIED` |
| 4 | DIP Editor (6 Algoritma Piksel Client-Side) | Ya | Parsial* | Build OK (`BUG-10` ditunda FASE 03) | Parsial | `STATIC VERIFIED` |
| 5 | Photo Strip Composer (3 Template) | Ya | Ya | Build OK (`BUG-10` ditunda FASE 03) | Parsial | `STATIC VERIFIED` |
| 6 | Final Strip Preview, Download & Save | Ya | Ya | Ya (API `T05`–`T11` + Manual UI Owner) | Ya | `VERIFIED` |
| 7 | Backend Storage (`/app/uploads` + DB) | Ya | Ya | Ya (`T05`, `T07`–`T09`, `T11`) | Ya | `VERIFIED` |
| 8 | Gallery Pribadi (`GalleryPage.jsx`) | Ya | Ya | Ya (API `T05`, `T09` + Manual UI Owner) | Ya | `VERIFIED` |
| 9 | Auth & RBAC (GoTrue + JWT + RLS + `07_security_hardening.sql`) | Ya | Ya | Ya (`T02`–`T06`, `T10` + Manual UI Owner) | Ya | `VERIFIED` |
| 10 | Admin Dashboard UI & Admin API | Ya | Ya | Ya (Backend `T10` + Manual UI Owner) | Ya | `VERIFIED` |
| 11 | Database Schema & SQL Init (`01`–`07`) | Ya | Ya | Ya (Batch 2 + `T02`, `T05`, `T06`) | Ya | `VERIFIED` |
| 12 | Local Docker & Docker Compose (9 Service, Loopback `127.0.0.1`) | Ya | Ya | Ya (Batch 4A Langkah 3 & 5, `T01`) | Ya | `VERIFIED` |
| 13 | Integrasi n8n (Backend Sender + Workflow `YeU6pVdlo1ClITqp`) | Parsial | Parsial | Read-only (runtime + backup) | Parsial | `UNVERIFIED` |
| 14 | Automated Test Suite (`tests/e2e_phase2.mjs`) | Ya | Ya | Ya (`12/12 PASS` + Cleanup PASS) | Ya (`4aef832`) | `VERIFIED` |
| 15 | Guest / Quick Booth Mode (`FR-11`) & Public Deployment HTTPS | Belum | Belum | Belum | Belum | `NOT IMPLEMENTED` |
| 16 | Dokumentasi Resmi (`docs/` + `README.md`) | Ya | Ya | Verifikasi QC Batch 4B–4D | Ya (Docs) | `VERIFIED` |

*\*Catatan #4 & #5: DIP bekerja client-side di frontend namun tabel `public.filters` di DB belum terintegrasi, dan optimasi `BUG-10` (performa slider DIP & dekorasi `vintage_film`) ditunda ke FASE 03.*

### Baseline Data & Penyimpanan Terverifikasi (Snapshot Read-Only Batch 4D)
- `public.filters`: `12` | `public.photos`: `177` | `public.profiles`: `52` | `public.sessions`: `21` | `public.strips`: `21` | `public.user_roles`: `52`
- `/app/uploads`: `177` file (`leftover_e2e_users = 0`)
- Backup eksternal aman di `..\SnapBox-backups\phase02_batch1_20261124_012140` (`SHA256SUMS.txt` & `PRAGMA integrity_check = ok`).

## 3. Keputusan Produk Owner (Final)
- **Guest / Quick Booth Mode (Option 1 / `FR-11`):** Dijadwalkan pada **FASE 03**.
- **Baseline Akademik Lokal:** Local Docker Deployment (RAM 16 GB) dipertahankan penuh sebagai baseline akademik.
- **Ruang Lingkup FASE 02:** 100% lokal dan gratis; tidak ada aktivitas public deployment atau layanan berbayar.
- **Hasil Cek Manual UI oleh Owner (Batch 4D — 2026-11-24):** **`UI OK`** di `http://localhost:5173` (redirect `ProtectedRoute`, kamera/countdown/styling `PhotoboothPage`, galeri & unduh, modal detail & tombol unduh blob `AdminDashboard`, serta perilaku auth `401`) → seluruh perbaikan UI FASE 02 (`SB-P2-005`, `SB-P2-008`, `SB-P2-009`, `BUG-06`..`BUG-09`) berstatus **`VERIFIED (manual UI, oleh Owner)`**.

## 4. Daftar Temuan Bug, Keamanan, Konfigurasi & Jaringan Lokal

### P0 — Critical (Lokal FASE 02)
1. **`SEC-01` — `VERIFIED` (Closed di FASE 02):** `07_security_hardening.sql` membatasi `EXECUTE` pada `set_user_role`, `handle_new_user`, `sync_profile_role`, `custom_access_token_hook`, dan `get_user_role()` + privilege tabel/sequence `public`. Terbukti di katalog pasca-migrasi (Batch 2) dan `T06` (`anonRpc=401`, `userRpc=403`, `dbRole=user`).
2. **`SEC-02` — `VERIFIED` (Closed di FASE 02):** Policy `strips_select_public` diganti menjadi `strips_select_owner_or_admin`. Terbukti di `T05` (`anonStrips=200 []`, `userBStrips=200 []`, `userBSession=403`).
3. **`SEC-04` — `VERIFIED` (Closed di FASE 02):** `req.query.token` dihapus dari `auth.js` (`T04` `?token=`=`401`). Link `?token=` di `AdminDashboard.jsx` diganti ke `downloadAuthenticatedFile` (`git grep` = 0, `vite build` OK + `VERIFIED (manual UI, oleh Owner)`).
4. **`CFG-01` — `VERIFIED` (Closed di FASE 02):** `CORS_ORIGINS` berbasis env var + security headers terbukti di `T12` (`evilACAO=null`, `nosniff`, `DENY`). `frontend/src/` bebas hardcode `localhost` & `ANON_KEY` (`git grep` = 0, `vite build` OK + `VERIFIED (manual UI, oleh Owner)`).

### P0 — Production Readiness Blocker (Target FASE 04)
5. **`SEC-03` — `DITUNDA ke FASE 04`:** Rotasi penuh secret sensitif produksi pada `.env` (`POSTGRES_PASSWORD`, `JWT_SECRET`, `SERVICE_ROLE_KEY`, `DASHBOARD_PASSWORD`) sebelum public deployment.

### P1 — Important (Core Bugs, Security & Local Docker Hygiene)
6. **`SEC-05` — `VERIFIED` (Closed di FASE 02):** `verifySupabaseJWT` memvalidasi `header.alg === 'HS256'`, `crypto.timingSafeEqual`, `exp`/`nbf`. Terbukti di `T04` Batch 4A.1 (kontrol `HS256=200`, `HS512` valid sig=`401`, `none` valid sig=`401`, `none` empty sig=`401`).
7. **`SEC-06` — `VERIFIED` (Closed di FASE 02):** 6 published port terikat eksklusif ke `127.0.0.1` (`com.docker.backend`), `8443` dihapus. Terbukti di Langkah 5 Batch 4A (`docker port` + `Get-NetTCPConnection`).
8. **`BUG-01` — `VERIFIED` (Closed di FASE 02):** Magic bytes guard (`storage.js`) + atomic rollback DB & disk (`photos.js`). Terbukti di `T08` Batch 4A.1 (partial write `[valid PNG, invalid magic]` → `400 INVALID_IMAGE_DATA`, semua delta = `0`).
9. **`BUG-02` — `VERIFIED` (Closed di FASE 02):** `download_count` hanya naik jika `download=1`/`true`. Terbukti di `T09` (`afterPreview=0`, `afterDownload=1`) + `VERIFIED (manual UI, oleh Owner)`.
10. **`BUG-03` — `VERIFIED` (Closed di FASE 02):** Validasi UUID `:id` (`validators.js`) pada `admin.js` dan `photos.js`. Terbukti di `T07` & `T10` (`400 INVALID_UUID`).
11. **`BUG-04` — `VERIFIED` (Closed di FASE 02):** Self-demotion admin diblokir di `admin.js`. Terbukti di `T10` (`400 SELF_ROLE_CHANGE_FORBIDDEN`).
12. **`BUG-05` / `BUG-05b` — `VERIFIED` (Closed di FASE 02):** `total_photos` mengecualikan `photo_type='strip'` (`157===157`), `strip.file_size_bytes > 0`, `stripInPhotos=0` terbukti di `T10`; mapping label template & modal UI `AdminDashboard.jsx` `VERIFIED (manual UI, oleh Owner)`.
13. **`BUG-06` — `VERIFIED (manual UI, oleh Owner)` (Closed di FASE 02):** `ProtectedRoute.jsx` memindahkan `navigate('/login')` ke `useEffect` + token `theme.css` (`vite build` OK + cek manual UI Owner).
14. **`INT-01` — `Workflow Aktif & Started (Read-Only, Runtime + Backup)` (`UNVERIFIED` full E2E):** Workflow `YeU6pVdlo1ClITqp` (`My workflow`, webhook `snapbox-photo-saved` `POST`, `authentication: null`) terkonfirmasi aktif & Started secara read-only. Pengiriman webhook dari backend tidak diuji; hardening webhook **DITUNDA ke FASE 03**.
15. **`TST-01` — `VERIFIED` (Closed di FASE 02):** `tests/e2e_phase2.mjs` lulus `12/12 PASS` + Cleanup PASS (`0` leftover users), di-commit pada `4aef832`.

### P2 — Polish & Hygiene
16. **`BUG-07` — `VERIFIED (manual UI, oleh Owner)` (Closed di FASE 02):** `--r-img: 12px` didefinisikan di `theme.css` (`vite build` OK + cek manual UI Owner).
17. **`BUG-08` — `VERIFIED (manual UI, oleh Owner)` (Closed di FASE 02):** `PhotoboothPage.jsx` memisahkan ref interval/timeout + guard `captureFrame()` null (`vite build` OK + cek manual UI Owner).
18. **`BUG-09` — `VERIFIED (manual UI, oleh Owner)` (Closed di FASE 02):** `AuthContext.jsx` + `services/auth.js` memanggil `clearSession()` saat backend mengembalikan `401` (`vite build` OK + cek manual UI Owner).
19. **`BUG-10` — `DITUNDA ke FASE 03`:** Dekorasi `vintage_film` & performa slider DIP (`PhotoStripComposer.jsx`, `PhotoEditor.jsx`).
20. **`INF-01` — `VERIFIED` (Kong `depends_on` & Lockfiles) / `DITUNDA ke FASE 03` (Studio Auth):** `kong` menunggu `auth: service_healthy` + `backend/package-lock.json` & `frontend/package-lock.json` dibuat dan lolos `docker compose up --build -d` (Batch 4A Langkah 3). Autentikasi Supabase Studio (`DASHBOARD_USERNAME`/`DASHBOARD_PASSWORD`) **DITUNDA ke FASE 03**.
