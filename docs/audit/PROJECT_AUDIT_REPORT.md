# SnapBox — Forensic Project Audit Report (FASE 01)

> **Task ID:** `SB-P1-001`  
> **Tanggal Audit:** 2026-11-23 (FASE 01 — Final Freeze)  
> **Mode Pemeriksaan:** Read-Only Static Code & Configuration Audit  
> **Sumber Bukti Utama:** `docs/audit/RAW_INSPECTION_DUMP.md` (54 file: 51 teks utuh/disensor, 3 font biner) + Metadata Arsip ZIP + Screenshot Spreadsheet RJ23C

## 1. Ringkasan Eksekutif

Audit forensik berbasis bukti terhadap 54 file aktual di repository `SnapBox` menghasilkan temuan utama berikut:
1. **Status Verifikasi Objektif (16 Kriteria — Tanpa Skor Bobot Buatan):** `0/16 VERIFIED` (runtime belum diuji di FASE 01), `12/16 STATIC VERIFIED` (kode inti tersedia), `1/16 UNVERIFIED` (integrasi n8n — workflow aktual di volume belum diperiksa), `2/16 NOT IMPLEMENTED` (automated test suite; Guest/Quick Booth Mode & public deployment), `1/16 IN PROGRESS` (dokumentasi resmi), `0/16 FAILED`, `0/16 BLOCKED`. Klaim lama ("progres 70%", "21 test lulus") berstatus **`UNVERIFIED`**.
2. **Koreksi Fakta Stack Aktual:** Frontend menggunakan **React 18 + Vite 5 + Custom CSS** (`theme.css` 2.735 baris, tanpa Tailwind), dan backend menggunakan **Node.js 20 + Express 4** (tanpa Sharp — seluruh 6 algoritma DIP diproses client-side di `dipAlgorithms.js`).
3. **Temuan Keamanan, Konfigurasi & Jaringan Lokal:**
   - **P0 Lokal (FASE 02):** Risiko audit statis pada privilege database (`SEC-01`: `public.set_user_role` & fungsi `SECURITY DEFINER`), RLS `public.strips` (`SEC-02`), kebocoran token JWT di query URL (`SEC-04`), serta isu konfigurasi & portabilitas deployment (`CFG-01`: hardcoded URL, CORS statis, dan hardcoded public `ANON_KEY` — bukan kebocoran credential kritis).
   - **P0 Production Readiness (FASE 04):** `SEC-03` — secret sensitif default dev di `.env` (`POSTGRES_PASSWORD`, `JWT_SECRET`, `SERVICE_ROLE_KEY`, `DASHBOARD_PASSWORD`) yang identik dengan `.env.example`; wajib dirotasi penuh sebelum public deployment.
   - **P1 Local Network Exposure (FASE 02 — `SB-P2-010`):** `SEC-06` — 6 service di `docker-compose.yml` mempublikasikan port tanpa prefix `127.0.0.1:` sehingga dapat terikat ke seluruh interface host (`0.0.0.0`), memaparkan DB, Studio tanpa auth, n8n, Kong, Backend, dan Frontend ke jaringan lokal.
4. **Baseline Lokal Terjaga:** Local Docker Compose (9 service + 3 volume, RAM host 16 GB) adalah baseline akademik yang wajib dipertahankan utuh saat stabilisasi lokal (FASE 02) maupun publikasi terpisah (FASE 04–05).

## 2. Matriks Audit Detail Berbasis Bukti (8 Domain)

### A. Struktur Project & Version Control
- **Status:** `STATIC VERIFIED`
- **Bukti:** 54 file terinventarisasi (`master` @ `994b32b`). Tracked files bersih (`git diff` dan `git diff --cached` kosong), terdapat 1 file audit untracked (`docs/audit/RAW_INSPECTION_DUMP.md`) hasil `SB-P1-001`. `.env` ada di disk lokal, diabaikan `.gitignore:5`, dan terkonfirmasi **tidak pernah masuk commit maupun reflog Git** pada seluruh ref.
- **Temuan:** Belum ada `README.md`/`docs/` sebelum FASE 01; belum ada `package-lock.json` di `frontend/` & `backend/`; tidak ada Git remote; folder `scratch/` dari ZIP lama telah dihapus lewat `git filter-branch`.

### B. Frontend (React, Vite, UI/UX, Camera, DIP, Strip, Gallery, Admin)
- **Status:** `STATIC VERIFIED`
- **Lokasi:** `frontend/src/**` (19 `.jsx`, 3 `.js`, `theme.css`)
- **Bukti Implementasi:** Router custom (`App.jsx`), `CameraPreview.jsx` (`getUserMedia` 1280×720, mirror, error handling, cleanup), `dipAlgorithms.js` (6 algoritma piksel murni), `PhotoStripComposer.jsx` (3 template), `GalleryPage.jsx` (`AuthenticatedImage` via `Authorization: Bearer`).
- **Temuan:**
  1. **`CFG-01` (P0 — Konfigurasi & Portabilitas Deployment, bukan kebocoran credential kritis):** `frontend/src/services/auth.js:6-8` men-hardcode `SUPABASE_AUTH_URL`, `BACKEND_API_URL`, dan public `ANON_KEY`; `GalleryPage.jsx:6` & `AdminDashboard.jsx:12` men-hardcode `http://localhost:3001`. Meskipun `ANON_KEY` memang dirancang untuk sisi frontend/browser, hardcode ini mengabaikan `VITE_*` di `docker-compose.yml:203-205` dan menghambat portabilitas lintas environment.
  2. **`SEC-04` (P0 — Risiko Audit Statis):** `AdminDashboard.jsx:536,566` menyisipkan `?token=${token}` pada link `<a href>` unduhan.
  3. **`BUG-05` (P1):** `AdminDashboard.jsx:415-421` memetakan label template salah (`classic_white`/`neon_party`/`pastel_dream`), dan baris `531` membaca `sessionDetail.strip.file_size_bytes` yang tidak ada pada tabel `strips`.
  4. **`BUG-06` (P1):** `ProtectedRoute.jsx:20` memanggil `navigate('/login')` langsung saat render dan masih memakai inline style tema ungu lama + emoji.
  5. **`BUG-07` s.d. `BUG-10` (P2):** Token CSS `--r-img` belum didefinisikan di `theme.css`; `PhotoboothPage.jsx` mencampur `setInterval`/`setTimeout` di 1 ref & tanpa guard `captureFrame() === null`; `AuthContext.jsx` tetap fallback ke `localStorage` saat `fetchMyProfile` gagal (`401`) dan belum punya refresh token; `vintage_film` belum merender `decoration`; slider DIP belum di-throttle.
  6. **Gap Akses Publik (`FR-11` — `NOT IMPLEMENTED`):** `/camera` saat ini berada di dalam `<ProtectedRoute>`. Sesuai keputusan Owner (Option 1), akan dipisahkan menjadi **Guest / Quick Booth Mode** + **Simpan Galeri Pribadi (login required)** pada FASE 03.

### C. Backend (Express API, Middleware, Routes, Storage)
- **Status:** `STATIC VERIFIED`
- **Lokasi:** `backend/src/**` (8 file `.js`)
- **Temuan:**
  1. **`CFG-01` (P0 — Portabilitas):** `server.js:25-33` men-hardcode CORS origin `localhost`.
  2. **`SEC-04` & `SEC-05` (P0/P1 — Risiko Audit Statis):** `middleware/auth.js` mengizinkan `req.query.token` (baris 60–62), membandingkan HMAC dengan `!==` bukan `crypto.timingSafeEqual` (baris 32), dan belum memvalidasi `header.alg === 'HS256'`.
  3. **`BUG-01` (P1):** `routes/photos.js:232-235` menghapus file saat error, tetapi tidak menghapus baris `sessions` yang sudah ter-insert di DB.
  4. **`BUG-02` (P1):** `routes/photos.js:493-496` menaikkan `download_count` pada setiap preview inline (bukan hanya `download=1`).
  5. **`BUG-03` (P1):** 5 endpoint di `admin.js` dan `photos.js` menyisipkan `req.params.id` ke URL PostgREST tanpa validasi format UUID.
  6. **`BUG-04` (P1):** `PATCH /api/admin/users/:id/role` tidak memblokir self-demotion di server.
  7. **`BUG-05b` (P1):** Strip ikut dicatat ke `public.photos` (`photo_type='strip'`), menggelembungkan `total_photos` di `/api/admin/stats` dan menduplikasi item pada modal inspeksi admin.
  8. **Hardening Tambahan:** Validasi range foto (`1..8`), enum `template_name`, tipe/panjang `full_name`, `Content-Type` strip dinamis, `path.sep` & magic bytes di `storage.js`, serta security headers & rate limiting dasar.

### D. Database, Privilege, Autentikasi & RLS
- **Status:** `STATIC VERIFIED`
- **Lokasi:** `supabase/volumes/db/` (`jwt.sql`, `roles.sql`, `init/01_schema.sql`–`06_photo_storage.sql`)
- **Temuan Risiko Audit Statis (Belum Dibuktikan Eksploitasi Runtime):**
  1. **`SEC-01` (P0 — Risiko Privilege Fungsi `SECURITY DEFINER`):** `05_profiles.sql:172-196` membuat `public.set_user_role(TEXT, public.app_role)` sebagai `SECURITY DEFINER` tanpa pembatasan `EXECUTE` terhadap `PUBLIC`, `anon`, dan `authenticated`. Karena default PostgreSQL memberikan `EXECUTE` ke `PUBLIC` dan `ANON_KEY` memang berada di browser, konfigurasi statis ini berisiko eskalasi privilege via PostgREST RPC jika tidak dikunci. **Penanganan pada FASE 02 wajib bersifat bersyarat setelah audit katalog (`information_schema.routine_privileges`, `pg_proc`, `pg_roles`, `pg_policies`, `pg_trigger`) dan pemanggil aktual** untuk `public.set_user_role()`, `public.get_user_role()`, `public.custom_access_token_hook()`, `public.handle_new_user()`, dan `public.sync_profile_role()`, tanpa menetapkan perintah `GRANT`/`REVOKE` final sebelum audit selesai dan tanpa merusak jalur sah dari backend, GoTrue, trigger, maupun RLS.
  2. **`SEC-02` (P0 — Risiko RLS Privasi `public.strips`):** `02_rls.sql:132-135` mendefinisikan `strips_select_public` (`FOR SELECT USING (TRUE)`), sehingga secara konfigurasi statis membuka akses baca tabel `strips` ke `anon` dan seluruh pengguna. Wajib diperketat menjadi `owner_or_admin`.
  3. **Utang Skema (Non-Blocking):** Duplikasi kolom di `06_photo_storage.sql` (`user_id`/`created_by`, `file_path`/`filepath`, dll.) dan tabel `public.filters` yang belum dipakai frontend.
  4. **Catatan Operasional Migrasi:** Menambahkan file SQL ke `supabase/volumes/db/init/` (`/docker-entrypoint-initdb.d`) tidak otomatis berjalan pada volume `postgres_data` yang sudah terinisialisasi; wajib diterapkan secara eksplisit setelah backup konsisten.

### E. Docker, Local Port Binding & Infrastructure (Baseline Akademik Lokal)
- **Status:** `STATIC VERIFIED` (runtime belum dijalankan di FASE 01)
- **Lokasi:** `docker-compose.yml`, `backend/Dockerfile`, `frontend/Dockerfile`, `supabase/volumes/api/kong.yml`
- **Bukti Pemeriksaan Port Binding (`SEC-06` — P1, Risiko Paparan Jaringan Lokal):**
  - `db`: `"5432:5432"` (`docker-compose.yml:39`) — tanpa `127.0.0.1:` (terbuka ke seluruh interface host).
  - `kong`: `"${KONG_HTTP_PORT}:8000"` & `"${KONG_HTTPS_PORT}:8443"` (`docker-compose.yml:135-136`) — tanpa `127.0.0.1:`; port `8443` tidak dibutuhkan host secara lokal.
  - `studio`: `"3000:3000"` (`docker-compose.yml:161`) — tanpa `127.0.0.1:` dan tanpa `DASHBOARD_USERNAME`/`DASHBOARD_PASSWORD`.
  - `backend`: `"3001:3001"` (`docker-compose.yml:189`) — tanpa `127.0.0.1:`.
  - `frontend`: `"5173:5173"` (`docker-compose.yml:212`) — tanpa `127.0.0.1:`.
  - `n8n`: `"5678:5678"` (`docker-compose.yml:231`) — tanpa `127.0.0.1:`.
  - `auth`, `rest`, `meta`: tidak mempublikasikan port host (internal `snapbox-network` saja).
- **Mitigasi (Masuk ke `SB-P2-010` — Local Docker Hygiene):** Batasi port host yang memang dibutuhkan ke `127.0.0.1:<port>:<port>`, hilangkan publikasi port host yang tidak dibutuhkan (`8443` dan evaluasi `5432`), pertahankan komunikasi antarkontainer via `snapbox-network` dan Docker DNS, serta verifikasi binding aktual saat runtime pada FASE 02. Status *localhost-only* tidak dinyatakan `VERIFIED` sebelum verifikasi runtime.
- **Temuan Lain (`INF-01`):** `kong` belum menunggu `auth: service_healthy`, belum ada `package-lock.json`, serta larangan keras `docker compose down -v`.

### F. Integrasi n8n
- **Status:** **`UNVERIFIED`**
- **Lokasi:** `backend/src/services/n8nService.js`, `backend/src/routes/photos.js:215-226`, `docker-compose.yml:216-233`
- **Bukti & Catatan Objektif:** Backend sender (`n8nService.js`) dan service `snapbox-n8n` (`n8nio/n8n:1.60.0`) berstatus `STATIC VERIFIED` (non-blocking `setImmediate`, timeout 5s, payload metadata non-sensitif, endpoint `/webhook/snapbox-photo-saved`). Tidak ditemukan file ekspor `.json` workflow di repository Git; namun karena n8n memakai persistent volume `n8n_data:/home/node/.n8n` yang belum diinspeksi, **ketiadaan JSON di repo tidak berarti workflow hilang**. Status workflow aktual tetap **`UNVERIFIED`** hingga diperiksa secara read-only pada FASE 02 dan diekspor + diamankan pada FASE 03.

### G. Pengujian (Testing)
- **Status:** **`NOT IMPLEMENTED`**
- **Bukti:** 0 file test ditemukan di workspace saat ini dan tidak ada script `test` di `package.json` frontend/backend. Status bukan `FAILED` karena belum ada eksekusi pengujian yang gagal.

### H. Keamanan & Privasi (Ringkasan & Pembagian Fase)
- **Secret Sensitif vs Public Key:** `.env` bersih dari Git history. `SEC-03` (secret sensitif default dev di `.env`: `POSTGRES_PASSWORD`, `JWT_SECRET`, `SERVICE_ROLE_KEY`, `DASHBOARD_PASSWORD`) diklasifikasikan sebagai **`P0 — PRODUCTION READINESS BLOCKER`** yang penanganan penuhnya masuk **FASE 04** sebelum publikasi (rotasi lokal opsional atas persetujuan Owner). `ANON_KEY` adalah public client key (isu portabilitas, bukan kebocoran credential kritis), sehingga penguncian privilege DB & RLS menjadi pertahanan utama.
- **Prioritas FASE 02 (Lokal):** Backup konsisten + restore test, audit katalog & penyesuaian bersyarat privilege (`set_user_role()`, `get_user_role()`, dll.) + pembatasan RLS `strips` via migrasi eksplisit, penghapusan `?token=` URL, hardening JWT, portabilitas env/CORS, dan pembatasan Docker port binding ke loopback (`127.0.0.1`).

## 3. Gap Analysis (Kondisi Aktual vs Target Akhir)

| Dimensi | Kondisi Aktual (FASE 01) | Target Akhir | Rencana Penutupan Gap |
| :--- | :--- | :--- | :--- |
| **Security & DB Privileges (Lokal)** | Risiko statis P0 (`SEC-01`, `SEC-02`, `SEC-04`) & P1 (`SEC-05`, `SEC-06`) | Privilege DB, RLS, JWT, file access, & loopback port binding teruji aman di runtime | **FASE 02** (lokal, dengan backup konsisten, migrasi eksplisit & rollback) |
| **Production Credentials (`SEC-03`)** | `.env` lokal identik `.env.example` (tidak di-track Git) | Seluruh secret produksi baru & unik sebelum eksposur publik | **FASE 04** (production readiness) |
| **Core Stability & Tests** | Bug P1 di backend/frontend; test suite `NOT IMPLEMENTED` | 0 bug P1 inti; automated test suite lulus 100% di lokal | **FASE 02** (lokal) |
| **Guest / Quick Booth UX** | `/camera` terkunci login (`NOT IMPLEMENTED` untuk guest) | Guest bisa buka langsung, ambil 4 foto, edit DIP, susun strip, preview, unduh PNG; simpan galeri tetap login | **FASE 03** |
| **n8n Integration** | Workflow aktual `UNVERIFIED`, belum ada ekspor JSON & webhook secret | Workflow diperiksa, diekspor ke `n8n/workflows/`, dan diamankan | **FASE 02** (inspeksi read-only) & **FASE 03** (ekspor & hardening) |
| **Local Baseline vs Public HTTPS** | Hardcoded `localhost`; public deploy `NOT IMPLEMENTED` | Local Docker tetap 100% utuh; Public HTTPS aktif terpisah untuk RJ23C | **FASE 02** (env portability) → **FASE 04–05** (public deploy) |
