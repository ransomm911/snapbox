# SnapBox — Changelog

Seluruh perubahan penting pada proyek SnapBox dicatat secara kronologis.

## [Unreleased — FASE 05] — 2026-11-25

*(Commits pada branch `phase-5/public-https-deploy` di atas `master` @ `1907355`: `0da711a` Batch 5-01 `PHASE_05.md` + `cloud_init.sql` + optional JWKS auth, `0340634` Batch 5-02F adapter Vercel Serverless + chunked upload anti-4,5 MB, serta commit penutupan Batch 5-04 sebelum merge `--no-ff` ke `master` dan push ke `origin`.)*

### Added
- **Paket SQL Cloud Idempoten (`SB-P5-001` / `0da711a`):** Menambahkan `supabase/cloud_init.sql` (konsolidasi skema, RLS, RBAC, seed, profiles, storage enhancement, security hardening, serta Private Bucket `snapbox-media`) untuk Supabase Cloud Free (`snapbox-prod`).
- **Dukungan Opsional JWKS (`SB-P5-001` / `0da711a`):** Menambahkan verifikasi asimetris `ES256`/`RS256` via JWKS (`AUTH_ALLOW_JWKS=true`) di `backend/src/middleware/auth.js` dengan `0` dependency baru sambil mempertahankan mode default lokal `HS256`-only (`9/9` mock unit test PASS).
- **Adapter Vercel Serverless & Chunked Upload (`SB-P5-002` / `0340634`):** Menambahkan `backend/api/index.js`, `backend/vercel.json`, guard `require.main === module` + `module.exports = app` di `backend/src/server.js`, endpoint bertahap `POST /api/photos/sessions/init`, `/:id/assets`, `/:id/finalize` di `backend/src/routes/photos.js`, serta `ensureVercelSafeDataUrl` + chunked `savePhotoSession` dengan rollback otomatis di `frontend/src/services/auth.js`.
- **Deployment HTTPS Publik Rp 0 (`SB-P5-002`):** Men-deploy Frontend (`https://snapbox-eight.vercel.app`) dan Backend Serverless (`https://snapbox-backend.vercel.app`) pada Vercel Hobby (`$0`, tanpa kartu kredit) terhubung ke Supabase Cloud Free (`$0` `snapbox-prod`, Auth Hook `public.custom_access_token_hook` aktif, Private Bucket `snapbox-media`).

### Verified
- `LIVE_HTTPS_E2E=PASS` (Batch 5-03): `/health` `200` (`storage_driver="supabase"`), `/health/supabase` `200` (`supabase="connected"`), `CORS_STATUS=204`, `UNAUTH_STATUS=401`, Landing Page, ProtectedRoute redirect (`/gallery` & `/admin` → `/login`), Guest Mode (`Grayscale`, strip `640x2050`, PNG `110927` bytes), Authenticated Cloud E2E (`Thresholding`, chunked upload `init=201` + `assets=9x201` + `finalize=200`, max payload `146722` bytes `< 4,5 MB`, preview/download `200`, delete cleanup `0` sesi), `CONSOLE_ERRORS=0`, `PAGE_EXCEPTIONS=0`, `FAILED_HTTP_REQUESTS=0`, sehingga seluruh proyek mencapai **`17 / 17 VERIFIED`**.

## [Unreleased — FASE 04] — 2026-11-25

*(Commits lokal pada branch `phase-4/sec03-deploy-prep` di atas `master` @ `c55e51a`: `ae4820e` Batch 4-01 kickoff & sinkronisasi plan, `f7e745c` Batch 4-02 backup konsisten & restore test, `8bae2df` Batch 4-03 `SEC-03` rotasi penuh secret lokal & regresi, `60e71f6` Batch 4-04B Dual-Mode Storage Adapter & SPA configs, serta commit penutupan Batch 4-05 sebelum merge lokal `--no-ff` ke `master`.)*

### Added
- **Dokumentasi & Sinkronisasi FASE 04 (`SB-P4-001` / `ae4820e`):** Menambahkan `docs/phases/PHASE_04.md` serta menyinkronkan `docs/ROADMAP.md` dan `docs/DEPLOYMENT_PLAN.md` (mengunci arsitektur Opsi A Hybrid Managed Cloud).
- **Backup Konsisten Pra-`SEC-03` (`SB-P4-002` / `f7e745c`):** Menyimpan backup terverifikasi (`postgres.dump`, `globals.sql`, `uploads_data.tar.gz`, `n8n_data.tar.gz`, `env.backup`, `SHA256SUMS.txt` `5/5 OK`) di `..\SnapBox-backups\phase-04-pre-sec03_20261125_024558` beserta restore test terisolasi (`52/12/186/52/22/22/52`).
- **Dual-Mode Storage Adapter (`SB-P4-004` / `60e71f6`):** Menambahkan dukungan `STORAGE_DRIVER=supabase` (private bucket via native `fetch` Node 20 tanpa dependency baru) di `backend/src/services/storage.js`, dengan default tetap `local` (`/app/uploads`), serta `readImageFile()` pada `backend/src/routes/photos.js`.
- **Konfigurasi SPA & Proxy Produksi (`SB-P4-004` / `60e71f6`):** Menambahkan `frontend/vercel.json` (SPA rewrite + security headers), `frontend/public/_redirects` (Netlify fallback), dukungan opsional `TRUST_PROXY`, dan field `storage_driver` pada `GET /health` di `backend/src/server.js`.

### Security
- **Rotasi Penuh Secret Lokal `SEC-03` (`SB-P4-003` / `8bae2df`):** Merotasi `POSTGRES_PASSWORD`, `JWT_SECRET`, `ANON_KEY`, `SERVICE_ROLE_KEY`, `DASHBOARD_PASSWORD`, dan `N8N_WEBHOOK_SECRET`, mengisi `CORS_ORIGINS` eksplisit di `.env`, serta menyinkronkan 6 role login PostgreSQL dan `app.settings.jwt_secret` (4-layer auth OLD ditolak / NEW diterima `PASS`).

### Verified
- `SUPABASE_STORAGE_MOCK_TEST=PASS` (6/6 kasus), `vite build` produksi (`exit 0`, `/app/dist` dibersihkan), `GET /health` (`storage_driver="local"`), `node tests/e2e_phase2.mjs` (`12/12 PASS` + `Cleanup: PASS`), Browser Smoke QA (`CONSOLE_ERRORS=0`, `PAGE_EXCEPTIONS=0`, `HTTP_401_COUNT=0`), `SCAN_HITS=0`, serta baseline DB (`52/12/186/52/22/22/52`) & `/app/uploads` (`186` file) 100% utuh.

## [Unreleased — FASE 03.5] — 2026-11-24

*(Commits lokal pada branch `phase-3.5/ui-ux-polish` di atas `master` @ `1d80577`: `f14a8c2` kickoff, `47e3cf3` UI/UX & Mobile Fix, `95461c6` Visual System Analog Film Lab & Guest-First Showcase, `4d8e9d2` 2-Column Live Contact Sheet Camera, `2f53661` 12 Efek Piksel & Hold-to-Compare, `8182c1f` 9 Frame Artistik Kurasi & 2-Column Exhibition Reveal, serta commit penutupan Batch 3.5-05B sebelum merge lokal `--no-ff` ke `master`.)*

### Added
- **Visual System Analog Film Lab & Guest-First Showcase (`95461c6`):** Menerapkan palet editorial (`#F4F0E8`, `#141312`, `#E04826`, darkroom `#141311`, Instrument Serif Italic + JetBrains Mono) serta halaman `LandingShowcasePage.jsx` pada `/` untuk tamu tanpa redirect ke `/login`.
- **2-Column Live Contact Sheet Camera (`4d8e9d2`):** Menambahkan HUD viewfinder (`READY · 16:9` / `REC ●` & `FRAME 0X / 04`) pada `CameraPreview.jsx` dan panel Contact Sheet 4 slot real-time pada `PhotoboothPage.jsx` (1 baris horizontal di mobile `390px`).
- **Photo Editor 12 Efek, Live Thumbnails & Hold-to-Compare (`2f53661`):** Menambahkan 6 efek piksel `ImageData` murni (`Sepia Film`, `Duotone`, `Halftone`, `Pixelate`, `Ink Sketch`, `Film Grain`) di `dipAlgorithms.js` dan meng-upgrade `PhotoEditor.jsx` dengan grid 12 Live Photo Thumbnails ter-cache (`<= 144px`) serta tombol `"Tahan untuk lihat asli"` (tetap menjaga `BUG-10` ekspor `1280x720`).
- **9 Frame Artistik Kurasi & 2-Column Exhibition Reveal (`8182c1f`):** Membuat `frontend/src/utils/stripTemplates.js` (9 frame dalam 3 kategori dengan custom Canvas clip shapes & pemetaan aman ke enum resmi backend), memperbarui `PhotoStripComposer.jsx` dengan filter kategori & mini-preview SVG, serta merombak `FinalStripPreview.jsx` menjadi layout pameran 2 kolom.

### Changed
- **Mobile `390x844` & Admin Dashboard Polish (`47e3cf3`):** Memperbaiki single-row navbar/stepper, kontrol kamera mobile, kontras kartu `GalleryPage.jsx`, grid KPI 6 kolom, serta pagination client-side pada `AdminDashboard.jsx`.
- **Clean Brand Copywriting (`SB-P35-005B`):** Menghapus seluruh jargon "DIP / Digital Image Processing / citra digital" dari teks tampilan pengguna, menyinkronkan copywriting `12 Efek` & `9 Frame`, serta menyingkat label kartu `35mm Film`.

### Verified
- `vite build` exit `0`, `node tests/e2e_phase2.mjs` (`12/12 PASS` + Cleanup PASS), 12 screenshot After v2 di `..\SnapBox-ui-audit-after-v2\` (`CONSOLE_ERRORS=0`, `NON_EXAMPLE_EMAILS=0`), Smoke QA (`DIP_TEXT_HITS=0`, `0` horizontal overflow Desktop & Mobile `390x844`), dan baseline DB (`52/12/186/52/22/22/52`) + `/app/uploads` (`186`) 100% utuh.

## [Unreleased — FASE 03] — 2026-11-24

*(Commits lokal pada branch `phase-03/guest-mode-and-hardening` di atas `master` @ `40a057c`: `c1c2a0a` Batch 03-01 kickoff, `e2014d5` Batch 03-02 `BUG-10`, `0a3009d` Batch 03-03 `FR-11` Guest Mode & login redirect fix, `7c248df` Batch 03-04 Studio Auth via Kong & n8n `INT-01`, serta commit lokal Batch 03-05 penutupan dokumentasi pra-merge.)*

### Added
- **Guest / Quick Booth Mode (`FR-11` — Option 1, `SB-P3-003` / `0a3009d`):** Membuka rute `/camera` tanpa login melalui CTA **"Coba langsung tanpa akun (Quick Booth)"** di `LoginPage.jsx`, indikator `Mode Tamu` & navigasi kontekstual pada `Navbar.jsx` dan `PhotoboothPage.jsx`, serta unduh PNG 100% client-side + CTA **"Masuk untuk simpan galeri"** di `FinalStripPreview.jsx` tanpa menulis ke DB atau `/app/uploads` (endpoint privat tetap `401`).
- **Workflow n8n Bersih (`INT-01` / `FR-10`, `SB-P3-004` / `7c248df`):** Menambahkan `n8n/workflows/snapbox-photo-saved.json` (`id: SnapBoxWhSaved01`, `0` secret literal) yang memvalidasi header `X-SnapBox-Webhook-Secret` terhadap `$env.N8N_WEBHOOK_SECRET` dan mengembalikan `200` (`ok: true`) atau `401` (`unauthorized`).
- **Dokumentasi Fase:** Menambahkan `docs/phases/PHASE_03.md` (`c1c2a0a`) dan placeholder `N8N_WEBHOOK_SECRET=change-me-local-webhook-secret` pada `.env.example` (`7c248df`).

### Security
- **Autentikasi Supabase Studio via Kong (`INF-01` / `SB-P3-004` / `7c248df`):** Mengaktifkan `_transform: true`, service `dashboard` (`http://studio:3000/`), plugin `basic-auth` (`hide_credentials: true`), dan consumer `DASHBOARD` berbasis `${DASHBOARD_USERNAME}` / `${DASHBOARD_PASSWORD}` pada `supabase/volumes/api/kong.yml`; memetakan `127.0.0.1:3000:3000` melalui `snapbox-kong` (`KONG_PROXY_LISTEN: "0.0.0.0:8000, 0.0.0.0:3000"`), menggunakan substitusi `awk` berbasis `ENVIRON`, serta menutup host port binding langsung pada container `snapbox-studio` (`401` tanpa/salah auth, `200` auth sah).
- **Hardening Webhook n8n (`INT-01` / `SB-P3-004` / `7c248df`):** Meneruskan `N8N_WEBHOOK_SECRET` ke `backend` dan `n8n` (beserta `N8N_BLOCK_ENV_ACCESS_IN_NODE: "false"` pada `n8n`) di `docker-compose.yml`, serta mengirim header `X-SnapBox-Webhook-Secret` dari `backend/src/services/n8nService.js` secara non-blocking (`5000ms` timeout).

### Fixed
- **DIP Slider Performance & Dekorasi `vintage_film` (`BUG-10` — `SB-P3-002` / `e2014d5`):** Mengoptimasi pratinjau slider DIP pada `PhotoEditor.jsx` tanpa menurunkan resolusi ekspor penuh dan menambahkan render dekorasi `sparkles` & `hearts` pada template `vintage_film` di `PhotoStripComposer.jsx`.
- **Login Redirect Bounce (`SB-P3-003` / `0a3009d`):** Memindahkan navigasi pasca-login pada `LoginPage.jsx` ke `useEffect` berbasis `!authLoading && isAuthenticated` agar redirect ke `/dashboard` atau `/admin` mulus tanpa bounce ke `/login`.

### Verified
- Regresi gabungan FASE 02 + FASE 03 (`SB-P3-005`): `vite build` exit 0, `node tests/e2e_phase2.mjs` (`12/12 PASS` + Cleanup PASS), smoke Studio Auth (`401`/`200`, `studioHostPorts="NONE"`), smoke n8n `INT-01` (`401`/`200`, E2E simpan sesi `201` -> HTTP `200`, non-blocking `201`), automated browser CDP Guest Mode (`consoleErrors=0`, `pageExceptions=0`, `/dashboard` & `/admin` redirect `/login`, `POST /api/photos/sessions` tanpa token `401`), dan baseline DB (`52/12/177/52/21/21/52`) + `/app/uploads` (`177`) 100% utuh.

### Deferred
- **FASE 04–05:** `SEC-03` (rotasi penuh secret sensitif produksi `.env`) dan Public HTTPS Deployment (Link RJ23C).
- **Di Luar Scope FASE 03 (Keputusan Owner):** Fitur hapus sesi Admin lintas user.

## [Unreleased — FASE 02] — 2026-11-24

*(Commits lokal pada branch `phase-02/stabilization-core-fixes`: `f7ef6c7` untuk 21 file kode/migrasi Batch 2–3, `4aef832` untuk `tests/e2e_phase2.mjs` + 5 dokumen Batch 4C, serta commit lokal Batch 4D untuk finalisasi dokumentasi pasca konfirmasi `UI OK` oleh Owner.)*

### Added
- `supabase/volumes/db/init/07_security_hardening.sql` & `supabase/volumes/db/rollback/07_security_hardening_rollback.sql` (`SB-P2-003`)
- `backend/src/utils/validators.js` (`isValidUUID`, `ALLOWED_TEMPLATES`, `validateFullName` — `SB-P2-006`, `SB-P2-007`)
- `backend/package-lock.json` & `frontend/package-lock.json` (`SB-P2-010`)
- `tests/e2e_phase2.mjs` (12 kasus uji otomatis `T01`–`T12` + mandatory cleanup, `12/12 PASS` — `SB-P2-011`, `SB-P2-012`)

### Security
- **DB Privilege & RLS Hardening (`SEC-01`, `SEC-02`):** Pembatasan `EXECUTE` fungsi `SECURITY DEFINER` (`set_user_role`, `handle_new_user`, `sync_profile_role`, `custom_access_token_hook`, `get_user_role`), pencabutan privilege `TRUNCATE`/`TRIGGER`/`REFERENCES` & write `anon` pada 6 tabel `public`, serta penggantian policy `strips_select_public` menjadi `strips_select_owner_or_admin` (`T05`, `T06`).
- **Backend Auth & Transport (`SEC-04`, `SEC-05`, `CFG-01`):** Validasi `header.alg === 'HS256'`, `crypto.timingSafeEqual`, cek `exp`/`nbf`, penghapusan total `req.query.token`, `app.disable('x-powered-by')`, security headers, CORS berbasis `CORS_ORIGINS`, dan in-memory rate limiter pada `/api` (`T04`, `T12`).
- **Loopback Docker Port Binding (`SEC-06`):** Seluruh 6 published host ports di `docker-compose.yml` diikat ke `127.0.0.1` (`3000, 3001, 5173, 5432, 5678, 8000`) dan port `8443` dihapus.

### Fixed
- **Backend (`BUG-01` s.d. `BUG-05b` — `VERIFIED`):** Magic bytes guard (PNG/JPEG/WebP) & `path.sep` traversal guard di `storage.js`; atomic rollback file disk + baris `sessions` di `photos.js`; increment `download_count` hanya saat `download=1`/`true`; validasi UUID `:id` & `full_name`; blokir self-demotion admin; pemisahan strip vs photos di `admin.js` (`T03`, `T07`–`T11`).
- **Frontend (`CFG-01`, `SEC-04`, `BUG-05` s.d. `BUG-09` — `VERIFIED (manual UI, oleh Owner)` + `vite build` OK):** Migrasi `VITE_*` & `downloadAuthenticatedFile` via header `Authorization: Bearer` di `services/auth.js`, `GalleryPage.jsx`, `AdminDashboard.jsx`; perbaikan mapping template & ukuran strip di `AdminDashboard.jsx`; pemindahan `navigate('/login')` ke `useEffect` & token `theme.css` di `ProtectedRoute.jsx`; penambahan `--r-img` di `theme.css`; pemisahan timer ref & guard `captureFrame()` di `PhotoboothPage.jsx`; `clearSession()` saat `401` di `AuthContext.jsx`.

### Changed
- `docker-compose.yml`: Mount `:ro` `07_security_hardening.sql`, penambahan `CORS_ORIGINS`, `kong.depends_on.auth` ke `service_healthy` (`INF-01`).
- `.env.example`: Penambahan dokumentasi `CORS_ORIGINS`.
- `backend/src/server.js`: Pembaruan label `/health` menjadi `Phase 2 — Stabilized Local Runtime` (`T01`).
- Dokumentasi penutupan FASE 02 (`PHASE_02.md`, `PROJECT_STATE.md`, `CHANGELOG.md`, `LAST_REPORT.md`, `CURRENT_TASK.md`).

### Deferred
- **FASE 03:** Autentikasi Supabase Studio (`DASHBOARD_USERNAME`/`DASHBOARD_PASSWORD`), `BUG-10`, Guest / Quick Booth Mode (`FR-11`), dan hardening webhook n8n.
- **FASE 04:** `SEC-03` (rotasi penuh secret sensitif produksi `.env`).

## [Unreleased — FASE 01] — 2026-11-23

### Added (Paket Final Freeze FASE 01 — `SB-P1-002`)
- `docs/audit/RAW_INSPECTION_DUMP.md` *(Sudah tertulis di disk lokal pada `SB-P1-001` — `VERIFIED`)*
- `README.md`
- `docs/BLUEPRINT.md` (konteks institusi, batasan RAM 16 GB, keputusan Owner Guest/Quick Booth Option 1, baseline lokal)
- `docs/PRD.md`
- `docs/RULES.md` (hierarki kebenaran, klasifikasi `NOT IMPLEMENTED`, pemisahan `ANON_KEY` vs secret sensitif, backup konsisten + restore test, migrasi eksplisit existing volume, audit privilege bersyarat, local Docker port binding hygiene, larangan `docker compose down -v`)
- `docs/PROJECT_STATE.md` (status 16 kriteria tanpa skor bobot buatan, status Git akurat 1 file audit untracked, sinkronisasi `SEC-03` ke FASE 04, temuan port binding `SEC-06`)
- `docs/ROADMAP.md`
- `docs/CHANGELOG.md`
- `docs/MASTER_PROMPT_ANTIGRAVITY.md`
- `docs/DEPLOYMENT_PLAN.md`
- `docs/audit/PROJECT_AUDIT_REPORT.md` (termasuk audit port binding `docker-compose.yml` untuk 6 layanan)
- `docs/phases/PHASE_TEMPLATE.md`
- `docs/phases/PHASE_01.md` (`SB-P1-002` berstatus `PENDING — APPROVED FOR EXECUTION — DOCUMENTATION ONLY`)
- `docs/phases/PHASE_02.md` (`PROPOSED — BELUM DISETUJUI OWNER`, 100% lokal & gratis, `SB-P2-001` s.d. `SB-P2-013` termasuk mitigasi port binding di `SB-P2-010`, keputusan privilege bersyarat, acceptance test RLS/RPC fleksibel)
- `docs/handoff/CURRENT_TASK.md`
- `docs/handoff/LAST_REPORT.md`

### Changed
- Tidak ada perubahan pada source code aplikasi, database, Docker, maupun `.env` selama FASE 01 (strict read-only audit).

### Historical Baseline (Dari `git log` sebelum FASE 01)
- `994b32b` — Abaikan `scratch/` (rewrite history via `git filter-branch`)
- `5a77e3d` / `21a1a6c` — Header template vintage film netral
- `04b1240` / `0b7d58b` — Fase E: profil dipindah ke popup navbar (`ProfileMenu.jsx`)
- `5003533` / `8740d2b` — Footer strip netral (template 1 dan 2)
- `43917fe` / `dfd7aea` — Mount `frontend/public` agar font persisten
- `34c2357` / `cab27b5` — Fase D: redesign `GalleryPage` dan `AdminDashboard` ke sistem desain minimalis
- `7d13f2f` — Fase C dan perbaikan kecil
- `0e383e7` / `f6015da` — Baseline: implementasi fase 1–5 awal & redesign fase A–B
