# SnapBox — Raw Repository Inspection Dump (TASK SB-P1-001)

> **Tujuan Dokumen**: Data inspeksi repository SnapBox yang lengkap, aman (seluruh secret/kredensial/token telah disensor), dan dapat diverifikasi secara objektif untuk TASK `SB-P1-001`.
> **Aturan Keamanan**: Tidak ada nilai secret, password, API key, atau token JWT mentah yang disertakan dalam dokumen ini (berlaku untuk `.env`, `.env.example`, dan seluruh file source/konfigurasi).

## 1. Metadata Inspeksi & Cakupan

| Atribut | Nilai |
| :--- | :--- |
| **Task ID** | `SB-P1-001` |
| **Output Path (Relatif Root Repo)** | `docs/audit/RAW_INSPECTION_DUMP.md` |
| **Tanggal & Waktu Inspeksi** | `2026-11-23` (UTC+07:00 / Asia/Jakarta) |
| **Mode Inspeksi** | Read-only repository audit (tanpa instalasi dependency, tanpa Docker Compose up/down, tanpa migrasi DB, tanpa modifikasi source/config) |
| **Format Laporan** | File tunggal utuh (1 file, ~358 KB) — tidak perlu dipecah; **0 pemotongan kode (zero silent truncation)** |
| **Total File di Workspace (excl. `.git/`)** | **54 file** (51 file teks diperiksa & di-dump penuh + 3 file biner font `.woff2` dicatat metadatanya) |
| **Total Ukuran & Baris File Teks** | 328,696 bytes / 11,078 baris fisik |
| **Total Nilai Secret/Token Disensor** | 13 item pada 3 file (`.env`, `.env.example`, `frontend/src/services/auth.js`) |
| **Status Workflow n8n** | `UNVERIFIED` (tidak ada file workflow di repo; berpotensi tersimpan di persistent volume Docker `n8n_data`) |

### 1.1 Identifikasi Tipe File Konfigurasi & Source Code

| Kategori / Ekstensi | Jumlah di Repo | Keterangan |
| :--- | :---: | :--- |
| YAML (`.yml` / `.yaml`) | 2 | `docker-compose.yml`, `supabase/volumes/api/kong.yml` |
| JSON (`.json`) | 2 | `backend/package.json`, `frontend/package.json` (tidak ada lockfile `package-lock.json` di repo) |
| TOML (`.toml`) | 0 | Tidak ditemukan di repository |
| Shell Script (`.sh` / `.bash` / `.ps1`) | 0 | Tidak ada file shell script terpisah; terdapat inline `sh -c` entrypoint Kong dan healthcheck di `docker-compose.yml` |
| SQL (`.sql`) | 8 | `jwt.sql`, `roles.sql`, serta `01_schema.sql` s.d. `06_photo_storage.sql` di `supabase/volumes/db/` |
| JavaScript (`.js`) | 11 | 8 file backend (`backend/src/**/*.js`), 3 file frontend (`vite.config.js`, `services/auth.js`, `utils/dipAlgorithms.js`) |
| JSX (`.jsx`) | 19 | 19 file React (`frontend/src/**/*.jsx`) |
| CSS (`.css`) | 1 | `frontend/src/theme.css` |
| HTML (`.html`) | 1 | `frontend/index.html` |
| Dockerfile / Dockerignore | 4 | `backend/Dockerfile`, `backend/.dockerignore`, `frontend/Dockerfile`, `frontend/.dockerignore` |
| Environment & Git Rules | 3 | `.env` (ignored/untracked), `.env.example` (tracked), `.gitignore` |
| Markdown (`.md`) | 0 | Tidak ada file Markdown di repo sebelum pembuatan `docs/audit/RAW_INSPECTION_DUMP.md` |
| Binary Fonts (`.woff2`) | 3 | `frontend/public/fonts/instrument-sans-{400,500,600}.woff2` |

## 2. Pemeriksaan Git Pra-Inspeksi & Audit Status/Riwayat `.env`

### 2.1 Status Git Sebelum Inspeksi

- **Branch Aktif**: `master`
- **HEAD Commit**: `994b32b2c2944bd67c180e3f83b298fce0cfca45`
- **Working Tree Status (`git status --short --branch`)**: Bersih (tidak ada perubahan tracked maupun file untracked non-ignored)
- **Ignored Files on Disk (`git status --ignored -s`)**: `?? docs/
!! .env`
- **Remote Repository (`git remote -v`)**: Tidak ada remote terkonfigurasi
- **Git Stash (`git stash list`)**: Kosong (0 stash)

````text
# git status --short --branch
## master
?? docs/

# git show-ref
5a77e3d839d2bc3f9f2e32fac201feca36ba3b13 refs/heads/backup-sebelum-bersih
994b32b2c2944bd67c180e3f83b298fce0cfca45 refs/heads/master
370f94bd151c58038f0fa40dd34ea1d18da3fb4c refs/original/refs/heads/master

# git branch -a -v
  backup-sebelum-bersih 5a77e3d Header template vintage film netral
* master                994b32b Abaikan scratch/

# git log --all --oneline --decorate
994b32b (HEAD -> master) Abaikan scratch/
370f94b Abaikan scratch/
5a77e3d (backup-sebelum-bersih) Header template vintage film netral
21a1a6c Header template vintage film netral
04b1240 Fase E: profil dipindah ke popup navbar
0b7d58b Fase E: profil dipindah ke popup navbar
5003533 Footer strip netral (template 1 dan 2)
8740d2b Footer strip netral (template 1 dan 2)
43917fe Mount frontend/public agar font persisten
dfd7aea Mount frontend/public agar font persisten
34c2357 Perbaikan kecil fase D
5bdde1d Perbaikan kecil fase D
cab27b5 feat(ui): Phase D - redesign GalleryPage and AdminDashboard to minimalist system
469655f feat(ui): Phase D - redesign GalleryPage and AdminDashboard to minimalist system
7d13f2f Fase C dan perbaikan kecil
a6dba63 Fase C dan perbaikan kecil
0e383e7 Baseline: phase 1-5 dan redesign fase A-B
f6015da Baseline: phase 1-5 dan redesign fase A-B
````

### 2.2 Audit Tracking & Git History untuk `.env`

| Pertanyaan Audit | Hasil Verifikasi | Bukti Perintah Git (Tanpa Nilai Secret) |
| :--- | :--- | :--- |
| Apakah `.env` ada di disk lokal workspace? | **YA** (2,424 bytes) | File ditemukan di root workspace; tidak di-track Git |
| Apakah `.env` ter-track oleh Git saat ini? | **TIDAK** | `git ls-files "*env*"` hanya mengembalikan: `.env.example` |
| Apakah `.env` diabaikan oleh `.gitignore`? | **YA** | `git check-ignore -v .env` → `.gitignore:5:.env -> .env` |
| Apakah `.env` pernah masuk Git history (`master`, `backup-sebelum-bersih`, `refs/original/refs/heads/master`)? | **TIDAK PERNAH** | `git log --all --full-history --name-status -- "*env*" "*/.*env*" ".*env*"` dan `git rev-list --all --objects` hanya menemukan: `.env.example` |
| Apakah `.env` pernah tercatat di Git reflog? | **TIDAK PERNAH** | `git log -g --name-status -- ".env" "**/.env"` mengembalikan output kosong |
| Apakah `.env.example` ter-track dan masuk history? | **YA** | Ditambahkan pada commit initial `f6015da` (dan `0e383e7` pada ref pre-filter-branch) |

**Catatan Riwayat Rewrite Git (Faktual):**
- Ditemukan jejak `git filter-branch` pada `2026-11-10 04:33:43 +0700` yang menghapus folder `scratch/` (`scratch`, `scratch/test_gallery_bugfix.mjs`, `scratch/test_phase4_complete.mjs`, `scratch/test_phase4_e2e.mjs`) dari riwayat `master`.
- Ref lama `refs/heads/backup-sebelum-bersih` (`5a77e3d`) dan `refs/original/refs/heads/master` (`370f94b`) masih ada di `.git` lokal dan mereferensikan commit sebelum penghapusan `scratch/`.
- Verifikasi menyeluruh terhadap seluruh object tree di semua ref (`git rev-list --all --objects`) memastikan **file `.env` tidak pernah ada di branch/ref mana pun**, termasuk pada `backup-sebelum-bersih` dan `refs/original/refs/heads/master`.

````text
# git log --all --full-history --name-status --pretty=format:"%H %ai %s" -- "*env*" "*/.*env*" ".*env*"
0e383e7aa0952c11e8fefc681dd1554d15c59854 2026-11-09 18:57:17 +0700 Baseline: phase 1-5 dan redesign fase A-B
A	.env.example

f6015da8da818ef9e9130a4ec0231a9cf5cd5298 2026-11-09 18:57:17 +0700 Baseline: phase 1-5 dan redesign fase A-B
A	.env.example

# git log -g --name-status --pretty=format:"%H %ai %s" -- ".env" "**/.env"
(empty — no reflog entries touching .env)
````

## 3. Audit Keberadaan Workflow n8n

| Aspek | Temuan | Status |
| :--- | :--- | :--- |
| File ekspor workflow n8n (`.json`, folder `n8n/`) di repository | **Tidak ditemukan** di working tree maupun seluruh Git history (`git rev-list --all --objects` terkait n8n/workflow hanya menemukan: `backend/src/services/n8nService.js`) | Tidak ada di repo |
| Integrasi n8n di kode & Docker Compose | **Aktif terkonfigurasi**: container `snapbox-n8n` (`n8nio/n8n:1.60.0`, port `5678`) + backend `n8nService.js` memanggil `POST http://n8n:5678/webhook/snapbox-photo-saved` secara non-blocking pasca simpan sesi foto | Terverifikasi di kode |
| Keberadaan workflow aktual di runtime n8n (database SQLite / persistent volume) | `docker-compose.yml` me-mount Docker named volume `n8n_data:/home/node/.n8n` dan `.gitignore` mengabaikan `n8n/data/`. Workflow n8n sangat mungkin dibuat melalui UI n8n dan tersimpan di persistent volume/database n8n di luar repository Git. | **`UNVERIFIED`** |

**Kesimpulan Status n8n**: Karena inspeksi ini bersifat read-only terhadap repository (tanpa mengakses runtime container/volume Docker sesuai aturan tugas), ketiadaan file workflow di repository **tidak dapat disimpulkan sebagai ketiadaan workflow**. Keberadaan, definisi node, dan status aktif workflow `snapbox-photo-saved` ditandai secara eksplisit sebagai **`UNVERIFIED`** sampai persistent volume `n8n_data` atau instance runtime n8n diperiksa secara terpisah.

**Daftar Referensi n8n / Webhook di Repository (5 file):**
1. `docker-compose.yml` — volume `n8n_data`, env backend `N8N_WEBHOOK_URL: http://n8n:5678/webhook/snapbox-photo-saved`, service `n8n` (`n8nio/n8n:1.60.0`, port `5678:5678`, volume `n8n_data:/home/node/.n8n`).
2. `.gitignore` — baris 46: `n8n/data/`.
3. `backend/src/server.js` — baris 30: CORS origin allowlist mencakup `http://localhost:5678`.
4. `backend/src/services/n8nService.js` — implementasi `sendPhotoSavedEvent(payload)` dengan timeout 5000ms, payload metadata non-sensitif (`event: "photo_saved"`, `source: "snapbox"`, `session_id`, `session_code`, `user_id`, `photo_count`, `strip_saved`, `created_at`).
5. `backend/src/routes/photos.js` — baris 17 & 215–226: memanggil `sendPhotoSavedEvent` via `setImmediate()` setelah HTTP `201` dikirim pada `POST /api/photos/sessions`.

## 4. Inventaris Environment Variables & Ledger Penyensoran Secret

### 4.1 Perbandingan Variabel `.env` vs `.env.example` (Nilai Secret Disensor)

| Nama Variabel | Di `.env` | Di `.env.example` | Nilai Identik dengan `.env.example`? | Panjang Nilai di `.env` | Klasifikasi & Nilai Aman |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `POSTGRES_PASSWORD` | Ya | Ya | Ya (identik) | 35 chars | **SECRET (DISENSOR: `[REDACTED_SECRET]`)** — Nilai default dev identik dengan `.env.example` |
| `JWT_SECRET` | Ya | Ya | Ya (identik) | 55 chars | **SECRET (DISENSOR: `[REDACTED_SECRET]`)** — Nilai default dev identik dengan `.env.example` |
| `JWT_EXPIRY` | Ya | Ya | Ya (identik) | 4 chars | Non-secret: `3600` |
| `ANON_KEY` | Ya | Ya | Ya (identik) | 153 chars | **SECRET/TOKEN (DISENSOR: `[REDACTED_JWT_TOKEN]`)** — JWT pre-computed default dev Supabase |
| `SERVICE_ROLE_KEY` | Ya | Ya | Ya (identik) | 164 chars | **SECRET/TOKEN (DISENSOR: `[REDACTED_JWT_TOKEN]`)** — JWT pre-computed default dev Supabase |
| `DASHBOARD_USERNAME` | Ya | Ya | Ya (identik) | 5 chars | **KREDENSIAL (DISENSOR: `[REDACTED_CREDENTIAL]`)** — Kredensial Studio Dashboard |
| `DASHBOARD_PASSWORD` | Ya | Ya | Ya (identik) | 22 chars | **SECRET (DISENSOR: `[REDACTED_SECRET]`)** — Nilai default dev identik dengan `.env.example` |
| `API_EXTERNAL_URL` | Ya | Ya | Ya (identik) | 21 chars | Non-secret: `http://localhost:8000` |
| `SITE_URL` | Ya | Ya | Ya (identik) | 21 chars | Non-secret: `http://localhost:5173` |
| `KONG_HTTP_PORT` | Ya | Ya | Ya (identik) | 4 chars | Non-secret: `8000` |
| `KONG_HTTPS_PORT` | Ya | Ya | Ya (identik) | 4 chars | Non-secret: `8443` |

### 4.2 Variabel Environment Lain yang Didefinisikan / Dikonsumsi Kode & Docker Compose

| Variabel | Sumber / Lokasi | Nilai / Referensi |
| :--- | :--- | :--- |
| `POSTGRES_DB` | `docker-compose.yml:23` | `postgres` |
| `JWT_EXP` | `docker-compose.yml:25`, `supabase/volumes/db/jwt.sql:8` | `${JWT_EXPIRY}` |
| `GOTRUE_*` (13 variabel) | `docker-compose.yml:55-68` | Konfigurasi GoTrue Auth (menggunakan `${POSTGRES_PASSWORD}`, `${JWT_SECRET}`, `${API_EXTERNAL_URL}`, `${SITE_URL}`) |
| `PGRST_*` (5 variabel) | `docker-compose.yml:81-85` | Konfigurasi PostgREST (menggunakan `${POSTGRES_PASSWORD}`, `${JWT_SECRET}`) |
| `PG_META_*` (6 variabel) | `docker-compose.yml:98-103` | Konfigurasi postgres-meta (menggunakan `${POSTGRES_PASSWORD}`) |
| `KONG_*` (6 variabel) | `docker-compose.yml:118-123` | Konfigurasi Kong declarative mode (`KONG_DATABASE=off`) |
| `STUDIO_PG_META_URL`, `SUPABASE_*`, `AUTH_JWT_SECRET`, `DEFAULT_*` | `docker-compose.yml:150-159` | Konfigurasi Supabase Studio (Catatan: `DASHBOARD_USERNAME` & `DASHBOARD_PASSWORD` dari `.env` tidak di-pass ke service `studio`) |
| `PORT` | `docker-compose.yml:178`, `backend/src/server.js:21` | `3001` |
| `NODE_ENV` | `docker-compose.yml:179`, `backend/src/server.js:59,181` | `development` |
| `SUPABASE_URL` | `docker-compose.yml:180`, `backend/src/server.js:70`, `backend/src/services/supabase.js:6` | `http://kong:8000` |
| `SUPABASE_SERVICE_ROLE_KEY` | `docker-compose.yml:181`, `backend/src/server.js:71`, `backend/src/services/supabase.js:7` | `${SERVICE_ROLE_KEY}` (disensor) |
| `N8N_WEBHOOK_URL` | `docker-compose.yml:183`, `backend/src/services/n8nService.js:14` | `http://n8n:5678/webhook/snapbox-photo-saved` |
| `STORAGE_PATH` | `backend/src/services/storage.js:11` | Opsional; default `../../uploads` (`/app/uploads`) |
| `VITE_API_URL` | `docker-compose.yml:203` | `http://localhost:3001` *(tidak dibaca oleh `frontend/src/**` yang masih hardcode URL)* |
| `VITE_SUPABASE_URL` | `docker-compose.yml:204` | `http://localhost:8000` *(tidak dibaca oleh `frontend/src/**` yang masih hardcode URL)* |
| `VITE_SUPABASE_ANON_KEY` | `docker-compose.yml:205` | `${ANON_KEY}` *(tidak dibaca oleh `frontend/src/services/auth.js` yang masih hardcode literal JWT)* |
| `N8N_HOST`, `N8N_PORT`, `N8N_PROTOCOL`, `WEBHOOK_URL` | `docker-compose.yml:224-227` | `localhost`, `5678`, `http`, `http://localhost:5678/` |

### 4.3 Ledger Penyensoran Secret (Redaction Ledger)

Seluruh nilai kredensial, password, secret, dan token JWT di bawah ini telah disensor pada dump di Bagian 7:

| # | File | Baris | Variabel / Jenis | Token Pengganti | Panjang Asli |
| :---: | :--- | :---: | :--- | :--- | :---: |
| 1 | `.env` | 9 | `POSTGRES_PASSWORD` | `[REDACTED_SECRET]` | 35 chars |
| 2 | `.env` | 12 | `JWT_SECRET` | `[REDACTED_SECRET]` | 55 chars |
| 3 | `.env` | 16 | `ANON_KEY` | `[REDACTED_JWT_TOKEN]` | 153 chars |
| 4 | `.env` | 17 | `SERVICE_ROLE_KEY` | `[REDACTED_JWT_TOKEN]` | 164 chars |
| 5 | `.env` | 20 | `DASHBOARD_USERNAME` | `[REDACTED_CREDENTIAL]` | 5 chars |
| 6 | `.env` | 21 | `DASHBOARD_PASSWORD` | `[REDACTED_SECRET]` | 22 chars |
| 7 | `.env.example` | 13 | `POSTGRES_PASSWORD` | `[REDACTED_SECRET]` | 35 chars |
| 8 | `.env.example` | 16 | `JWT_SECRET` | `[REDACTED_SECRET]` | 55 chars |
| 9 | `.env.example` | 20 | `ANON_KEY` | `[REDACTED_JWT_TOKEN]` | 153 chars |
| 10 | `.env.example` | 21 | `SERVICE_ROLE_KEY` | `[REDACTED_JWT_TOKEN]` | 164 chars |
| 11 | `.env.example` | 24 | `DASHBOARD_USERNAME` | `[REDACTED_CREDENTIAL]` | 5 chars |
| 12 | `.env.example` | 25 | `DASHBOARD_PASSWORD` | `[REDACTED_SECRET]` | 22 chars |
| 13 | `frontend/src/services/auth.js` | 8 | `HARDCODED_JWT_LITERAL` | `[REDACTED_JWT_TOKEN]` | 153 chars |

## 5. Manifest Lengkap Seluruh File yang Diperiksa (54 File)

| # | Relative Path | Tipe | Bytes | Baris | Status Git | Sensor | Status Dump | SHA-256 (12 char) |
| :---: | :--- | :--- | ---: | ---: | :--- | :---: | :--- | :--- |
| 1 | `.env` | `dotenv` | 2,424 | 30 | ignored-untracked | Ya (6) | `FULL_REDACTED` | `0c58a8d9ef7a` |
| 2 | `.env.example` | `dotenv` | 2,568 | 34 | tracked | Ya (6) | `FULL_REDACTED` | `8321c1b00961` |
| 3 | `.gitignore` | `gitignore` | 977 | 52 | tracked | Tidak | `FULL_VERBATIM` | `d2592054555f` |
| 4 | `backend/.dockerignore` | `gitignore` | 54 | 7 | tracked | Tidak | `FULL_VERBATIM` | `9f48664a6c04` |
| 5 | `backend/Dockerfile` | `dockerfile` | 939 | 32 | tracked | Tidak | `FULL_VERBATIM` | `bd499f510126` |
| 6 | `backend/package.json` | `json` | 454 | 22 | tracked | Tidak | `FULL_VERBATIM` | `5d6ba8b75355` |
| 7 | `backend/src/middleware/auth.js` | `javascript` | 3,232 | 134 | tracked | Tidak | `FULL_VERBATIM` | `ff9479f52da2` |
| 8 | `backend/src/routes/admin.js` | `javascript` | 7,256 | 249 | tracked | Tidak | `FULL_VERBATIM` | `c4175dc44c85` |
| 9 | `backend/src/routes/auth.js` | `javascript` | 2,762 | 97 | tracked | Tidak | `FULL_VERBATIM` | `66a5a1d4ee71` |
| 10 | `backend/src/routes/photos.js` | `javascript` | 18,709 | 588 | tracked | Tidak | `FULL_VERBATIM` | `3e73e637922a` |
| 11 | `backend/src/server.js` | `javascript` | 6,281 | 184 | tracked | Tidak | `FULL_VERBATIM` | `07d9b1c92f44` |
| 12 | `backend/src/services/n8nService.js` | `javascript` | 2,603 | 80 | tracked | Tidak | `FULL_VERBATIM` | `2e6eda44ea8d` |
| 13 | `backend/src/services/storage.js` | `javascript` | 5,186 | 175 | tracked | Tidak | `FULL_VERBATIM` | `47540ae980cc` |
| 14 | `backend/src/services/supabase.js` | `javascript` | 1,305 | 50 | tracked | Tidak | `FULL_VERBATIM` | `cc88a2c4f6c2` |
| 15 | `docker-compose.yml` | `yaml` | 8,066 | 233 | tracked | Tidak | `FULL_VERBATIM` | `96656d3e472e` |
| 16 | `frontend/.dockerignore` | `gitignore` | 45 | 6 | tracked | Tidak | `FULL_VERBATIM` | `ec59826b248d` |
| 17 | `frontend/Dockerfile` | `dockerfile` | 557 | 26 | tracked | Tidak | `FULL_VERBATIM` | `d4d062c98d07` |
| 18 | `frontend/index.html` | `html` | 295 | 13 | tracked | Tidak | `FULL_VERBATIM` | `76fb63a326d9` |
| 19 | `frontend/package.json` | `json` | 478 | 23 | tracked | Tidak | `FULL_VERBATIM` | `94622d0c6f01` |
| 20 | `frontend/public/fonts/instrument-sans-400.woff2` | `binary` | 16,860 | BINARY | tracked | Tidak | `BINARY_METADATA_ONLY` | `9a91efaa3599` |
| 21 | `frontend/public/fonts/instrument-sans-500.woff2` | `binary` | 17,232 | BINARY | tracked | Tidak | `BINARY_METADATA_ONLY` | `9d3547da16d9` |
| 22 | `frontend/public/fonts/instrument-sans-600.woff2` | `binary` | 17,408 | BINARY | tracked | Tidak | `BINARY_METADATA_ONLY` | `efb770916eda` |
| 23 | `frontend/src/App.jsx` | `jsx` | 4,801 | 145 | tracked | Tidak | `FULL_VERBATIM` | `336e4a5a0760` |
| 24 | `frontend/src/components/camera/CameraPreview.jsx` | `jsx` | 7,157 | 217 | tracked | Tidak | `FULL_VERBATIM` | `f40652a55202` |
| 25 | `frontend/src/components/camera/CountdownOverlay.jsx` | `jsx` | 1,832 | 54 | tracked | Tidak | `FULL_VERBATIM` | `6f56975359da` |
| 26 | `frontend/src/components/camera/PhotoReview.jsx` | `jsx` | 3,615 | 117 | tracked | Tidak | `FULL_VERBATIM` | `0b9301e0b70a` |
| 27 | `frontend/src/components/editor/PhotoEditor.jsx` | `jsx` | 14,900 | 433 | tracked | Tidak | `FULL_VERBATIM` | `e7c0b4dcc03b` |
| 28 | `frontend/src/components/Icon.jsx` | `jsx` | 8,483 | 276 | tracked | Tidak | `FULL_VERBATIM` | `fad20e920a98` |
| 29 | `frontend/src/components/Navbar.jsx` | `jsx` | 5,097 | 148 | tracked | Tidak | `FULL_VERBATIM` | `b37e69a066c9` |
| 30 | `frontend/src/components/ProfileMenu.jsx` | `jsx` | 5,408 | 166 | tracked | Tidak | `FULL_VERBATIM` | `cca3bc1e3024` |
| 31 | `frontend/src/components/ProtectedRoute.jsx` | `jsx` | 3,138 | 125 | tracked | Tidak | `FULL_VERBATIM` | `ce9c163662ec` |
| 32 | `frontend/src/components/strip/FinalStripPreview.jsx` | `jsx` | 5,710 | 184 | tracked | Tidak | `FULL_VERBATIM` | `5bb285efdb65` |
| 33 | `frontend/src/components/strip/PhotoStripComposer.jsx` | `jsx` | 17,781 | 512 | tracked | Tidak | `FULL_VERBATIM` | `4f6843519897` |
| 34 | `frontend/src/context/AuthContext.jsx` | `jsx` | 3,797 | 148 | tracked | Tidak | `FULL_VERBATIM` | `2f17b9919762` |
| 35 | `frontend/src/main.jsx` | `jsx` | 333 | 14 | tracked | Tidak | `FULL_VERBATIM` | `1b849698957f` |
| 36 | `frontend/src/pages/AdminDashboard.jsx` | `jsx` | 25,080 | 594 | tracked | Tidak | `FULL_VERBATIM` | `e9273855326a` |
| 37 | `frontend/src/pages/GalleryPage.jsx` | `jsx` | 21,002 | 576 | tracked | Tidak | `FULL_VERBATIM` | `4d6d7d1fcaaa` |
| 38 | `frontend/src/pages/LoginPage.jsx` | `jsx` | 5,653 | 169 | tracked | Tidak | `FULL_VERBATIM` | `0bd128e4416d` |
| 39 | `frontend/src/pages/PhotoboothPage.jsx` | `jsx` | 11,107 | 340 | tracked | Tidak | `FULL_VERBATIM` | `633929cacc77` |
| 40 | `frontend/src/pages/RegisterPage.jsx` | `jsx` | 7,835 | 229 | tracked | Tidak | `FULL_VERBATIM` | `64366f4b5068` |
| 41 | `frontend/src/pages/UserDashboard.jsx` | `jsx` | 3,141 | 95 | tracked | Tidak | `FULL_VERBATIM` | `ef2532979f3c` |
| 42 | `frontend/src/services/auth.js` | `javascript` | 9,619 | 380 | tracked | Ya (1) | `FULL_REDACTED` | `bd237ed0213e` |
| 43 | `frontend/src/theme.css` | `css` | 52,779 | 2735 | tracked | Tidak | `FULL_VERBATIM` | `5f6e02090104` |
| 44 | `frontend/src/utils/dipAlgorithms.js` | `javascript` | 8,217 | 300 | tracked | Tidak | `FULL_VERBATIM` | `4f9adffa28dc` |
| 45 | `frontend/vite.config.js` | `javascript` | 778 | 31 | tracked | Tidak | `FULL_VERBATIM` | `0382e29cf87a` |
| 46 | `supabase/volumes/api/kong.yml` | `yaml` | 3,732 | 129 | tracked | Tidak | `FULL_VERBATIM` | `d9f264e18318` |
| 47 | `supabase/volumes/db/init/01_schema.sql` | `sql` | 7,174 | 163 | tracked | Tidak | `FULL_VERBATIM` | `9e213ecf924e` |
| 48 | `supabase/volumes/db/init/02_rls.sql` | `sql` | 5,474 | 169 | tracked | Tidak | `FULL_VERBATIM` | `84be55513861` |
| 49 | `supabase/volumes/db/init/03_rbac.sql` | `sql` | 5,015 | 122 | tracked | Tidak | `FULL_VERBATIM` | `3ff9a8f2be94` |
| 50 | `supabase/volumes/db/init/04_seed.sql` | `sql` | 3,439 | 162 | tracked | Tidak | `FULL_VERBATIM` | `ddddff8fa7cf` |
| 51 | `supabase/volumes/db/init/05_profiles.sql` | `sql` | 6,627 | 196 | tracked | Tidak | `FULL_VERBATIM` | `739dc5d7861c` |
| 52 | `supabase/volumes/db/init/06_photo_storage.sql` | `sql` | 4,675 | 89 | tracked | Tidak | `FULL_VERBATIM` | `0ed978f447c6` |
| 53 | `supabase/volumes/db/jwt.sql` | `sql` | 529 | 12 | tracked | Tidak | `FULL_VERBATIM` | `e1093238bf36` |
| 54 | `supabase/volumes/db/roles.sql` | `sql` | 577 | 13 | tracked | Tidak | `FULL_VERBATIM` | `2505ab766b89` |

## 6. Ringkasan Observasi Teknis Faktual (Evidence-Backed)

Berikut catatan faktual langsung dari kode & konfigurasi yang terinspeksi untuk membantu tahap verifikasi/audit lanjutan (tanpa mengubah kode apa pun):

1. **Hardcoded JWT & URL di Frontend**: `frontend/src/services/auth.js:6-8` menuliskan literal `SUPABASE_AUTH_URL`, `BACKEND_API_URL`, dan `ANON_KEY` (JWT mentah disensor pada dump), sementara `GalleryPage.jsx:6` dan `AdminDashboard.jsx:12` juga men-hardcode `API_BASE_URL = 'http://localhost:3001'` alih-alih memakai `import.meta.env.VITE_*` yang sebenarnya sudah didefinisikan di `docker-compose.yml:203-205`.
2. **Default Dev Secrets Identik di `.env` & `.env.example`**: Seluruh 11 variabel pada `.env` lokal memiliki nilai yang 100% identik dengan nilai contoh/default di `.env.example` (termasuk `POSTGRES_PASSWORD`, `JWT_SECRET`, `ANON_KEY`, `SERVICE_ROLE_KEY`, `DASHBOARD_USERNAME`, `DASHBOARD_PASSWORD`).
3. **JWT Verification & Query-Param Token**: `backend/src/middleware/auth.js:32` membandingkan HMAC signature dengan `!==` (bukan `crypto.timingSafeEqual`), tidak memvalidasi `header.alg === 'HS256'`, dan menerima token via query parameter `req.query.token` (baris 60–62). `AdminDashboard.jsx:536,566` meneruskan `?token=${token}` langsung pada URL `<a href>` unduhan.
4. **Input Validation pada PostgREST Filter Queries**: `backend/src/routes/admin.js:59,203-205` dan `backend/src/routes/photos.js:318,401,459,524` menyisipkan `req.params.id` langsung ke string URL PostgREST (`id=eq.${id}`) tanpa validasi format UUID terlebih dahulu.
5. **Inkonsistensi `download_count` pada Preview Strip**: `backend/src/routes/photos.js:493-496` menaikkan `download_count` setiap kali `GET /api/photos/strips/:id/download` dipanggil (termasuk saat preview inline tanpa `download=1` di `GalleryPage.jsx:338,454`), dan update dilakukan non-atomik via read-then-PATCH.
6. **Inkonsistensi Nama Template di Admin UI**: `AdminDashboard.jsx:415-421` memetakan label `classic_white`, `neon_party`, `pastel_dream`, padahal `PhotoStripComposer.jsx:4-8` dan constraint SQL `06_photo_storage.sql:52` menggunakan `classic_vertical`, `modern_grid`, `vintage_film`.
7. **Ketidaksinkronan Komentar/Schema vs Implementasi**:
   - `docker-compose.yml:165` menyebut `Express + Sharp`, namun `backend/package.json` hanya memiliki dependency `cors`, `dotenv`, `express` (tanpa `sharp`); seluruh algoritma DIP dieksekusi client-side pada `frontend/src/utils/dipAlgorithms.js`.
   - Tabel `public.filters` diisi 12 filter oleh `04_seed.sql` dan kolom `filter_name` / `filter_params` ada di `public.photos`, tetapi frontend (`PhotoEditor.jsx`) menggunakan preset hardcoded dan `POST /api/photos/sessions` tidak menyimpan `filter_name`/`filter_params`.
   - `docker-compose.yml:140-163` (service `studio`) tidak meneruskan `DASHBOARD_USERNAME` / `DASHBOARD_PASSWORD` dari `.env`.
   - `frontend/src/theme.css` tidak mendefinisikan custom property `--r-img` di `:root`, meskipun dipakai di `PhotoEditor.jsx:189`, `PhotoStripComposer.jsx:355`, dan `FinalStripPreview.jsx:115,130`.
   - `backend/src/routes/photos.js:232-235` menghapus file saat catch error, tetapi tidak menghapus baris DB `sessions`/`photos`/`strips` yang mungkin sudah sempat ter-insert sebelumnya.

## 7. Dump Lengkap Seluruh File Repository (51 File Teks Utuh + 3 Asset Biner)

> Catatan format: Seluruh blok kode dibungkus menggunakan pagar 4 backtick (`` ```` ``) agar tidak terjadi tabrakan dengan isi file, dan setiap file ditampilkan secara penuh dari baris 1 sampai baris terakhir tanpa pemotongan.

### 7.1 Root Configuration & Environment Files

#### FILE: `.env`
- **Ukuran**: 2,424 bytes | **Baris**: 30 | **Git**: `ignored-untracked` | **SHA-256**: `0c58a8d9ef7a3da3083b79cab814beb7b2632d12e12b5b34d713065dd5ab3430` | **Status**: **REDACTED (6 item disensor — lihat Bagian 4.3)**

````dotenv
# SnapBox Environment Variables
# ─────────────────────────────────────────────────────────────────────────────
# This file is READ by docker-compose automatically.
# The JWT keys below are the official Supabase local development values.
# They are pre-computed JWTs matching the JWT_SECRET on line below.
# ─────────────────────────────────────────────────────────────────────────────

# ─── PostgreSQL ───────────────────────────────────────────────────────────────
POSTGRES_PASSWORD=[REDACTED_SECRET]

# ─── Supabase JWT (must be ≥ 32 characters) ──────────────────────────────────
JWT_SECRET=[REDACTED_SECRET]
JWT_EXPIRY=3600

# ─── Supabase API Keys (pre-computed JWTs matching JWT_SECRET above) ─────────
ANON_KEY=[REDACTED_JWT_TOKEN]
SERVICE_ROLE_KEY=[REDACTED_JWT_TOKEN]

# ─── Supabase Studio Dashboard Auth ──────────────────────────────────────────
DASHBOARD_USERNAME=[REDACTED_CREDENTIAL]
DASHBOARD_PASSWORD=[REDACTED_SECRET]

# ─── Supabase URLs ────────────────────────────────────────────────────────────
API_EXTERNAL_URL=http://localhost:8000
SITE_URL=http://localhost:5173

# ─── Kong Ports ───────────────────────────────────────────────────────────────
KONG_HTTP_PORT=8000
KONG_HTTPS_PORT=8443

````

#### FILE: `.env.example`
- **Ukuran**: 2,568 bytes | **Baris**: 34 | **Git**: `tracked` | **SHA-256**: `8321c1b009614d59cdf31eb91e8fc6db086df5dde75d72402a1c0d423ababb64` | **Status**: **REDACTED (6 item disensor — lihat Bagian 4.3)**

````dotenv
# SnapBox Environment Variables
# ─────────────────────────────────────────────────────────────────────────────
# COPY THIS FILE TO .env
# DO NOT commit .env to Git!
#
# JWT KEY GENERATION:
#   The ANON_KEY and SERVICE_ROLE_KEY below are pre-computed JWTs that match
#   the JWT_SECRET. They are the official Supabase local development values.
#   For production, regenerate at: https://supabase.com/docs/guides/self-hosting/docker#generate-api-keys
# ─────────────────────────────────────────────────────────────────────────────

# ─── PostgreSQL ───────────────────────────────────────────────────────────────
POSTGRES_PASSWORD=[REDACTED_SECRET]

# ─── Supabase JWT (must be ≥ 32 characters) ──────────────────────────────────
JWT_SECRET=[REDACTED_SECRET]
JWT_EXPIRY=3600

# ─── Supabase API Keys (pre-computed JWTs matching JWT_SECRET above) ─────────
ANON_KEY=[REDACTED_JWT_TOKEN]
SERVICE_ROLE_KEY=[REDACTED_JWT_TOKEN]

# ─── Supabase Studio Dashboard Auth ──────────────────────────────────────────
DASHBOARD_USERNAME=[REDACTED_CREDENTIAL]
DASHBOARD_PASSWORD=[REDACTED_SECRET]

# ─── Supabase URLs ────────────────────────────────────────────────────────────
API_EXTERNAL_URL=http://localhost:8000
SITE_URL=http://localhost:5173

# ─── Kong Ports ───────────────────────────────────────────────────────────────
KONG_HTTP_PORT=8000
KONG_HTTPS_PORT=8443

````

#### FILE: `.gitignore`
- **Ukuran**: 977 bytes | **Baris**: 52 | **Git**: `tracked` | **SHA-256**: `d2592054555f08110b628b61350b0d424b8eb4d9b7befc24a2a7a848870900dd` | **Status**: Verbatim utuh (tanpa secret)

````gitignore
# Git ignore rules for SnapBox
# ─────────────────────────────────────────────────────────────────────────────

# SECRETS - Never commit these!
.env

# Node.js
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*

# Vite build output
frontend/dist/
frontend/.vite/

# Uploaded files (too large / user-generated)
uploads/photos/
uploads/strips/

# OS files
.DS_Store
.DS_Store?
._*
.Spotlight-V100
.Trashes
ehthumbs.db
Thumbs.db

# Editor directories
.vscode/settings.json
.idea/
*.swp
*.swo
*~

# Docker override (local machine-specific)
docker-compose.override.yml

# Logs
*.log
logs/

# n8n local runtime data (auto-generated by n8n container)
n8n/data/

# Supabase data (managed by Docker volumes, not git)
supabase/volumes/db/data/


scratch/
````

#### FILE: `docker-compose.yml`
- **Ukuran**: 8,066 bytes | **Baris**: 233 | **Git**: `tracked` | **SHA-256**: `96656d3e472e767cb95ca82c647d2e7f4df2f40d95aba6fd70877a9710f9bad7` | **Status**: Verbatim utuh (tanpa secret)

````yaml
networks:
  snapbox-network:
    driver: bridge

volumes:
  postgres_data:
  n8n_data:
  uploads_data:

services:
  # ─── 1. DATABASE (Supabase PostgreSQL 15) ───────────────────────────
  db:
    container_name: snapbox-db
    image: supabase/postgres:15.6.1.143
    restart: unless-stopped
    healthcheck:
      test: [ "CMD-SHELL", "pg_isready -U postgres -h localhost" ]
      interval: 5s
      timeout: 5s
      retries: 10
    environment:
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: postgres
      JWT_SECRET: ${JWT_SECRET}
      JWT_EXP: ${JWT_EXPIRY}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./supabase/volumes/db/roles.sql:/docker-entrypoint-initdb.d/init-scripts/99-roles.sql:ro
      - ./supabase/volumes/db/jwt.sql:/docker-entrypoint-initdb.d/init-scripts/99-jwt.sql:ro
      - ./supabase/volumes/db/init/01_schema.sql:/docker-entrypoint-initdb.d/migrations/99-01_schema.sql:ro
      - ./supabase/volumes/db/init/02_rls.sql:/docker-entrypoint-initdb.d/migrations/99-02_rls.sql:ro
      - ./supabase/volumes/db/init/03_rbac.sql:/docker-entrypoint-initdb.d/migrations/99-03_rbac.sql:ro
      - ./supabase/volumes/db/init/04_seed.sql:/docker-entrypoint-initdb.d/migrations/99-04_seed.sql:ro
      - ./supabase/volumes/db/init/05_profiles.sql:/docker-entrypoint-initdb.d/migrations/99-05_profiles.sql:ro
      - ./supabase/volumes/db/init/06_photo_storage.sql:/docker-entrypoint-initdb.d/migrations/99-06_photo_storage.sql:ro
    ports:
      - "5432:5432"
    networks:
      - snapbox-network

  # ─── 2. AUTHENTICATION (GoTrue) ────────────────────────────────────
  auth:
    container_name: snapbox-auth
    image: supabase/gotrue:v2.158.1
    restart: unless-stopped
    depends_on:
      db:
        condition: service_healthy
    healthcheck:
      test: [ "CMD-SHELL", "wget -qO- http://localhost:9999/health || exit 1" ]
      interval: 5s
      timeout: 5s
      retries: 5
    environment:
      GOTRUE_API_HOST: 0.0.0.0
      GOTRUE_API_PORT: 9999
      API_EXTERNAL_URL: ${API_EXTERNAL_URL}
      GOTRUE_DB_DRIVER: postgres
      GOTRUE_DB_DATABASE_URL: postgres://supabase_auth_admin:${POSTGRES_PASSWORD}@db:5432/postgres
      GOTRUE_SITE_URL: ${SITE_URL}
      GOTRUE_URI_ALLOW_LIST: "*"
      GOTRUE_DISABLE_SIGNUP: "false"
      GOTRUE_MAILER_AUTOCONFIRM: "true"
      GOTRUE_JWT_SECRET: ${JWT_SECRET}
      GOTRUE_JWT_EXP: ${JWT_EXPIRY}
      GOTRUE_JWT_DEFAULT_GROUP_NAME: authenticated
      GOTRUE_HOOK_CUSTOM_ACCESS_TOKEN_ENABLED: "true"
      GOTRUE_HOOK_CUSTOM_ACCESS_TOKEN_URI: pg-functions://postgres/public/custom_access_token_hook
    networks:
      - snapbox-network

  # ─── 3. POSTGREST (REST API) ───────────────────────────────────────
  rest:
    container_name: snapbox-rest
    image: postgrest/postgrest:v12.2.3
    restart: unless-stopped
    depends_on:
      db:
        condition: service_healthy
    environment:
      PGRST_DB_URI: postgres://authenticator:${POSTGRES_PASSWORD}@db:5432/postgres
      PGRST_DB_SCHEMAS: public,storage
      PGRST_DB_ANON_ROLE: anon
      PGRST_JWT_SECRET: ${JWT_SECRET}
      PGRST_DB_USE_BUILTIN_AUTH: "false"
    networks:
      - snapbox-network

  # ─── 4. POSTGRES-META ──────────────────────────────────────────────
  meta:
    container_name: snapbox-meta
    image: supabase/postgres-meta:v0.84.2
    restart: unless-stopped
    depends_on:
      db:
        condition: service_healthy
    environment:
      PG_META_PORT: 8080
      PG_META_DB_HOST: db
      PG_META_DB_PORT: 5432
      PG_META_DB_NAME: postgres
      PG_META_DB_USER: postgres
      PG_META_DB_PASSWORD: ${POSTGRES_PASSWORD}
    networks:
      - snapbox-network

  # ─── 5. KONG (API Gateway) ─────────────────────────────────────────
  kong:
    container_name: snapbox-kong
    image: kong:2.8.1
    restart: unless-stopped
    depends_on:
      auth:
        condition: service_started
      rest:
        condition: service_started
    environment:
      KONG_DATABASE: "off"
      KONG_DECLARATIVE_CONFIG: /home/kong/kong.yml
      KONG_DNS_ORDER: LAST,A,CNAME
      KONG_PLUGINS: request-transformer,cors,key-auth,acl
      KONG_NGINX_PROXY_PROXY_BUFFER_SIZE: 160k
      KONG_NGINX_PROXY_PROXY_BUFFERS: 64 160k
      ANON_KEY: ${ANON_KEY}
      SERVICE_ROLE_KEY: ${SERVICE_ROLE_KEY}
    entrypoint:
      - "sh"
      - "-c"
      - >
        sed -e 's/\r$$//' -e "s|\$${ANON_KEY}|$${ANON_KEY}|g" -e "s|\$${SERVICE_ROLE_KEY}|$${SERVICE_ROLE_KEY}|g" /home/kong/temp.yml > /home/kong/kong.yml && /docker-entrypoint.sh kong docker-start
    volumes:
      - ./supabase/volumes/api/kong.yml:/home/kong/temp.yml:ro
    ports:
      - "${KONG_HTTP_PORT}:8000"
      - "${KONG_HTTPS_PORT}:8443"
    networks:
      - snapbox-network

  # ─── 6. SUPABASE STUDIO (Dashboard UI) ────────────────────────────
  studio:
    container_name: snapbox-studio
    image: supabase/studio:20240729-ce42139
    restart: unless-stopped
    depends_on:
      meta:
        condition: service_started
      db:
        condition: service_healthy
    environment:
      HOSTNAME: "0.0.0.0"
      STUDIO_PG_META_URL: http://meta:8080
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      SUPABASE_URL: http://kong:8000
      SUPABASE_PUBLIC_URL: ${API_EXTERNAL_URL}
      SUPABASE_ANON_KEY: ${ANON_KEY}
      SUPABASE_SERVICE_KEY: ${SERVICE_ROLE_KEY}
      AUTH_JWT_SECRET: ${JWT_SECRET}
      DEFAULT_ORGANIZATION_NAME: SnapBox
      DEFAULT_PROJECT_NAME: SnapBox Local
    ports:
      - "3000:3000"
    networks:
      - snapbox-network

  # ─── 7. BACKEND API (Express + Sharp) ──────────────────────────────
  backend:
    container_name: snapbox-backend
    build:
      context: ./backend
      dockerfile: Dockerfile
    restart: unless-stopped
    depends_on:
      db:
        condition: service_healthy
      kong:
        condition: service_started
    environment:
      PORT: 3001
      NODE_ENV: development
      SUPABASE_URL: http://kong:8000
      SUPABASE_SERVICE_ROLE_KEY: ${SERVICE_ROLE_KEY}
      JWT_SECRET: ${JWT_SECRET}
      N8N_WEBHOOK_URL: http://n8n:5678/webhook/snapbox-photo-saved
    volumes:
      - ./backend/src:/app/src
      - uploads_data:/app/uploads
    ports:
      - "3001:3001"
    networks:
      - snapbox-network

  # ─── 8. FRONTEND (React + Vite) ───────────────────────────────────
  frontend:
    container_name: snapbox-frontend
    build:
      context: ./frontend
      dockerfile: Dockerfile
    restart: unless-stopped
    depends_on:
      backend:
        condition: service_started
    environment:
      VITE_API_URL: http://localhost:3001
      VITE_SUPABASE_URL: http://localhost:8000
      VITE_SUPABASE_ANON_KEY: ${ANON_KEY}
    volumes:
      - ./frontend/src:/app/src
      - ./frontend/index.html:/app/index.html
      - ./frontend/public:/app/public
    ports:
      - "5173:5173"
    networks:
      - snapbox-network

  # ─── 9. N8N AUTOMATION ────────────────────────────────────────────
  n8n:
    container_name: snapbox-n8n
    image: n8nio/n8n:1.60.0
    restart: unless-stopped
    depends_on:
      backend:
        condition: service_started
    environment:
      N8N_HOST: localhost
      N8N_PORT: 5678
      N8N_PROTOCOL: http
      WEBHOOK_URL: http://localhost:5678/
    volumes:
      - n8n_data:/home/node/.n8n
    ports:
      - "5678:5678"
    networks:
      - snapbox-network
````

### 7.2 Supabase API Gateway & PostgreSQL Initialization SQL

#### FILE: `supabase/volumes/api/kong.yml`
- **Ukuran**: 3,732 bytes | **Baris**: 129 | **Git**: `tracked` | **SHA-256**: `d9f264e18318bc5210e4965d3acaf714d862b11af98eab84b8d1779416abc7c8` | **Status**: Verbatim utuh (tanpa secret)

````yaml
## _format_version and transform
##
## _format_version: "2.1" is required for Kong 2.8.1 declarative config
## transform: true  allows Kong schema transformation (e.g. credential hashing)
##
## NOTE: If you change ANON_KEY or SERVICE_ROLE_KEY in .env,
##       restart the kong container: docker compose restart kong

_format_version: "2.1"

###############################################################################
# SERVICES
# Each service maps a URL path prefix to an internal Docker service.
# Kong routes incoming requests at :8000 → internal containers.
###############################################################################
services:
  # ─── Supabase Auth (GoTrue) ─────────────────────────────────────────────────
  # External:  http://localhost:8000/auth/v1/...
  # Internal:  http://auth:9999/...
  - name: auth-v1
    url: http://auth:9999/
    routes:
      - name: auth-v1-all
        strip_path: true
        paths:
          - /auth/v1/
    plugins:
      - name: cors
        config:
          origins:
            - "*"
          methods:
            - GET
            - POST
            - PUT
            - PATCH
            - DELETE
            - OPTIONS
          headers:
            - Accept
            - Accept-Version
            - Content-Length
            - Content-MD5
            - Content-Type
            - Date
            - apikey
            - Authorization
          exposed_headers:
            - X-Custom-Header
          credentials: true
          max_age: 3600

  # ─── PostgREST (Auto REST API over PostgreSQL) ───────────────────────────────
  # External:  http://localhost:8000/rest/v1/...
  # Internal:  http://rest:3000/...
  - name: rest-v1
    url: http://rest:3000/
    routes:
      - name: rest-v1-all
        strip_path: true
        paths:
          - /rest/v1/
    plugins:
      - name: cors
        config:
          origins:
            - "*"
          methods:
            - GET
            - POST
            - PUT
            - PATCH
            - DELETE
            - OPTIONS
            - HEAD
          headers:
            - Accept
            - Accept-Version
            - Content-Length
            - Content-MD5
            - Content-Type
            - Date
            - apikey
            - Authorization
            - Prefer
            - Range
          exposed_headers:
            - Content-Range
            - X-Total-Count
          credentials: true
          max_age: 3600
      - name: key-auth
        config:
          hide_credentials: false
          key_names:
            - apikey

  # ─── postgres-meta (used internally by Supabase Studio) ─────────────────────
  # External:  http://localhost:8000/pg/...
  # Internal:  http://meta:8080/...
  - name: meta
    url: http://meta:8080/
    routes:
      - name: meta-all
        strip_path: true
        paths:
          - /pg/
    plugins:
      - name: key-auth
        config:
          hide_credentials: false
          key_names:
            - apikey

###############################################################################
# CONSUMERS
# Two API key consumers:
#   anon         - Limited public access (read-only public data)
#   service_role - Full access (used by our backend only — keep SECRET!)
###############################################################################
consumers:
  - username: anon
    keyauth_credentials:
      - key: ${ANON_KEY}

  - username: service_role
    keyauth_credentials:
      - key: ${SERVICE_ROLE_KEY}

````

#### FILE: `supabase/volumes/db/jwt.sql`
- **Ukuran**: 529 bytes | **Baris**: 12 | **Git**: `tracked` | **SHA-256**: `e1093238bf369b5858eb646fd48225a1f9b8f8116a9cfa64e644f88cd95a9544` | **Status**: Verbatim utuh (tanpa secret)

````sql
-- =============================================================================
-- SnapBox: jwt.sql
-- Configures database-level JWT secret and expiry parameters
-- Used by PostgREST and internal Supabase functions for token verification
-- =============================================================================

\set jwt_secret `echo "$JWT_SECRET"`
\set jwt_exp `echo "$JWT_EXP"`

ALTER DATABASE postgres SET "app.settings.jwt_secret" TO :'jwt_secret';
ALTER DATABASE postgres SET "app.settings.jwt_exp" TO :'jwt_exp';

````

#### FILE: `supabase/volumes/db/roles.sql`
- **Ukuran**: 577 bytes | **Baris**: 13 | **Git**: `tracked` | **SHA-256**: `2505ab766b896f6232bda12a8ec9a3ca1a6070bcd180b8e8ac1532dadd802d35` | **Status**: Verbatim utuh (tanpa secret)

````sql
-- =============================================================================
-- SnapBox: roles.sql
-- Sets passwords for Supabase internal database roles based on POSTGRES_PASSWORD
-- Executed on initial container bootstrap by migrate.sh
-- =============================================================================

\set pgpass `echo "$POSTGRES_PASSWORD"`

ALTER USER authenticator WITH PASSWORD :'pgpass';
ALTER USER pgbouncer WITH PASSWORD :'pgpass';
ALTER USER supabase_auth_admin WITH PASSWORD :'pgpass';
ALTER USER supabase_storage_admin WITH PASSWORD :'pgpass';

````

#### FILE: `supabase/volumes/db/init/01_schema.sql`
- **Ukuran**: 7,174 bytes | **Baris**: 163 | **Git**: `tracked` | **SHA-256**: `9e213ecf924ed81e3aadef3ce760ff6ce888e337fe1d9e919c9081291fa74401` | **Status**: Verbatim utuh (tanpa secret)

````sql
-- =============================================================================
-- SnapBox: 01_schema.sql
-- Application table definitions
-- 
-- Runs AFTER the supabase/postgres image has set up:
--   auth.users, auth.sessions, etc.  (baked into the image)
-- 
-- We only create tables in the PUBLIC schema.
-- =============================================================================

-- ─── Enable required extension ───────────────────────────────────────────────
-- gen_random_uuid() is built-in since PostgreSQL 13+, but pgcrypto is loaded
-- by the supabase/postgres image anyway.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- =============================================================================
-- HELPER FUNCTION
-- Reads the user's role from the JWT claim embedded by GoTrue.
-- Used by RLS policies to determine admin vs. regular user access.
-- =============================================================================
CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS TEXT
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    current_setting('request.jwt.claims', TRUE)::JSONB->>'user_role',
    'user'
  );
$$;

COMMENT ON FUNCTION public.get_user_role() IS
  'Reads the custom user_role claim from the Supabase JWT token. '
  'Returns "admin" or "user". Used by RLS policies.';

-- =============================================================================
-- TABLE: sessions
-- A single photobooth session.
-- max_photos is configurable (default = 4, range = 1-8).
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.sessions (
    id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    created_by      UUID        REFERENCES auth.users(id) ON DELETE SET NULL,
    session_code    VARCHAR(8)  UNIQUE NOT NULL,
    max_photos      INT         NOT NULL DEFAULT 4
                                CHECK (max_photos BETWEEN 1 AND 8),
    photo_count     INT         NOT NULL DEFAULT 0,
    status          VARCHAR(20) NOT NULL DEFAULT 'active'
                                CHECK (status IN ('active', 'completed', 'expired')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at      TIMESTAMPTZ
);

COMMENT ON TABLE public.sessions IS
  'A single photobooth session. max_photos configures how many photos '
  'are taken per session (default 4, configurable 1–8).';
COMMENT ON COLUMN public.sessions.session_code IS
  'Short human-readable code shown in the URL, e.g. "AB3X7K".';
COMMENT ON COLUMN public.sessions.max_photos IS
  'Configurable per session. Default = 4. Range = 1–8.';

-- =============================================================================
-- TABLE: photos
-- Individual frames captured during a session.
-- filter_params stores DIP algorithm parameters as JSON.
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.photos (
    id               UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id       UUID         NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
    filename         VARCHAR(255) NOT NULL,
    filepath         VARCHAR(500) NOT NULL,
    filter_name      VARCHAR(100) NOT NULL DEFAULT 'none',
    filter_params    JSONB        NOT NULL DEFAULT '{}',
    sequence_number  INT          NOT NULL DEFAULT 1
                                  CHECK (sequence_number BETWEEN 1 AND 8),
    width            INT,
    height           INT,
    file_size_bytes  INT,
    captured_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.photos IS
  'Individual captured photo frames within a session.';
COMMENT ON COLUMN public.photos.filter_params IS
  'DIP algorithm parameters, e.g. '
  '{"threshold": 128, "brightness": 0, "contrast": 1.0, "edge_threshold": 50}';
COMMENT ON COLUMN public.photos.filepath IS
  'Relative path inside the uploads volume, e.g. "photos/abc123.jpg".';

-- =============================================================================
-- TABLE: strips
-- Composed photo strip output images.
-- Templates: classic-4 | wide-2 | grid-2x2 | single
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.strips (
    id              UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id      UUID         NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
    filename        VARCHAR(255) NOT NULL,
    filepath        VARCHAR(500) NOT NULL,
    template_name   VARCHAR(100) NOT NULL
                    CHECK (template_name IN ('classic-4', 'wide-2', 'grid-2x2', 'single')),
    photo_count     INT          NOT NULL,
    width           INT,
    height          INT,
    download_count  INT          NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.strips IS
  'Composed photo strip output images. '
  'Templates: classic-4 (vertical), wide-2 (landscape), grid-2x2, single.';

-- =============================================================================
-- TABLE: filters
-- Registry of all available image filters.
-- category = "style"  → CSS-based (browser applies via CSS filter property)
-- category = "dip"    → Algorithm-based (custom Canvas ImageData processing)
-- params_schema stores the JSON schema for configurable slider parameters.
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.filters (
    id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    name          VARCHAR(100) UNIQUE NOT NULL,
    display_name  VARCHAR(100) NOT NULL,
    category      VARCHAR(10)  NOT NULL DEFAULT 'style'
                  CHECK (category IN ('style', 'dip')),
    css_value     TEXT,
    params_schema JSONB        NOT NULL DEFAULT '{}',
    is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
    sort_order    INT          NOT NULL DEFAULT 0
);

COMMENT ON TABLE public.filters IS
  'Available image filters. '
  'category=dip uses Canvas ImageData algorithms (server: Sharp). '
  'category=style uses CSS filter strings. '
  'params_schema defines UI slider controls per filter.';

-- =============================================================================
-- INDEXES for performance
-- =============================================================================
CREATE INDEX IF NOT EXISTS idx_photos_session_id
    ON public.photos(session_id);

CREATE INDEX IF NOT EXISTS idx_photos_session_sequence
    ON public.photos(session_id, sequence_number);

CREATE INDEX IF NOT EXISTS idx_strips_session_id
    ON public.strips(session_id);

CREATE INDEX IF NOT EXISTS idx_strips_created_at
    ON public.strips(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_sessions_status
    ON public.sessions(status);

CREATE INDEX IF NOT EXISTS idx_sessions_code
    ON public.sessions(session_code);

CREATE INDEX IF NOT EXISTS idx_filters_active_order
    ON public.filters(is_active, sort_order);

````

#### FILE: `supabase/volumes/db/init/02_rls.sql`
- **Ukuran**: 5,474 bytes | **Baris**: 169 | **Git**: `tracked` | **SHA-256**: `84be55513861349288b52dcbca1a3c88b634a27655b4650644cdf207291e42ad` | **Status**: Verbatim utuh (tanpa secret)

````sql
-- =============================================================================
-- SnapBox: 02_rls.sql
-- Row Level Security (RLS) Policies
--
-- RLS controls WHICH ROWS each user can read/write/delete.
-- Without RLS, any authenticated user could access everyone's data.
--
-- Policy logic:
--   - filters:  Anyone can READ; only admins can WRITE
--   - sessions: Owner + admins can READ/UPDATE; only admins can DELETE
--   - photos:   Session owner + admins can READ/WRITE/DELETE
--   - strips:   PUBLIC can READ (gallery); session owner can INSERT; admins can DELETE
-- =============================================================================

-- =============================================================================
-- Enable RLS on all application tables
-- (Once enabled, NO rows are returned unless a matching policy allows it)
-- =============================================================================
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.photos   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.strips   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.filters  ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- FILTERS TABLE policies
-- =============================================================================

-- Anyone (even unauthenticated) can read active filters for the booth UI
CREATE POLICY "filters_select_active"
    ON public.filters
    FOR SELECT
    USING (is_active = TRUE);

-- Only admins can create, update, or delete filters
CREATE POLICY "filters_all_admin"
    ON public.filters
    FOR ALL
    TO authenticated
    USING (public.get_user_role() = 'admin')
    WITH CHECK (public.get_user_role() = 'admin');

-- =============================================================================
-- SESSIONS TABLE policies
-- =============================================================================

-- Authenticated users can create their own sessions
CREATE POLICY "sessions_insert_own"
    ON public.sessions
    FOR INSERT
    TO authenticated
    WITH CHECK (created_by = auth.uid());

-- Users see their own sessions; admins see everything
CREATE POLICY "sessions_select_owner_or_admin"
    ON public.sessions
    FOR SELECT
    TO authenticated
    USING (
        created_by = auth.uid()
        OR public.get_user_role() = 'admin'
    );

-- Users can update (e.g., complete) their own sessions; admins can update any
CREATE POLICY "sessions_update_owner_or_admin"
    ON public.sessions
    FOR UPDATE
    TO authenticated
    USING (
        created_by = auth.uid()
        OR public.get_user_role() = 'admin'
    );

-- Only admins can hard-delete sessions
CREATE POLICY "sessions_delete_admin_only"
    ON public.sessions
    FOR DELETE
    TO authenticated
    USING (public.get_user_role() = 'admin');

-- =============================================================================
-- PHOTOS TABLE policies
-- =============================================================================

-- Users can insert photos into sessions they own
CREATE POLICY "photos_insert_own_session"
    ON public.photos
    FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.sessions s
            WHERE s.id = session_id
              AND s.created_by = auth.uid()
        )
    );

-- Users can read photos in their own sessions; admins read all
CREATE POLICY "photos_select_owner_or_admin"
    ON public.photos
    FOR SELECT
    TO authenticated
    USING (
        public.get_user_role() = 'admin'
        OR EXISTS (
            SELECT 1 FROM public.sessions s
            WHERE s.id = session_id
              AND s.created_by = auth.uid()
        )
    );

-- Users can delete their own photos; admins can delete any
CREATE POLICY "photos_delete_owner_or_admin"
    ON public.photos
    FOR DELETE
    TO authenticated
    USING (
        public.get_user_role() = 'admin'
        OR EXISTS (
            SELECT 1 FROM public.sessions s
            WHERE s.id = session_id
              AND s.created_by = auth.uid()
        )
    );

-- =============================================================================
-- STRIPS TABLE policies
-- Gallery is PUBLIC — no login required to view the strip gallery
-- =============================================================================

-- Anyone can view strips (the public gallery)
CREATE POLICY "strips_select_public"
    ON public.strips
    FOR SELECT
    USING (TRUE);

-- Authenticated users can create strips for their own sessions
CREATE POLICY "strips_insert_own_session"
    ON public.strips
    FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.sessions s
            WHERE s.id = session_id
              AND s.created_by = auth.uid()
        )
    );

-- Users can update their own strips (e.g., increment download_count); admins update any
CREATE POLICY "strips_update_owner_or_admin"
    ON public.strips
    FOR UPDATE
    TO authenticated
    USING (
        public.get_user_role() = 'admin'
        OR EXISTS (
            SELECT 1 FROM public.sessions s
            WHERE s.id = session_id
              AND s.created_by = auth.uid()
        )
    );

-- Only admins can delete strips from the gallery
CREATE POLICY "strips_delete_admin_only"
    ON public.strips
    FOR DELETE
    TO authenticated
    USING (public.get_user_role() = 'admin');

````

#### FILE: `supabase/volumes/db/init/03_rbac.sql`
- **Ukuran**: 5,015 bytes | **Baris**: 122 | **Git**: `tracked` | **SHA-256**: `3ff9a8f2be945bc0534c709906ca82bcfc452859f0a402fa6953c169e42fe444` | **Status**: Verbatim utuh (tanpa secret)

````sql
-- =============================================================================
-- SnapBox: 03_rbac.sql
-- Role-Based Access Control (RBAC)
--
-- Architecture:
--   1. app_role ENUM defines the two roles: 'admin' and 'user'
--   2. user_roles TABLE maps auth.users → app_role
--   3. custom_access_token_hook FUNCTION is called by GoTrue on every login
--      and embeds the user's role into the JWT as a custom claim "user_role"
--   4. The Express backend reads "user_role" from the JWT without hitting the DB
-- =============================================================================

-- =============================================================================
-- Step 1: Define the application role enum
-- =============================================================================
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

-- =============================================================================
-- Step 2: Create the user_roles table
-- Maps each auth.users entry to an application role.
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.user_roles (
    id       BIGINT      GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
    user_id  UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role     public.app_role NOT NULL DEFAULT 'user',
    UNIQUE (user_id, role)
);

COMMENT ON TABLE public.user_roles IS
  'Maps Supabase auth users to SnapBox application roles (admin/user). '
  'Insert a row with role=admin to grant admin access.';

-- Enable RLS on user_roles too
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Users can read their own role assignment
CREATE POLICY "user_roles_select_own_or_admin"
    ON public.user_roles
    FOR SELECT
    TO authenticated
    USING (
        user_id = auth.uid()
        OR public.get_user_role() = 'admin'
    );

-- Only admins can assign or revoke roles
CREATE POLICY "user_roles_all_admin"
    ON public.user_roles
    FOR ALL
    TO authenticated
    USING (public.get_user_role() = 'admin')
    WITH CHECK (public.get_user_role() = 'admin');

-- =============================================================================
-- Step 3: Grant permissions to the Supabase auth admin role
-- supabase_auth_admin is the internal Supabase role that GoTrue uses
-- when it needs to call our hook function.
-- =============================================================================
GRANT USAGE  ON SCHEMA public              TO supabase_auth_admin;
GRANT ALL    ON TABLE  public.user_roles   TO supabase_auth_admin;
GRANT SELECT ON TABLE  public.user_roles   TO authenticated;

-- =============================================================================
-- Step 4: Create the Custom Access Token Hook
--
-- This PostgreSQL function is called by GoTrue (Supabase Auth) every time
-- a user logs in. It receives the JWT claims as a JSONB object, looks up
-- the user's role in user_roles, and injects it as "user_role" claim.
--
-- The Express backend then reads req.user.user_role from the decoded JWT
-- without making a database call per request.
--
-- How it's enabled: Set in GoTrue env var:
--   GOTRUE_HOOK_CUSTOM_ACCESS_TOKEN_ENABLED=true
--   GOTRUE_HOOK_CUSTOM_ACCESS_TOKEN_URI=pg-func://public.custom_access_token_hook
-- =============================================================================
CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event JSONB)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    _user_role  public.app_role;
    _claims     JSONB;
BEGIN
    -- Look up this user's role in our user_roles table
    SELECT role INTO _user_role
    FROM public.user_roles
    WHERE user_id = (event->>'user_id')::UUID
    LIMIT 1;

    -- Get the existing claims from the JWT event payload
    _claims := event->'claims';

    -- Inject the role into the JWT claims
    IF _user_role IS NOT NULL THEN
        -- User has an explicit role assignment
        _claims := jsonb_set(_claims, '{user_role}', to_jsonb(_user_role::TEXT));
    ELSE
        -- Default: anyone without a role entry is a regular 'user'
        _claims := jsonb_set(_claims, '{user_role}', '"user"');
    END IF;

    -- Return the modified event with updated claims
    event := jsonb_set(event, '{claims}', _claims);
    RETURN event;
END;
$$;

COMMENT ON FUNCTION public.custom_access_token_hook(JSONB) IS
  'Called by Supabase GoTrue on every login. '
  'Injects the user''s role into the JWT as "user_role" claim. '
  'Configured via GOTRUE_HOOK_CUSTOM_ACCESS_TOKEN_URI env var.';

-- Grant GoTrue the ability to call this function
GRANT EXECUTE ON FUNCTION public.custom_access_token_hook(JSONB) TO supabase_auth_admin;
GRANT EXECUTE ON FUNCTION public.custom_access_token_hook(JSONB) TO postgres;

-- Revoke from general roles (security: only GoTrue should call this)
REVOKE EXECUTE ON FUNCTION public.custom_access_token_hook(JSONB) FROM authenticated, anon, PUBLIC;

````

#### FILE: `supabase/volumes/db/init/04_seed.sql`
- **Ukuran**: 3,439 bytes | **Baris**: 162 | **Git**: `tracked` | **SHA-256**: `ddddff8fa7cf2c380151ccea4e958d27e76d2abaa73e0b2cebee3c8809b97249` | **Status**: Verbatim utuh (tanpa secret)

````sql
-- =============================================================================
-- SnapBox: 04_seed.sql
-- Initial seed data
--
-- Populates the filters table with:
--   - Style filters (CSS-based, applied instantly in browser)
--   - DIP filters  (Algorithm-based, applied via Canvas ImageData)
--
-- ON CONFLICT DO NOTHING makes this safe to re-run on restart.
-- =============================================================================

INSERT INTO public.filters
    (name, display_name, category, css_value, params_schema, sort_order)
VALUES

-- =============================================================================
-- STYLE FILTERS (CSS filter property — applied in browser with zero math)
-- =============================================================================
(
    'none',
    'Original',
    'style',
    'none',
    '{}',
    0
),
(
    'sepia',
    'Sepia',
    'style',
    'sepia(100%)',
    '{}',
    10
),
(
    'vintage',
    'Vintage',
    'style',
    'sepia(60%) contrast(90%) brightness(90%)',
    '{}',
    20
),
(
    'vivid',
    'Vivid',
    'style',
    'saturate(200%) contrast(110%)',
    '{}',
    30
),
(
    'cool',
    'Cool',
    'style',
    'hue-rotate(180deg) saturate(120%)',
    '{}',
    40
),
(
    'warm',
    'Warm',
    'style',
    'sepia(30%) saturate(140%) brightness(105%)',
    '{}',
    50
),
(
    'invert',
    'Invert',
    'style',
    'invert(100%)',
    '{}',
    60
),

-- =============================================================================
-- DIP FILTERS (Canvas ImageData algorithms — real DIP processing)
-- css_value is NULL because these are applied programmatically in JS.
-- params_schema defines the slider controls shown in the UI.
--
-- DIP algorithms implemented in frontend/src/utils/dipAlgorithms.js:
--   grayscale_dip   : Luminance-weighted RGB→Gray (ITU-R BT.601)
--   threshold        : Binary segmentation (gray > T → white, else black)
--   histogram_eq     : Histogram equalization (CDF-based contrast stretch)
--   sobel            : Sobel edge detection (Gx, Gy kernels → magnitude)
--   brightness_contrast: Linear intensity transform (α·pixel + β)
-- =============================================================================
(
    'grayscale_dip',
    'B&W',
    'dip',
    NULL,
    '{}',
    100
),
(
    'threshold',
    'Threshold',
    'dip',
    NULL,
    '{
        "threshold": {
            "label": "Threshold",
            "type": "integer",
            "min": 0,
            "max": 255,
            "default": 128
        }
    }',
    110
),
(
    'histogram_eq',
    'Auto Enhance',
    'dip',
    NULL,
    '{}',
    120
),
(
    'sobel',
    'Edge Detect',
    'dip',
    NULL,
    '{
        "edge_threshold": {
            "label": "Edge Sensitivity",
            "type": "integer",
            "min": 0,
            "max": 255,
            "default": 50
        }
    }',
    130
),
(
    'brightness_contrast',
    'Brightness / Contrast',
    'dip',
    NULL,
    '{
        "brightness": {
            "label": "Brightness",
            "type": "integer",
            "min": -128,
            "max": 128,
            "default": 0
        },
        "contrast": {
            "label": "Contrast",
            "type": "number",
            "min": 0.5,
            "max": 3.0,
            "step": 0.1,
            "default": 1.0
        }
    }',
    140
)

ON CONFLICT (name) DO NOTHING;

````

#### FILE: `supabase/volumes/db/init/05_profiles.sql`
- **Ukuran**: 6,627 bytes | **Baris**: 196 | **Git**: `tracked` | **SHA-256**: `739dc5d7861ccdcbb609e34b526ea1cef44d71b16d15a75e750472267a5508b9` | **Status**: Verbatim utuh (tanpa secret)

````sql
-- =============================================================================
-- SnapBox: 05_profiles.sql
-- User Profiles and Auto-Registration Trigger
-- Connects auth.users -> public.profiles with Row Level Security (RLS)
-- =============================================================================

-- ─── 1. Create profiles table ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
    id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email       VARCHAR(255) NOT NULL,
    full_name   VARCHAR(100),
    role        public.app_role NOT NULL DEFAULT 'user',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.profiles IS
  'User profile data linked to auth.users. Role defaults to "user" and cannot be self-modified.';

-- ─── 2. Enable RLS on profiles ───────────────────────────────────────────────
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Users can view their own profile; admins can view all profiles
CREATE POLICY "profiles_select_own_or_admin"
    ON public.profiles
    FOR SELECT
    TO authenticated
    USING (
        id = auth.uid()
        OR public.get_user_role() = 'admin'
    );

-- Users can update their own profile (name, etc.) BUT cannot change their own role!
-- Admins can update any profile including the role.
CREATE POLICY "profiles_update_own_or_admin"
    ON public.profiles
    FOR UPDATE
    TO authenticated
    USING (
        id = auth.uid()
        OR public.get_user_role() = 'admin'
    )
    WITH CHECK (
        (
            id = auth.uid()
            -- Regular user cannot change role: new role must equal existing role
            AND (role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid()))
        )
        OR public.get_user_role() = 'admin'
    );

-- Only admins can delete profiles
CREATE POLICY "profiles_delete_admin_only"
    ON public.profiles
    FOR DELETE
    TO authenticated
    USING (public.get_user_role() = 'admin');

-- Authenticated users or triggers can insert their profile
CREATE POLICY "profiles_insert_own_or_admin"
    ON public.profiles
    FOR INSERT
    TO authenticated
    WITH CHECK (
        id = auth.uid()
        OR public.get_user_role() = 'admin'
    );

-- ─── 3. Grant table permissions ──────────────────────────────────────────────
GRANT ALL ON TABLE public.profiles TO postgres;
GRANT ALL ON TABLE public.profiles TO supabase_auth_admin;
GRANT SELECT, UPDATE, INSERT ON TABLE public.profiles TO authenticated;

-- ─── 4. Auto-Profile Creation Trigger on User Sign Up ────────────────────────
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    _name TEXT;
BEGIN
    _name := COALESCE(
        NEW.raw_user_meta_data->>'full_name',
        split_part(NEW.email, '@', 1)
    );

    -- 1. Create Profile with default 'user' role
    INSERT INTO public.profiles (id, email, full_name, role, created_at, updated_at)
    VALUES (NEW.id, NEW.email, _name, 'user', NOW(), NOW())
    ON CONFLICT (id) DO NOTHING;

    -- 2. Create User Role mapping
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'user')
    ON CONFLICT (user_id, role) DO NOTHING;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- ─── 5. Sync Role Changes from profiles to user_roles ────────────────────────
CREATE OR REPLACE FUNCTION public.sync_profile_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF NEW.role IS DISTINCT FROM OLD.role THEN
        DELETE FROM public.user_roles WHERE user_id = NEW.id;
        INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, NEW.role);
    END IF;
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_profile_role_updated ON public.profiles;
CREATE TRIGGER on_profile_role_updated
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.sync_profile_role();

-- ─── 6. Update Custom Access Token Hook to read from profiles ────────────────
CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event JSONB)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    _user_role  public.app_role;
    _claims     JSONB;
BEGIN
    -- Check profiles table for the user's role
    SELECT role INTO _user_role
    FROM public.profiles
    WHERE id = (event->>'user_id')::UUID
    LIMIT 1;

    -- Fallback to user_roles table if profile doesn't exist
    IF _user_role IS NULL THEN
        SELECT role INTO _user_role
        FROM public.user_roles
        WHERE user_id = (event->>'user_id')::UUID
        LIMIT 1;
    END IF;

    _claims := event->'claims';

    IF _user_role IS NOT NULL THEN
        _claims := jsonb_set(_claims, '{user_role}', to_jsonb(_user_role::TEXT));
    ELSE
        _claims := jsonb_set(_claims, '{user_role}', '"user"');
    END IF;

    event := jsonb_set(event, '{claims}', _claims);
    RETURN event;
END;
$$;

-- ─── 7. Helper Function: Set / Promote Admin ─────────────────────────────────
CREATE OR REPLACE FUNCTION public.set_user_role(target_email TEXT, new_role public.app_role)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    _uid UUID;
BEGIN
    SELECT id INTO _uid FROM auth.users WHERE email = target_email;
    IF _uid IS NULL THEN
        RAISE EXCEPTION 'User with email % not found', target_email;
    END IF;

    UPDATE public.profiles
    SET role = new_role, updated_at = NOW()
    WHERE id = _uid;

    DELETE FROM public.user_roles WHERE user_id = _uid;
    INSERT INTO public.user_roles (user_id, role) VALUES (_uid, new_role);
END;
$$;

COMMENT ON FUNCTION public.set_user_role(TEXT, public.app_role) IS
  'Helper function for database administrators to safely promote or change user roles.';

````

#### FILE: `supabase/volumes/db/init/06_photo_storage.sql`
- **Ukuran**: 4,675 bytes | **Baris**: 89 | **Git**: `tracked` | **SHA-256**: `0ed978f447c6baf7dda93f4a574fbf72259c66de6827292644a7d10815997565` | **Status**: Verbatim utuh (tanpa secret)

````sql
-- =============================================================================
-- SnapBox: 06_photo_storage.sql
-- Enhancements for Phase 4: Local Photo Storage & Database Integration
-- Adds user_id, session_name, template_name, background_color, photo_type
-- and updates RLS deletion policies for user gallery management.
-- =============================================================================

-- ─── 1. Enhance public.sessions ──────────────────────────────────────────────
ALTER TABLE public.sessions
    ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    ADD COLUMN IF NOT EXISTS session_name VARCHAR(150) DEFAULT 'Sesi Photobooth',
    ADD COLUMN IF NOT EXISTS template_name VARCHAR(100) DEFAULT 'classic_vertical',
    ADD COLUMN IF NOT EXISTS background_color VARCHAR(30) DEFAULT '#FFFFFF';

-- Sync user_id with created_by for existing rows
UPDATE public.sessions SET user_id = created_by WHERE user_id IS NULL AND created_by IS NOT NULL;
UPDATE public.sessions SET created_by = user_id WHERE created_by IS NULL AND user_id IS NOT NULL;

-- ─── 2. Enhance public.photos ────────────────────────────────────────────────
ALTER TABLE public.photos
    ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    ADD COLUMN IF NOT EXISTS photo_type VARCHAR(20) DEFAULT 'original',
    ADD COLUMN IF NOT EXISTS file_path VARCHAR(500),
    ADD COLUMN IF NOT EXISTS file_name VARCHAR(255),
    ADD COLUMN IF NOT EXISTS mime_type VARCHAR(50) DEFAULT 'image/jpeg',
    ADD COLUMN IF NOT EXISTS file_size INT,
    ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

-- Check constraint for photo_type
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'photos_photo_type_check'
    ) THEN
        ALTER TABLE public.photos
            ADD CONSTRAINT photos_photo_type_check
            CHECK (photo_type IN ('original', 'edited', 'strip'));
    END IF;
END $$;

-- Sync filepath/filename for existing rows if any
UPDATE public.photos SET file_path = filepath WHERE file_path IS NULL AND filepath IS NOT NULL;
UPDATE public.photos SET file_name = filename WHERE file_name IS NULL AND filename IS NOT NULL;
UPDATE public.photos SET file_size = file_size_bytes WHERE file_size IS NULL AND file_size_bytes IS NOT NULL;
UPDATE public.photos SET created_at = captured_at WHERE created_at IS NULL AND captured_at IS NOT NULL;

-- ─── 3. Enhance public.strips template_name constraint ────────────────────────
-- Allow template names from Phase 3B: classic_vertical, modern_grid, vintage_film
ALTER TABLE public.strips DROP CONSTRAINT IF EXISTS strips_template_name_check;
ALTER TABLE public.strips
    ADD CONSTRAINT strips_template_name_check
    CHECK (template_name IN ('classic-4', 'wide-2', 'grid-2x2', 'single', 'classic_vertical', 'modern_grid', 'vintage_film'));

-- ─── 4. Update RLS Policies for Sessions & Strips Delete ─────────────────────
-- Allow session owner (or admin) to delete their own session (and cascades to photos/strips)
DROP POLICY IF EXISTS "sessions_delete_admin_only" ON public.sessions;
DROP POLICY IF EXISTS "sessions_delete_owner_or_admin" ON public.sessions;

CREATE POLICY "sessions_delete_owner_or_admin"
    ON public.sessions
    FOR DELETE
    TO authenticated
    USING (
        created_by = auth.uid()
        OR user_id = auth.uid()
        OR public.get_user_role() = 'admin'
    );

DROP POLICY IF EXISTS "strips_delete_admin_only" ON public.strips;
DROP POLICY IF EXISTS "strips_delete_owner_or_admin" ON public.strips;

CREATE POLICY "strips_delete_owner_or_admin"
    ON public.strips
    FOR DELETE
    TO authenticated
    USING (
        public.get_user_role() = 'admin'
        OR EXISTS (
            SELECT 1 FROM public.sessions s
            WHERE s.id = strips.session_id
              AND (s.created_by = auth.uid() OR s.user_id = auth.uid())
        )
    );

-- ─── 5. Indexes ──────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON public.sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_photos_user_id ON public.photos(user_id);
CREATE INDEX IF NOT EXISTS idx_photos_photo_type ON public.photos(photo_type);

````

### 7.3 Backend Configuration & Source Code (Express API)

#### FILE: `backend/.dockerignore`
- **Ukuran**: 54 bytes | **Baris**: 7 | **Git**: `tracked` | **SHA-256**: `9f48664a6c0442d5075d7f5e3a9a61e0284f6fa8d3cdbe5f90424cd4f0779a4b` | **Status**: Verbatim utuh (tanpa secret)

````gitignore
node_modules
npm-debug.log*
.env
uploads/
dist/
.git

````

#### FILE: `backend/Dockerfile`
- **Ukuran**: 939 bytes | **Baris**: 32 | **Git**: `tracked` | **SHA-256**: `bd499f5101269e2c6bdcac40f49bc40e5e658cead760231811fadc76e8bff7a9` | **Status**: Verbatim utuh (tanpa secret)

````dockerfile
# syntax=docker/dockerfile:1

# ─── Stage: Runtime ───────────────────────────────────────────────────────────
FROM node:20-alpine

# Install dumb-init for proper signal handling (graceful shutdown)
RUN apk add --no-cache dumb-init

WORKDIR /app

# Copy dependency manifest first (Docker layer caching)
# If package.json hasn't changed, npm install is skipped on rebuild
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Create uploads directories (will be overridden by Docker volume)
RUN mkdir -p /app/uploads/photos /app/uploads/strips

# Expose port 3001
EXPOSE 3001

# Use dumb-init to properly handle SIGTERM for graceful shutdown
ENTRYPOINT ["/usr/bin/dumb-init", "--"]

# nodemon for auto-restart on file changes (hot reload in Docker)
CMD ["npm", "run", "dev"]

````

#### FILE: `backend/package.json`
- **Ukuran**: 454 bytes | **Baris**: 22 | **Git**: `tracked` | **SHA-256**: `5d6ba8b75355ea3099d157ecbcceb9f803b2626547681b8079ebdd88cc106fec` | **Status**: Verbatim utuh (tanpa secret)

````json
{
  "name": "snapbox-backend",
  "version": "1.0.0",
  "description": "SnapBox Photobooth — Express Backend API (Phase 1 Stub)",
  "main": "src/server.js",
  "scripts": {
    "start": "node src/server.js",
    "dev": "nodemon --watch src src/server.js"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "express": "^4.19.2"
  },
  "devDependencies": {
    "nodemon": "^3.1.4"
  },
  "engines": {
    "node": ">=20.0.0"
  }
}

````

#### FILE: `backend/src/server.js`
- **Ukuran**: 6,281 bytes | **Baris**: 184 | **Git**: `tracked` | **SHA-256**: `07d9b1c92f4453801f8a624a8243f403642a7df12c51df01c1067e46fa01bca7` | **Status**: Verbatim utuh (tanpa secret)

````javascript
/**
 * SnapBox Backend API — server.js
 * Phase 1 Stub: Infrastructure verification only
 *
 * What this does right now (Phase 1):
 *   GET /health          → confirms Express is running
 *   GET /health/supabase → tests connection to Supabase via Kong API gateway
 *   ALL /api/*           → 501 Not Implemented (placeholder for future phases)
 *
 * Full API implementation begins in Phase 3.
 */

'use strict';

require('dotenv').config();

const express = require('express');
const cors    = require('cors');

const app  = express();
const PORT = process.env.PORT || 3001;

// ─── Middleware ───────────────────────────────────────────────────────────────

app.use(cors({
  // Allow requests from both the React dev server and Supabase Studio
  origin: [
    'http://localhost:5173',  // React frontend
    'http://localhost:3000',  // Supabase Studio
    'http://localhost:5678',  // n8n
  ],
  credentials: true,
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// ─── Request logger (dev only) ────────────────────────────────────────────────
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// =============================================================================
// HEALTH CHECK ENDPOINTS
// =============================================================================

/**
 * GET /health
 * Basic liveness check — always returns 200 if Express is running.
 */
app.get('/health', (req, res) => {
  res.json({
    status      : 'ok',
    service     : 'snapbox-backend',
    version     : '1.0.0',
    phase       : 'Phase 1 — Infrastructure',
    timestamp   : new Date().toISOString(),
    environment : process.env.NODE_ENV || 'development',
    uptime_sec  : Math.floor(process.uptime()),
  });
});

/**
 * GET /health/supabase
 * Checks whether the backend can reach Supabase via the Kong API gateway.
 * Tests the /rest/v1/filters endpoint using the service role key.
 */
app.get('/health/supabase', async (req, res) => {
  const supabaseUrl    = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return res.status(503).json({
      status  : 'error',
      supabase: 'not configured',
      message : 'SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY missing from environment',
    });
  }

  try {
    const response = await fetch(
      `${supabaseUrl}/rest/v1/filters?select=name&limit=1`,
      {
        headers: {
          apikey       : serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
        },
        // 5-second timeout
        signal: AbortSignal.timeout(5000),
      }
    );

    if (response.ok) {
      const data = await response.json();
      res.json({
        status      : 'ok',
        supabase    : 'connected',
        supabase_url: supabaseUrl,
        filters_found: data.length,
        message     : 'Successfully queried Supabase via Kong gateway',
      });
    } else {
      const text = await response.text();
      res.status(503).json({
        status      : 'error',
        supabase    : 'reachable but returned error',
        http_status : response.status,
        body        : text,
      });
    }
  } catch (err) {
    res.status(503).json({
      status  : 'error',
      supabase: 'unreachable',
      message : err.message,
      hint    : 'Check that Kong and the db containers are healthy.',
    });
  }
});

// =============================================================================
// API ROUTES
// =============================================================================

const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const photosRoutes = require('./routes/photos');

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/photos', photosRoutes);

// =============================================================================
// PLACEHOLDER API ROUTES (for phases 3+)
// =============================================================================

app.use('/api', (req, res) => {
  res.status(501).json({
    success: false,
    error  : 'NOT_IMPLEMENTED',
    message: `API route ${req.method} /api${req.path} is not yet implemented.`,
    hint   : 'Full API implementation starts in Phase 3.',
  });
});

// =============================================================================
// GLOBAL ERROR HANDLER
// =============================================================================

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, _next) => {
  console.error('Unhandled error:', err.stack);
  res.status(500).json({
    success: false,
    error  : 'INTERNAL_SERVER_ERROR',
    message: 'An unexpected error occurred.',
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error  : 'NOT_FOUND',
    message: `Route ${req.method} ${req.path} not found.`,
  });
});

// =============================================================================
// START SERVER
// =============================================================================

app.listen(PORT, '0.0.0.0', () => {
  console.log('\n╔══════════════════════════════════════════════╗');
  console.log('║          SnapBox Backend — Phase 1           ║');
  console.log('╚══════════════════════════════════════════════╝');
  console.log(`\n  🚀 Server     : http://localhost:${PORT}`);
  console.log(`  ✅ Health     : http://localhost:${PORT}/health`);
  console.log(`  🔌 Supabase  : http://localhost:${PORT}/health/supabase`);
  console.log(`  🌍 Env       : ${process.env.NODE_ENV || 'development'}`);
  console.log(`  📡 Supabase  : ${process.env.SUPABASE_URL || '(not set)'}\n`);
});

````

#### FILE: `backend/src/middleware/auth.js`
- **Ukuran**: 3,232 bytes | **Baris**: 134 | **Git**: `tracked` | **SHA-256**: `ff9479f52da240d488ef6853cd8f810145cc08f14a3dcaca4a6d45dea969cd53` | **Status**: Verbatim utuh (tanpa secret)

````javascript
/**
 * SnapBox Backend — Auth & RBAC Middleware
 * Verifies Supabase JWT tokens and enforces Role-Based Access Control
 */

const crypto = require('crypto');

/**
 * Verifies an HMAC-SHA256 JWT token using native Node.js crypto
 * @param {string} token - The raw JWT token string
 * @param {string} secret - The JWT_SECRET from environment
 * @returns {object} Decoded JWT payload
 */
function verifySupabaseJWT(token, secret) {
  if (!token || typeof token !== 'string') {
    throw new Error('Token tidak disediakan');
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Format JWT tidak valid');
  }

  const [headerB64, payloadB64, sigB64] = parts;

  // Verify HMAC-SHA256 signature
  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(`${headerB64}.${payloadB64}`)
    .digest('base64url');

  if (sigB64 !== expectedSig) {
    throw new Error('Tanda tangan token tidak valid');
  }

  // Parse payload
  let payload;
  try {
    payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
  } catch (err) {
    throw new Error('Payload token tidak dapat dibaca');
  }

  // Check expiration (exp is in seconds)
  if (payload.exp && Date.now() >= payload.exp * 1000) {
    throw new Error('Token sudah kedaluwarsa');
  }

  return payload;
}

/**
 * Middleware to require valid Supabase authentication
 */
function requireAuth(req, res, next) {
  let token = null;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.query && req.query.token) {
    token = req.query.token;
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'UNAUTHORIZED',
      message: 'Autentikasi diperlukan. Silakan login terlebih dahulu.',
    });
  }
  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    console.error('JWT_SECRET is not configured on the server');
    return res.status(500).json({
      success: false,
      error: 'SERVER_CONFIG_ERROR',
      message: 'Konfigurasi server bermasalah.',
    });
  }

  try {
    const payload = verifySupabaseJWT(token, jwtSecret);

    // Attach user information to request
    req.user = {
      id: payload.sub,
      email: payload.email,
      role: payload.user_role || 'user',
      metadata: payload.user_metadata || {},
      raw: payload,
    };

    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      error: 'INVALID_TOKEN',
      message: `Token tidak valid: ${err.message}`,
    });
  }
}

/**
 * Middleware to require 'admin' role
 * Must be placed after requireAuth
 */
function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: 'UNAUTHORIZED',
      message: 'Autentikasi diperlukan.',
    });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      error: 'FORBIDDEN',
      message: 'Akses ditolak. Endpoint ini hanya dapat diakses oleh administrator.',
      current_role: req.user.role,
    });
  }

  next();
}

module.exports = {
  verifySupabaseJWT,
  requireAuth,
  requireAdmin,
};

````

#### FILE: `backend/src/routes/auth.js`
- **Ukuran**: 2,762 bytes | **Baris**: 97 | **Git**: `tracked` | **SHA-256**: `66a5a1d4ee7122d77360287f0badf2e234b931dc177a38829194053050f74ce2` | **Status**: Verbatim utuh (tanpa secret)

````javascript
/**
 * SnapBox Backend — Auth Routes
 * Profile retrieval and safe profile updates
 */

const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const { supabaseFetch } = require('../services/supabase');

/**
 * GET /api/auth/me
 * Returns current authenticated user details and profile
 */
router.get('/me', requireAuth, async (req, res) => {
  try {
    // Fetch profile from database using service role key
    const profiles = await supabaseFetch(`/rest/v1/profiles?id=eq.${req.user.id}&select=*`);
    const profile = profiles && profiles.length > 0 ? profiles[0] : null;

    return res.json({
      success: true,
      data: {
        id: req.user.id,
        email: req.user.email,
        role: profile ? profile.role : req.user.role,
        full_name: profile ? profile.full_name : (req.user.metadata.full_name || ''),
        created_at: profile ? profile.created_at : null,
      },
    });
  } catch (err) {
    console.error('Error fetching /me profile:', err);
    return res.status(500).json({
      success: false,
      error: 'PROFILE_FETCH_FAILED',
      message: 'Gagal mengambil data profil pengguna.',
    });
  }
});

/**
 * PATCH /api/auth/profile
 * Allows users to update their profile (full_name)
 * STRICT RULE: Changing role is forbidden here.
 */
router.patch('/profile', requireAuth, async (req, res) => {
  const { full_name, role } = req.body;

  // Security check: Reject if regular user tries to send a role change
  if (role !== undefined && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      error: 'ROLE_MODIFICATION_FORBIDDEN',
      message: 'Pengguna biasa dilarang keras mengubah role miliknya sendiri.',
    });
  }

  const updates = {};
  if (full_name !== undefined) updates.full_name = full_name.trim();

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      success: false,
      error: 'NO_UPDATES',
      message: 'Tidak ada data pembaruan yang dikirim.',
    });
  }

  updates.updated_at = new Date().toISOString();

  try {
    const updated = await supabaseFetch(
      `/rest/v1/profiles?id=eq.${req.user.id}`,
      {
        method: 'PATCH',
        headers: { 'Prefer': 'return=representation' },
        body: JSON.stringify(updates),
      }
    );

    return res.json({
      success: true,
      message: 'Profil berhasil diperbarui.',
      data: updated && updated.length > 0 ? updated[0] : null,
    });
  } catch (err) {
    console.error('Error updating profile:', err);
    return res.status(500).json({
      success: false,
      error: 'UPDATE_FAILED',
      message: 'Gagal memperbarui profil pengguna.',
    });
  }
});

module.exports = router;

````

#### FILE: `backend/src/routes/admin.js`
- **Ukuran**: 7,256 bytes | **Baris**: 249 | **Git**: `tracked` | **SHA-256**: `c4175dc44c85d8a05e7ad3799641688aed5a501146d0ebb817d62a6dcdbeacbb` | **Status**: Verbatim utuh (tanpa secret)

````javascript
/**
 * SnapBox Backend — Admin Routes
 * Protected endpoints accessible strictly by users with 'admin' role
 */

const express = require('express');
const router = express.Router();
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { supabaseFetch } = require('../services/supabase');
const { getStorageStats } = require('../services/storage');

// Apply auth and admin check to all routes in this router
router.use(requireAuth, requireAdmin);

/**
 * GET /api/admin/users
 * Returns list of all registered user profiles
 */
router.get('/users', async (req, res) => {
  try {
    const users = await supabaseFetch(
      '/rest/v1/profiles?select=*&order=created_at.desc'
    );

    return res.json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (err) {
    console.error('Error fetching users list:', err);
    return res.status(500).json({
      success: false,
      error: 'USERS_FETCH_FAILED',
      message: 'Gagal mengambil daftar pengguna.',
    });
  }
});

/**
 * PATCH /api/admin/users/:id/role
 * Admin-only: Updates the role of a specific user
 */
router.patch('/users/:id/role', async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;

  if (!role || !['admin', 'user'].includes(role)) {
    return res.status(400).json({
      success: false,
      error: 'INVALID_ROLE',
      message: 'Role tidak valid. Pilihan yang diizinkan hanya: "admin" atau "user".',
    });
  }

  try {
    // 1. Update the profile table (which automatically fires sync_profile_role trigger)
    const updated = await supabaseFetch(
      `/rest/v1/profiles?id=eq.${id}`,
      {
        method: 'PATCH',
        headers: { 'Prefer': 'return=representation' },
        body: JSON.stringify({
          role: role,
          updated_at: new Date().toISOString(),
        }),
      }
    );

    if (!updated || updated.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'USER_NOT_FOUND',
        message: 'Pengguna dengan ID tersebut tidak ditemukan.',
      });
    }

    return res.json({
      success: true,
      message: `Role pengguna berhasil diubah menjadi "${role}".`,
      data: updated[0],
    });
  } catch (err) {
    console.error('Error updating user role:', err);
    return res.status(500).json({
      success: false,
      error: 'ROLE_UPDATE_FAILED',
      message: 'Gagal memperbarui role pengguna.',
    });
  }
});

/**
 * GET /api/admin/stats
 * Admin dashboard overview stats including photos and storage metrics
 */
router.get('/stats', async (req, res) => {
  try {
    const [profiles, sessions, photos, strips, storageStats] = await Promise.all([
      supabaseFetch('/rest/v1/profiles?select=role'),
      supabaseFetch('/rest/v1/sessions?select=id'),
      supabaseFetch('/rest/v1/photos?select=id'),
      supabaseFetch('/rest/v1/strips?select=id'),
      getStorageStats(),
    ]);

    const totalUsers = profiles ? profiles.length : 0;
    const totalAdmins = profiles ? profiles.filter((p) => p.role === 'admin').length : 0;
    const totalRegular = profiles ? profiles.filter((p) => p.role === 'user').length : 0;

    return res.json({
      success: true,
      data: {
        total_accounts: totalUsers,
        admin_count: totalAdmins,
        user_count: totalRegular,
        total_sessions: sessions ? sessions.length : 0,
        total_photos: photos ? photos.length : 0,
        total_strips: strips ? strips.length : 0,
        storage_bytes: storageStats.totalBytes,
        storage_files: storageStats.fileCount,
        system_status: 'healthy',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (err) {
    console.error('Error fetching admin stats:', err);
    return res.status(500).json({
      success: false,
      error: 'STATS_FETCH_FAILED',
      message: 'Gagal memuat statistik platform.',
    });
  }
});

/**
 * GET /api/admin/sessions
 * Returns all photobooth sessions with user metadata for audit
 */
router.get('/sessions', async (req, res) => {
  try {
    const [sessions, profiles, strips] = await Promise.all([
      supabaseFetch('/rest/v1/sessions?select=*&order=created_at.desc'),
      supabaseFetch('/rest/v1/profiles?select=id,email,full_name'),
      supabaseFetch('/rest/v1/strips?select=id,session_id,download_count'),
    ]);

    const profileMap = {};
    if (profiles) {
      profiles.forEach((p) => {
        profileMap[p.id] = p;
      });
    }

    const stripMap = {};
    if (strips) {
      strips.forEach((s) => {
        stripMap[s.session_id] = s;
      });
    }

    const data = (sessions || []).map((s) => {
      const user = profileMap[s.user_id || s.created_by] || null;
      const strip = stripMap[s.id] || null;

      return {
        id: s.id,
        session_code: s.session_code,
        session_name: s.session_name || 'Sesi Photobooth',
        template_name: s.template_name,
        photo_count: s.photo_count,
        user_email: user ? user.email : 'Unknown',
        user_name: user ? user.full_name : 'Tanpa Nama',
        created_at: s.created_at,
        has_strip: !!strip,
        download_count: strip ? strip.download_count : 0,
      };
    });

    return res.json({
      success: true,
      count: data.length,
      data,
    });
  } catch (err) {
    console.error('Error fetching admin sessions:', err);
    return res.status(500).json({
      success: false,
      error: 'ADMIN_SESSIONS_FAILED',
      message: 'Gagal mengambil daftar sesi admin.',
    });
  }
});

/**
 * GET /api/admin/sessions/:id
 * Admin inspect session metadata and photos
 */
router.get('/sessions/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const [sessions, photos, strips] = await Promise.all([
      supabaseFetch(`/rest/v1/sessions?id=eq.${id}&select=*`),
      supabaseFetch(`/rest/v1/photos?session_id=eq.${id}&order=sequence_number.asc`),
      supabaseFetch(`/rest/v1/strips?session_id=eq.${id}&select=*`),
    ]);

    if (!sessions || sessions.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'SESSION_NOT_FOUND',
        message: 'Sesi tidak ditemukan.',
      });
    }

    const session = sessions[0];
    const userProfiles = await supabaseFetch(
      `/rest/v1/profiles?id=eq.${session.user_id || session.created_by}&select=id,email,full_name`
    );

    return res.json({
      success: true,
      data: {
        session,
        user: userProfiles && userProfiles.length > 0 ? userProfiles[0] : null,
        photos_count: photos ? photos.length : 0,
        photos: (photos || []).map((p) => ({
          id: p.id,
          photo_type: p.photo_type,
          file_name: p.file_name || p.filename,
          file_size: p.file_size || p.file_size_bytes,
          mime_type: p.mime_type,
          created_at: p.created_at || p.captured_at,
        })),
        strip: strips && strips.length > 0 ? strips[0] : null,
      },
    });
  } catch (err) {
    console.error('Error fetching admin session detail:', err);
    return res.status(500).json({
      success: false,
      error: 'ADMIN_SESSION_DETAIL_FAILED',
      message: 'Gagal memuat detail sesi admin.',
    });
  }
});

module.exports = router;

````

#### FILE: `backend/src/routes/photos.js`
- **Ukuran**: 18,709 bytes | **Baris**: 588 | **Git**: `tracked` | **SHA-256**: `3e73e637922a798438a0b8513d5cc050cb516e7d34a7d566b4b77ec212720957` | **Status**: Verbatim utuh (tanpa secret)

````javascript
/**
 * SnapBox Backend — Photo Storage & Session Routes
 * Local filesystem photo management with PostgreSQL integration
 */

const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const fs = require('fs');
const { requireAuth } = require('../middleware/auth');
const { supabaseFetch } = require('../services/supabase');
const {
  saveImageFile,
  getSafeAbsolutePath,
  deleteImageFile,
} = require('../services/storage');
const { sendPhotoSavedEvent } = require('../services/n8nService');

// Apply auth to all routes in this router
router.use(requireAuth);

/**
 * Generate human-readable random 8-character session code
 */
function generateSessionCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

/**
 * POST /api/photos/sessions
 * Stores a photobooth session: saves files to disk and metadata to database
 */
router.post('/sessions', async (req, res) => {
  const userId = req.user.id;
  const {
    session_name,
    template_name = 'classic_vertical',
    background_color = '#FFFFFF',
    original_photos = [],
    edited_photos = [],
    strip_photo,
  } = req.body;

  // Validation
  if (!Array.isArray(original_photos) || original_photos.length === 0) {
    return res.status(400).json({
      success: false,
      error: 'INVALID_PHOTOS',
      message: 'Foto asli hasil capture (minimal 1, default 4) wajib disertakan.',
    });
  }

  if (!strip_photo) {
    return res.status(400).json({
      success: false,
      error: 'INVALID_STRIP',
      message: 'Hasil photo strip komposit wajib disertakan.',
    });
  }

  const savedFilesToCleanup = [];

  try {
    // 1. Create Session row in public.sessions
    const sessionCode = generateSessionCode();
    const sessionPayload = {
      created_by: userId,
      user_id: userId,
      session_code: sessionCode,
      session_name: (session_name || 'Sesi Photobooth SnapBox').trim(),
      template_name: template_name,
      background_color: background_color,
      max_photos: original_photos.length,
      photo_count: original_photos.length,
      status: 'completed',
    };

    const sessionRes = await supabaseFetch('/rest/v1/sessions', {
      method: 'POST',
      headers: { 'Prefer': 'return=representation' },
      body: JSON.stringify(sessionPayload),
    });

    const session = sessionRes && sessionRes.length > 0 ? sessionRes[0] : null;
    if (!session) {
      throw new Error('Gagal mencatat data sesi ke database.');
    }

    const sessionId = session.id;

    // 2. Save Original Photos to disk & DB
    const savedPhotos = [];
    for (let i = 0; i < original_photos.length; i++) {
      const dataUrl = original_photos[i];
      const saved = await saveImageFile(dataUrl, 'photo', 'orig', sessionId, i + 1);
      savedFilesToCleanup.push(saved.filepath);

      const photoRow = {
        session_id: sessionId,
        user_id: userId,
        filename: saved.filename,
        filepath: saved.filepath,
        file_name: saved.filename,
        file_path: saved.filepath,
        mime_type: saved.mimeType,
        file_size_bytes: saved.sizeBytes,
        file_size: saved.sizeBytes,
        photo_type: 'original',
        sequence_number: i + 1,
      };

      const photoRes = await supabaseFetch('/rest/v1/photos', {
        method: 'POST',
        headers: { 'Prefer': 'return=representation' },
        body: JSON.stringify(photoRow),
      });

      if (photoRes && photoRes.length > 0) {
        savedPhotos.push(photoRes[0]);
      }
    }

    // 3. Save Edited Photos (if different / supplied)
    if (Array.isArray(edited_photos) && edited_photos.length > 0) {
      for (let i = 0; i < edited_photos.length; i++) {
        const dataUrl = edited_photos[i];
        if (!dataUrl) continue;

        const saved = await saveImageFile(dataUrl, 'photo', 'edit', sessionId, i + 1);
        savedFilesToCleanup.push(saved.filepath);

        const editRow = {
          session_id: sessionId,
          user_id: userId,
          filename: saved.filename,
          filepath: saved.filepath,
          file_name: saved.filename,
          file_path: saved.filepath,
          mime_type: saved.mimeType,
          file_size_bytes: saved.sizeBytes,
          file_size: saved.sizeBytes,
          photo_type: 'edited',
          sequence_number: i + 1,
        };

        await supabaseFetch('/rest/v1/photos', {
          method: 'POST',
          headers: { 'Prefer': 'return=representation' },
          body: JSON.stringify(editRow),
        });
      }
    }

    // 4. Save Photo Strip to disk & DB (in public.strips and public.photos)
    const savedStrip = await saveImageFile(strip_photo, 'strip', 'strip', sessionId);
    savedFilesToCleanup.push(savedStrip.filepath);

    const stripRow = {
      session_id: sessionId,
      filename: savedStrip.filename,
      filepath: savedStrip.filepath,
      template_name: template_name,
      photo_count: original_photos.length,
      download_count: 0,
    };

    const stripRes = await supabaseFetch('/rest/v1/strips', {
      method: 'POST',
      headers: { 'Prefer': 'return=representation' },
      body: JSON.stringify(stripRow),
    });

    const stripRecord = stripRes && stripRes.length > 0 ? stripRes[0] : null;

    // Also record strip in public.photos for unified query capability
    await supabaseFetch('/rest/v1/photos', {
      method: 'POST',
      headers: { 'Prefer': 'return=representation' },
      body: JSON.stringify({
        session_id: sessionId,
        user_id: userId,
        filename: savedStrip.filename,
        filepath: savedStrip.filepath,
        file_name: savedStrip.filename,
        file_path: savedStrip.filepath,
        mime_type: savedStrip.mimeType,
        file_size_bytes: savedStrip.sizeBytes,
        file_size: savedStrip.sizeBytes,
        photo_type: 'strip',
        sequence_number: 1,
      }),
    });

    res.status(201).json({
      success: true,
      message: 'Sesi photobooth berhasil disimpan ke penyimpanan lokal & database.',
      data: {
        session_id: sessionId,
        session_code: sessionCode,
        session_name: session.session_name,
        template_name: session.template_name,
        photos_count: savedPhotos.length,
        strip_id: stripRecord ? stripRecord.id : null,
        created_at: session.created_at,
      },
    });

    // Fire-and-forget: notify n8n after successful session save.
    // This runs AFTER the response is sent and must NEVER block or fail the save.
    setImmediate(() => {
      sendPhotoSavedEvent({
        session_id: sessionId,
        session_code: sessionCode,
        user_id: userId,
        photo_count: original_photos.length,
        strip_saved: !!stripRecord,
        created_at: session.created_at,
      }).catch((err) => {
        console.warn('[Photos] Unexpected error in n8n dispatch:', err.message);
      });
    });

    return;
  } catch (err) {
    console.error('[Photos] Error saving session:', err);

    // Rollback: delete any files saved during this transaction
    for (const relPath of savedFilesToCleanup) {
      await deleteImageFile(relPath);
    }

    return res.status(500).json({
      success: false,
      error: 'SESSION_SAVE_FAILED',
      message: `Gagal menyimpan sesi foto: ${err.message}`,
    });
  }
});

/**
 * GET /api/photos/sessions
 * Returns all sessions belonging to the logged-in user
 */
router.get('/sessions', async (req, res) => {
  try {
    const userId = req.user.id;

    // Query sessions owned by this user
    const sessions = await supabaseFetch(
      `/rest/v1/sessions?or=(user_id.eq.${userId},created_by.eq.${userId})&order=created_at.desc`
    );

    // Fetch corresponding strips for gallery previews
    const sessionIds = sessions.map((s) => s.id);
    let strips = [];
    if (sessionIds.length > 0) {
      strips = await supabaseFetch(
        `/rest/v1/strips?session_id=in.(${sessionIds.join(',')})&select=*`
      );
    }

    const stripMap = {};
    for (const strip of strips) {
      stripMap[strip.session_id] = strip;
    }

    // Format safe client items without exposing internal paths
    const formatted = sessions.map((s) => {
      const strip = stripMap[s.id] || null;
      return {
        id: s.id,
        session_code: s.session_code,
        session_name: s.session_name || 'Sesi Photobooth',
        template_name: s.template_name || 'classic_vertical',
        background_color: s.background_color || '#FFFFFF',
        photo_count: s.photo_count || 4,
        created_at: s.created_at,
        strip: strip
          ? {
              id: strip.id,
              download_count: strip.download_count,
              download_url: `/api/photos/strips/${strip.id}/download`,
            }
          : null,
      };
    });

    return res.json({
      success: true,
      count: formatted.length,
      data: formatted,
    });
  } catch (err) {
    console.error('[Photos] Error fetching sessions:', err);
    return res.status(500).json({
      success: false,
      error: 'FETCH_SESSIONS_FAILED',
      message: 'Gagal mengambil daftar sesi foto.',
    });
  }
});

/**
 * GET /api/photos/sessions/:id
 * Fetches details of a specific session with its photos and strip
 */
router.get('/sessions/:id', async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const isAdmin = req.user.role === 'admin';

  try {
    const sessions = await supabaseFetch(`/rest/v1/sessions?id=eq.${id}&select=*`);
    if (!sessions || sessions.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'SESSION_NOT_FOUND',
        message: 'Sesi photobooth tidak ditemukan.',
      });
    }

    const session = sessions[0];

    // Ownership check
    const isOwner = session.user_id === userId || session.created_by === userId;
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        error: 'FORBIDDEN',
        message: 'Akses ditolak. Anda tidak memiliki izin untuk melihat sesi ini.',
      });
    }

    // Fetch related photos and strips
    const [photos, strips] = await Promise.all([
      supabaseFetch(`/rest/v1/photos?session_id=eq.${id}&order=sequence_number.asc`),
      supabaseFetch(`/rest/v1/strips?session_id=eq.${id}&select=*`),
    ]);

    // Format safe photo list without server filesystem paths
    // Filter out 'strip' so only individual original & edited poses are included in photos list
    const safePhotos = (photos || [])
      .filter((p) => p.photo_type !== 'strip')
      .map((p) => ({
        id: p.id,
        sequence_number: p.sequence_number,
        photo_type: p.photo_type || 'original',
        mime_type: p.mime_type || 'image/jpeg',
        file_size: p.file_size || p.file_size_bytes,
        created_at: p.created_at || p.captured_at,
        download_url: `/api/photos/${p.id}/download`,
      }));

    const safeStrip = strips && strips.length > 0 ? {
      id: strips[0].id,
      template_name: strips[0].template_name,
      download_count: strips[0].download_count,
      created_at: strips[0].created_at,
      download_url: `/api/photos/strips/${strips[0].id}/download`,
    } : null;

    return res.json({
      success: true,
      data: {
        id: session.id,
        session_code: session.session_code,
        session_name: session.session_name,
        template_name: session.template_name,
        background_color: session.background_color,
        status: session.status,
        created_at: session.created_at,
        photos: safePhotos,
        strip: safeStrip,
      },
    });
  } catch (err) {
    console.error('[Photos] Error fetching session detail:', err);
    return res.status(500).json({
      success: false,
      error: 'FETCH_DETAIL_FAILED',
      message: 'Gagal memuat detail sesi foto.',
    });
  }
});

/**
 * GET /api/photos/:id/download
 * Downloads/streams a single photo file with authentication and ownership check
 */
router.get('/:id/download', async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const isAdmin = req.user.role === 'admin';

  try {
    const photos = await supabaseFetch(`/rest/v1/photos?id=eq.${id}&select=*`);
    if (!photos || photos.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'PHOTO_NOT_FOUND',
        message: 'Foto tidak ditemukan.',
      });
    }

    const photo = photos[0];

    // Check ownership through session
    const sessions = await supabaseFetch(`/rest/v1/sessions?id=eq.${photo.session_id}&select=user_id,created_by`);
    const session = sessions && sessions.length > 0 ? sessions[0] : null;

    const isOwner = session && (session.user_id === userId || session.created_by === userId);
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        error: 'FORBIDDEN',
        message: 'Akses ditolak. Anda bukan pemilik foto ini.',
      });
    }

    const fullPath = getSafeAbsolutePath(photo.file_path || photo.filepath);
    if (!fullPath || !fs.existsSync(fullPath)) {
      return res.status(404).json({
        success: false,
        error: 'FILE_NOT_FOUND_ON_DISK',
        message: 'File foto tidak ditemukan pada penyimpanan server.',
      });
    }

    const isDownload = req.query.download === '1' || req.query.download === 'true';
    const disposition = isDownload ? 'attachment' : 'inline';
    res.setHeader('Content-Type', photo.mime_type || 'image/jpeg');
    res.setHeader('Content-Disposition', `${disposition}; filename="${photo.file_name || photo.filename}"`);
    return res.sendFile(fullPath);
  } catch (err) {
    console.error('[Photos] Error downloading photo:', err);
    return res.status(500).json({
      success: false,
      error: 'DOWNLOAD_FAILED',
      message: 'Gagal mengunduh file foto.',
    });
  }
});

/**
 * GET /api/photos/strips/:id/download
 * Downloads/streams the photo strip image file and increments download counter
 */
router.get('/strips/:id/download', async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const isAdmin = req.user.role === 'admin';

  try {
    const strips = await supabaseFetch(`/rest/v1/strips?id=eq.${id}&select=*`);
    if (!strips || strips.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'STRIP_NOT_FOUND',
        message: 'Photo strip tidak ditemukan.',
      });
    }

    const strip = strips[0];

    // Check ownership through session
    const sessions = await supabaseFetch(`/rest/v1/sessions?id=eq.${strip.session_id}&select=user_id,created_by`);
    const session = sessions && sessions.length > 0 ? sessions[0] : null;

    const isOwner = session && (session.user_id === userId || session.created_by === userId);
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        error: 'FORBIDDEN',
        message: 'Akses ditolak. Anda bukan pemilik photo strip ini.',
      });
    }

    const fullPath = getSafeAbsolutePath(strip.filepath);
    if (!fullPath || !fs.existsSync(fullPath)) {
      return res.status(404).json({
        success: false,
        error: 'FILE_NOT_FOUND_ON_DISK',
        message: 'File photo strip tidak ditemukan pada disk server.',
      });
    }

    // Increment download_count in background
    supabaseFetch(`/rest/v1/strips?id=eq.${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ download_count: (strip.download_count || 0) + 1 }),
    }).catch((e) => console.warn('[Photos] Error incrementing download_count:', e.message));

    const isDownload = req.query.download === '1' || req.query.download === 'true';
    const disposition = isDownload ? 'attachment' : 'inline';
    const downloadFilename = `SnapBox_Strip_${strip.id.slice(0, 8)}.png`;
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Disposition', `${disposition}; filename="${downloadFilename}"`);
    return res.sendFile(fullPath);
  } catch (err) {
    console.error('[Photos] Error downloading strip:', err);
    return res.status(500).json({
      success: false,
      error: 'DOWNLOAD_STRIP_FAILED',
      message: 'Gagal mengunduh photo strip.',
    });
  }
});

/**
 * DELETE /api/photos/sessions/:id
 * Deletes a session, its database rows (via CASCADE), and associated files from disk
 */
router.delete('/sessions/:id', async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const isAdmin = req.user.role === 'admin';

  try {
    const sessions = await supabaseFetch(`/rest/v1/sessions?id=eq.${id}&select=*`);
    if (!sessions || sessions.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'SESSION_NOT_FOUND',
        message: 'Sesi foto yang ingin dihapus tidak ditemukan.',
      });
    }

    const session = sessions[0];
    const isOwner = session.user_id === userId || session.created_by === userId;
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        error: 'FORBIDDEN',
        message: 'Akses ditolak. Anda tidak memiliki izin untuk menghapus sesi ini.',
      });
    }

    // 1. Collect all filepaths before deletion
    const [photos, strips] = await Promise.all([
      supabaseFetch(`/rest/v1/photos?session_id=eq.${id}&select=filepath,file_path`),
      supabaseFetch(`/rest/v1/strips?session_id=eq.${id}&select=filepath`),
    ]);

    const filesToDelete = [];
    if (photos) {
      photos.forEach((p) => {
        const fp = p.file_path || p.filepath;
        if (fp && !filesToDelete.includes(fp)) filesToDelete.push(fp);
      });
    }
    if (strips) {
      strips.forEach((s) => {
        if (s.filepath && !filesToDelete.includes(s.filepath)) filesToDelete.push(s.filepath);
      });
    }

    // 2. Delete session in database (foreign keys ON DELETE CASCADE clean photos and strips)
    await supabaseFetch(`/rest/v1/sessions?id=eq.${id}`, {
      method: 'DELETE',
    });

    // 3. Delete files from disk safely
    for (const relPath of filesToDelete) {
      await deleteImageFile(relPath);
    }

    return res.json({
      success: true,
      message: 'Sesi photobooth dan seluruh file foto terkait berhasil dihapus.',
      deleted_files_count: filesToDelete.length,
    });
  } catch (err) {
    console.error('[Photos] Error deleting session:', err);
    return res.status(500).json({
      success: false,
      error: 'DELETE_SESSION_FAILED',
      message: 'Gagal menghapus sesi photobooth.',
    });
  }
});

module.exports = router;

````

#### FILE: `backend/src/services/supabase.js`
- **Ukuran**: 1,305 bytes | **Baris**: 50 | **Git**: `tracked` | **SHA-256**: `cc88a2c4f6c25d2ea983cad2b4ac6dc52b58b20d8dd7738463a0711a735cf8d9` | **Status**: Verbatim utuh (tanpa secret)

````javascript
/**
 * SnapBox Backend — Supabase Service Helper
 * Interacts with Supabase REST API via Kong Gateway using the secure SERVICE_ROLE_KEY
 */

const SUPABASE_URL = process.env.SUPABASE_URL || 'http://kong:8000';
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

/**
 * Perform a query against Supabase PostgREST
 * @param {string} endpoint - Path, e.g. '/rest/v1/profiles'
 * @param {object} options - fetch options (method, headers, body)
 */
async function supabaseFetch(endpoint, options = {}) {
  const url = `${SUPABASE_URL}${endpoint}`;
  const headers = {
    'apikey': SERVICE_KEY,
    'Authorization': `Bearer ${SERVICE_KEY}`,
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  let data = null;
  if (contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const errorMsg = typeof data === 'object' && data.message ? data.message : String(data);
    const err = new Error(errorMsg);
    err.status = response.status;
    err.details = data;
    throw err;
  }

  return data;
}

module.exports = {
  supabaseFetch,
};

````

#### FILE: `backend/src/services/storage.js`
- **Ukuran**: 5,186 bytes | **Baris**: 175 | **Git**: `tracked` | **SHA-256**: `47540ae980ccca81f8874e97ab8ea67e6801123c8723dc6178c69fa8b58253b2` | **Status**: Verbatim utuh (tanpa secret)

````javascript
/**
 * SnapBox Backend — Local Storage Service
 * Manages saving, validating, reading, and deleting photo files
 * in Docker persistent storage (/app/uploads).
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const UPLOADS_DIR = process.env.STORAGE_PATH || path.join(__dirname, '../../uploads');
const PHOTOS_DIR = path.join(UPLOADS_DIR, 'photos');
const STRIPS_DIR = path.join(UPLOADS_DIR, 'strips');

// Ensure directories exist on startup
try {
  fs.mkdirSync(PHOTOS_DIR, { recursive: true });
  fs.mkdirSync(STRIPS_DIR, { recursive: true });
  console.log(`[Storage] Persistent storage initialized at: ${UPLOADS_DIR}`);
} catch (err) {
  console.error('[Storage] Error initializing storage directories:', err);
}

/**
 * Validates and parses a base64 data URL
 * @param {string} dataUrl - e.g. "data:image/jpeg;base64,..."
 * @returns {{ buffer: Buffer, mimeType: string, extension: string, sizeBytes: number }}
 */
function parseBase64Image(dataUrl) {
  if (!dataUrl || typeof dataUrl !== 'string') {
    throw new Error('Data gambar tidak valid atau kosong.');
  }

  const matches = dataUrl.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
  if (!matches) {
    throw new Error('Format dataURL gambar tidak dikenali. Format yang didukung: JPEG atau PNG.');
  }

  const mimeType = matches[1].toLowerCase();
  const base64Data = matches[2];

  let extension = 'jpg';
  if (mimeType === 'image/png') {
    extension = 'png';
  } else if (mimeType === 'image/jpeg' || mimeType === 'image/jpg') {
    extension = 'jpg';
  } else {
    throw new Error(`Tipe gambar ${mimeType} tidak didukung. Hanya JPEG dan PNG yang diizinkan.`);
  }

  const buffer = Buffer.from(base64Data, 'base64');
  const sizeBytes = buffer.length;

  // Max 15MB per individual photo
  const MAX_BYTES = 15 * 1024 * 1024;
  if (sizeBytes > MAX_BYTES) {
    throw new Error('Ukuran file gambar melebihi batas maksimum 15MB.');
  }

  return { buffer, mimeType, extension, sizeBytes };
}

/**
 * Saves an image to local filesystem
 * @param {string} dataUrl - base64 data URL
 * @param {'photo'|'strip'} type - subfolder target
 * @param {string} prefix - filename prefix, e.g. "orig" | "edit" | "strip"
 * @param {string} sessionId - session UUID
 * @param {number|string} seq - sequence number
 * @returns {Promise<{ filename: string, filepath: string, mimeType: string, sizeBytes: number }>}
 */
async function saveImageFile(dataUrl, type, prefix, sessionId, seq = '') {
  const { buffer, mimeType, extension, sizeBytes } = parseBase64Image(dataUrl);

  const randomHash = crypto.randomBytes(4).toString('hex');
  const seqStr = seq !== '' ? `_${seq}` : '';
  const filename = `${prefix}_${sessionId.slice(0, 8)}${seqStr}_${randomHash}.${extension}`;

  const targetDir = type === 'strip' ? STRIPS_DIR : PHOTOS_DIR;
  const fullPath = path.join(targetDir, filename);

  // Relative path stored in database
  const relPath = type === 'strip' ? `strips/${filename}` : `photos/${filename}`;

  await fs.promises.writeFile(fullPath, buffer);

  return {
    filename,
    filepath: relPath,
    mimeType,
    sizeBytes,
    fullPath,
  };
}

/**
 * Resolves safe absolute path on disk preventing directory traversal
 * @param {string} relPath - relative path stored in database, e.g. "photos/xxx.jpg"
 * @returns {string|null} safe absolute path or null if invalid
 */
function getSafeAbsolutePath(relPath) {
  if (!relPath || typeof relPath !== 'string') return null;

  // Prevent directory traversal
  const safeRelPath = path.normalize(relPath).replace(/^(\.\.[\/\\])+/, '');
  const absolutePath = path.join(UPLOADS_DIR, safeRelPath);

  // Must reside inside UPLOADS_DIR
  if (!absolutePath.startsWith(path.resolve(UPLOADS_DIR))) {
    return null;
  }

  return absolutePath;
}

/**
 * Deletes a file safely
 * @param {string} relPath - relative path e.g. "photos/abc.jpg"
 */
async function deleteImageFile(relPath) {
  const fullPath = getSafeAbsolutePath(relPath);
  if (!fullPath) return;

  try {
    if (fs.existsSync(fullPath)) {
      await fs.promises.unlink(fullPath);
    }
  } catch (err) {
    console.warn(`[Storage] Failed to delete file ${fullPath}:`, err.message);
  }
}

/**
 * Calculate total storage size in bytes
 */
async function getStorageStats() {
  let totalBytes = 0;
  let fileCount = 0;

  async function scanDir(dir) {
    try {
      if (!fs.existsSync(dir)) return;
      const entries = await fs.promises.readdir(dir, { withFileTypes: true });
      for (const entry of entries) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          await scanDir(full);
        } else if (entry.isFile()) {
          const stat = await fs.promises.stat(full);
          totalBytes += stat.size;
          fileCount++;
        }
      }
    } catch (e) {
      console.warn('[Storage] Error scanning directory:', e.message);
    }
  }

  await scanDir(PHOTOS_DIR);
  await scanDir(STRIPS_DIR);

  return { totalBytes, fileCount };
}

module.exports = {
  UPLOADS_DIR,
  PHOTOS_DIR,
  STRIPS_DIR,
  parseBase64Image,
  saveImageFile,
  getSafeAbsolutePath,
  deleteImageFile,
  getStorageStats,
};

````

#### FILE: `backend/src/services/n8nService.js`
- **Ukuran**: 2,603 bytes | **Baris**: 80 | **Git**: `tracked` | **SHA-256**: `2e6eda44ea8d34549f06d293a31869e624fc761b9454707650dfd9f4ef23a92e` | **Status**: Verbatim utuh (tanpa secret)

````javascript
/**
 * SnapBox — n8n Webhook Service
 * Sends non-blocking event notifications to n8n after successful photo session saves.
 * Failure of this service must NEVER break the photo save flow.
 */

const DEFAULT_N8N_WEBHOOK_URL = 'http://n8n:5678/webhook/snapbox-photo-saved';
const N8N_TIMEOUT_MS = 5000;

/**
 * Returns the configured n8n webhook URL dynamically.
 */
function getWebhookUrl() {
  return process.env.N8N_WEBHOOK_URL || DEFAULT_N8N_WEBHOOK_URL;
}

/**
 * Sends a photo_saved event to the n8n webhook (non-blocking, fire-and-forget).
 * Payload contains only non-sensitive metadata — no photos, no JWT, no passwords.
 *
 * @param {Object} payload
 * @param {string} payload.session_id    - UUID of the saved session
 * @param {string} payload.session_code  - Human-readable session code
 * @param {string} payload.user_id       - UUID of the session owner
 * @param {number} payload.photo_count   - Number of original photos captured
 * @param {boolean} payload.strip_saved  - Whether the photo strip was persisted
 * @param {string} payload.created_at    - ISO 8601 timestamp from the database
 */
async function sendPhotoSavedEvent(payload) {
  let timer;
  try {
    if (!payload || typeof payload !== 'object') {
      console.warn('[n8n] Invalid payload provided to sendPhotoSavedEvent');
      return;
    }

    const controller = new AbortController();
    timer = setTimeout(() => controller.abort(), N8N_TIMEOUT_MS);

    const eventBody = {
      event: 'photo_saved',
      source: 'snapbox',
      session_id: payload.session_id,
      session_code: payload.session_code,
      user_id: payload.user_id,
      photo_count: payload.photo_count,
      strip_saved: payload.strip_saved,
      created_at: payload.created_at,
    };

    const webhookUrl = getWebhookUrl();

    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(eventBody),
      signal: controller.signal,
    });

    console.log(
      `[n8n] Event photo_saved sent → HTTP ${response.status} (session: ${payload.session_code || 'unknown'})`
    );
  } catch (err) {
    if (err.name === 'AbortError') {
      console.warn(
        `[n8n] Event delivery timed out after ${N8N_TIMEOUT_MS}ms (non-blocking, session: ${payload?.session_code || 'unknown'})`
      );
    } else {
      console.warn(`[n8n] Event delivery failed (non-blocking): ${err.message}`);
    }
  } finally {
    if (timer) clearTimeout(timer);
  }
}

module.exports = {
  sendPhotoSavedEvent,
  getWebhookUrl,
  DEFAULT_N8N_WEBHOOK_URL,
};
````

### 7.4 Frontend Configuration & Application Entrypoints (React + Vite)

#### FILE: `frontend/.dockerignore`
- **Ukuran**: 45 bytes | **Baris**: 6 | **Git**: `tracked` | **SHA-256**: `ec59826b248d6d5388208e9cf6415b6cab43c87db2b4e93c7b256c328284a27a` | **Status**: Verbatim utuh (tanpa secret)

````gitignore
node_modules
npm-debug.log*
dist/
.env
.git

````

#### FILE: `frontend/Dockerfile`
- **Ukuran**: 557 bytes | **Baris**: 26 | **Git**: `tracked` | **SHA-256**: `d4d062c98d076d6d1fd80cea516c344e0bfc7a45437c20ab312525b02e8b07fc` | **Status**: Verbatim utuh (tanpa secret)

````dockerfile
# syntax=docker/dockerfile:1

FROM node:20-alpine

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

WORKDIR /app

# Copy dependency manifest first (Docker layer caching)
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code (index.html, src/, public/ etc.)
COPY . .

EXPOSE 5173

ENTRYPOINT ["/usr/bin/dumb-init", "--"]

# --host 0.0.0.0 is REQUIRED — without it Vite only listens on localhost
# inside the container and Docker cannot expose the port to your machine.
CMD ["npm", "run", "dev"]

````

#### FILE: `frontend/index.html`
- **Ukuran**: 295 bytes | **Baris**: 13 | **Git**: `tracked` | **SHA-256**: `76fb63a326d93707413773eedfd4f41ba2c6e5268822136fb15c0ed5c33d263f` | **Status**: Verbatim utuh (tanpa secret)

````html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>SnapBox</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>

````

#### FILE: `frontend/package.json`
- **Ukuran**: 478 bytes | **Baris**: 23 | **Git**: `tracked` | **SHA-256**: `94622d0c6f014ee21b2309cc0cee73a160d740388d31ab7063ce86c7e65e28ed` | **Status**: Verbatim utuh (tanpa secret)

````json
{
  "name": "snapbox-frontend",
  "version": "1.0.0",
  "description": "SnapBox Photobooth — React Frontend (Phase 1 Stub)",
  "type": "module",
  "scripts": {
    "dev": "vite --host 0.0.0.0 --port 5173",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.1",
    "vite": "^5.4.2"
  },
  "engines": {
    "node": ">=20.0.0"
  }
}

````

#### FILE: `frontend/vite.config.js`
- **Ukuran**: 778 bytes | **Baris**: 31 | **Git**: `tracked` | **SHA-256**: `0382e29cf87aa64450f3471d1ebfbbcdf13d4c225cf42891efcd9e949ee0f497` | **Status**: Verbatim utuh (tanpa secret)

````javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],

  server: {
    // Listen on all network interfaces — required for Docker port mapping
    host: '0.0.0.0',
    port: 5173,

    // Required for file-change detection inside Docker on Windows (WSL2)
    // Without this, the Vite watcher won't detect file saves.
    watch: {
      usePolling: true,
      interval: 1000,
    },

    // Proxy /api/* requests to our Express backend
    // Inside Docker, 'backend' is the service name (Docker DNS resolves it)
    proxy: {
      '/api': {
        target: 'http://backend:3001',
        changeOrigin: true,
        rewrite: (path) => path,
      },
    },
  },
});

````

#### FILE: `frontend/src/main.jsx`
- **Ukuran**: 333 bytes | **Baris**: 14 | **Git**: `tracked` | **SHA-256**: `1b849698957f9613aa82db296a581e9e38d7acf2f30d15228d3a504e8bb0827e` | **Status**: Verbatim utuh (tanpa secret)

````jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthProvider } from './context/AuthContext.jsx';
import App from './App.jsx';
import './theme.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>
);

````

#### FILE: `frontend/src/App.jsx`
- **Ukuran**: 4,801 bytes | **Baris**: 145 | **Git**: `tracked` | **SHA-256**: `336e4a5a0760d801758c9d90c05597616b3c8c72ebcb667fc28eeca3759731eb` | **Status**: Verbatim utuh (tanpa secret)

````jsx
/**
 * SnapBox — App.jsx
 * Phase 2: Client-side router with Authentication & RBAC
 *
 * Routes (no external router lib — uses window.location + history API):
 *   /            → redirect based on auth state
 *   /login       → LoginPage
 *   /register    → RegisterPage
 *   /dashboard   → ProtectedRoute → UserDashboard
 *   /admin       → ProtectedRoute(admin) → AdminDashboard
 *   /camera      → ProtectedRoute → PhotoboothPage
 *   /gallery     → ProtectedRoute → GalleryPage
 */

import { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import PhotoboothPage from './pages/PhotoboothPage';
import GalleryPage from './pages/GalleryPage';

// ─── Simple client-side router ────────────────────────────────────────────────

function getPath() {
  return window.location.pathname || '/';
}

function navigate(path) {
  window.history.pushState(null, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

// ─── Root redirect based on auth state ───────────────────────────────────────

function RootRedirect() {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated) {
      navigate('/login');
    } else if (isAdmin) {
      navigate('/admin');
    } else {
      navigate('/dashboard');
    }
  }, [isAuthenticated, isAdmin, loading]);

  return (
    <div className="sb-loading-screen">
      <div className="sb-spinner" />
      <div className="sb-loading-text">Memuat…</div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [path, setPath] = useState(getPath);

  // Listen for browser back/forward and programmatic navigate()
  useEffect(() => {
    const onPop = () => setPath(getPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Determine whether to show the Navbar (hide on login/register)
  const hideNavbar = path === '/login' || path === '/register';

  return (
    <div
      className={path === '/camera' ? 'theme-dark' : ''}
      style={{ minHeight: '100vh', backgroundColor: 'var(--canvas)' }}
    >
      {!hideNavbar && <Navbar navigate={navigate} currentPath={path} />}

      {path === '/' && <RootRedirect />}

      {path === '/login' && (
        <LoginPage navigate={navigate} />
      )}

      {path === '/register' && (
        <RegisterPage navigate={navigate} />
      )}

      {path === '/dashboard' && (
        <ProtectedRoute navigate={navigate}>
          <UserDashboard navigate={navigate} />
        </ProtectedRoute>
      )}

      {path === '/admin' && (
        <ProtectedRoute navigate={navigate} requiredRole="admin">
          <AdminDashboard navigate={navigate} />
        </ProtectedRoute>
      )}

      {path === '/camera' && (
        <ProtectedRoute navigate={navigate}>
          <PhotoboothPage navigate={navigate} />
        </ProtectedRoute>
      )}

      {path === '/gallery' && (
        <ProtectedRoute navigate={navigate}>
          <GalleryPage navigate={navigate} />
        </ProtectedRoute>
      )}

      {/* 404 — unknown routes */}
      {!['/', '/login', '/register', '/dashboard', '/admin', '/camera', '/gallery'].includes(path) && (
        <NotFound navigate={navigate} />
      )}
    </div>
  );
}

// ─── 404 Page ─────────────────────────────────────────────────────────────────

function NotFound({ navigate }) {
  return (
    <div className="sb-not-found-screen">
      <div className="sb-not-found-card">
        <h1 className="sb-not-found-title">Halaman tidak ditemukan</h1>
        <p className="sb-not-found-desc">
          Halaman yang Anda tuju tidak tersedia atau telah dipindahkan.
        </p>
        <button
          type="button"
          className="sb-not-found-btn"
          onClick={() => navigate('/dashboard')}
        >
          Kembali ke dashboard
        </button>
      </div>
    </div>
  );
}
````

### 7.5 Frontend Auth Context, API Services & DIP Algorithms

#### FILE: `frontend/src/context/AuthContext.jsx`
- **Ukuran**: 3,797 bytes | **Baris**: 148 | **Git**: `tracked` | **SHA-256**: `2f17b9919762bea19e59c38816a09034a7621b4b1a02d1b8462fe1d8a031e70e` | **Status**: Verbatim utuh (tanpa secret)

````jsx
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  getStoredSession,
  loginUser,
  registerUser,
  logoutUser,
  fetchMyProfile,
} from '../services/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on app load / refresh
  const initAuth = useCallback(async () => {
    setLoading(true);
    const session = getStoredSession();

    if (session?.access_token) {
      setToken(session.access_token);
      setRole(session.role || 'user');

      try {
        // Verify with backend and fetch freshest profile
        const profile = await fetchMyProfile(session.access_token);
        setUser({
          id: profile.id,
          email: profile.email,
          fullName: profile.full_name || '',
          role: profile.role,
        });
        setRole(profile.role);
      } catch (err) {
        console.warn('Session verification fallback to stored session:', err.message);
        // Fallback to stored token info if backend is briefly slow
        setUser({
          id: session.user?.id || session.decoded?.sub,
          email: session.user?.email || session.decoded?.email,
          fullName: session.user?.user_metadata?.full_name || '',
          role: session.role || 'user',
        });
      }
    } else {
      setUser(null);
      setRole(null);
      setToken(null);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  // Login handler
  const login = async (email, password) => {
    const session = await loginUser({ email, password });
    setToken(session.access_token);
    setRole(session.role);

    // Fetch full profile from backend
    try {
      const profile = await fetchMyProfile(session.access_token);
      setUser({
        id: profile.id,
        email: profile.email,
        fullName: profile.full_name || '',
        role: profile.role,
      });
      setRole(profile.role);
      return { success: true, role: profile.role };
    } catch (err) {
      setUser({
        id: session.user?.id,
        email: session.user?.email,
        fullName: session.user?.user_metadata?.full_name || '',
        role: session.role,
      });
      return { success: true, role: session.role };
    }
  };

  // Register handler
  const register = async (email, password, fullName) => {
    await registerUser({ email, password, fullName });
    // After successful signup, immediately log the user in
    return await login(email, password);
  };

  // Logout handler
  const logout = async () => {
    await logoutUser();
    setUser(null);
    setRole(null);
    setToken(null);
  };

  // Re-fetch profile
  const refreshProfile = async () => {
    if (token) {
      try {
        const profile = await fetchMyProfile(token);
        setUser({
          id: profile.id,
          email: profile.email,
          fullName: profile.full_name || '',
          role: profile.role,
        });
        setRole(profile.role);
      } catch (err) {
        console.error('Failed to refresh profile:', err);
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        token,
        loading,
        isAuthenticated: !!user,
        isAdmin: role === 'admin',
        login,
        register,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

````

#### FILE: `frontend/src/services/auth.js`
- **Ukuran**: 9,619 bytes | **Baris**: 380 | **Git**: `tracked` | **SHA-256**: `bd237ed0213eb3ec84fa8c30df1e966bc6f262cb0b2af958154131d4b5a081b1` | **Status**: **REDACTED (1 item disensor — lihat Bagian 4.3)**

````javascript
/**
 * SnapBox Frontend — Supabase Auth & Backend API Client
 * Manages user sessions, JWT decoding, login, signup, and backend calls
 */

const SUPABASE_AUTH_URL = 'http://localhost:8000/auth/v1';
const BACKEND_API_URL = 'http://localhost:3001/api';
const ANON_KEY = '[REDACTED_JWT_TOKEN]';
const STORAGE_KEY = 'snapbox_session';

/**
 * Decode JWT payload safely in browser
 */
export function decodeJwt(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (err) {
    return null;
  }
}

/**
 * Save session to localStorage
 */
export function saveSession(session) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

/**
 * Get stored session from localStorage
 */
export function getStoredSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (!session || !session.access_token) return null;

    // Check if access token is expired
    const decoded = decodeJwt(session.access_token);
    if (!decoded || (decoded.exp && Date.now() >= decoded.exp * 1000)) {
      clearSession();
      return null;
    }

    return { ...session, decoded };
  } catch (err) {
    clearSession();
    return null;
  }
}

/**
 * Clear stored session
 */
export function clearSession() {
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Translates Supabase Auth technical error messages to Indonesian
 */
function translateAuthError(errData) {
  const msg = (errData?.error_description || errData?.msg || errData?.message || '').toLowerCase();

  if (msg.includes('invalid login credentials') || msg.includes('invalid_grant')) {
    return 'Email atau password yang Anda masukkan salah.';
  }
  if (msg.includes('user already registered') || msg.includes('already exists')) {
    return 'Email ini sudah terdaftar. Silakan login atau gunakan email lain.';
  }
  if (msg.includes('password should be at least')) {
    return 'Password terlalu pendek. Minimal harus 6 karakter.';
  }
  if (msg.includes('email not confirmed')) {
    return 'Email belum dikonfirmasi. Hubungi admin untuk aktivasi.';
  }
  if (msg.includes('networkerror') || msg.includes('failed to fetch')) {
    return 'Gagal terhubung ke server autentikasi. Pastikan container Docker aktif.';
  }
  return errData?.error_description || errData?.message || 'Terjadi kesalahan pada server autentikasi.';
}

/**
 * Register a new user
 */
export async function registerUser({ email, password, fullName }) {
  try {
    const res = await fetch(`${SUPABASE_AUTH_URL}/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': ANON_KEY,
      },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        password: password,
        data: {
          full_name: fullName.trim(),
        },
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(translateAuthError(data));
    }

    return data;
  } catch (err) {
    throw new Error(err.message || 'Registrasi gagal.');
  }
}

/**
 * Login user
 */
export async function loginUser({ email, password }) {
  try {
    const res = await fetch(`${SUPABASE_AUTH_URL}/token?grant_type=password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': ANON_KEY,
      },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        password: password,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(translateAuthError(data));
    }

    const decoded = decodeJwt(data.access_token);
    const session = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_in: data.expires_in,
      user: data.user,
      role: decoded?.user_role || 'user',
      decoded,
    };

    saveSession(session);
    return session;
  } catch (err) {
    throw new Error(err.message || 'Login gagal.');
  }
}

/**
 * Logout user
 */
export async function logoutUser() {
  const session = getStoredSession();
  if (session?.access_token) {
    try {
      await fetch(`${SUPABASE_AUTH_URL}/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': ANON_KEY,
          'Authorization': `Bearer ${session.access_token}`,
        },
      });
    } catch (err) {
      // Ignore network errors during logout
    }
  }
  clearSession();
}

/**
 * Fetch current user profile from Express backend
 */
export async function fetchMyProfile(accessToken) {
  const res = await fetch(`${BACKEND_API_URL}/auth/me`, {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Gagal memuat profil pengguna.');
  }
  return data.data;
}

/**
 * Update current user profile
 */
export async function updateMyProfile(accessToken, { fullName }) {
  const res = await fetch(`${BACKEND_API_URL}/auth/profile`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ full_name: fullName }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Gagal memperbarui profil.');
  }
  return data.data;
}

/**
 * Admin: Fetch all users
 */
export async function fetchAdminUsers(accessToken) {
  const res = await fetch(`${BACKEND_API_URL}/admin/users`, {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Gagal memuat daftar pengguna.');
  }
  return data.data;
}

/**
 * Admin: Update user role
 */
export async function updateAdminUserRole(accessToken, userId, newRole) {
  const res = await fetch(`${BACKEND_API_URL}/admin/users/${userId}/role`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ role: newRole }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Gagal mengubah role pengguna.');
  }
  return data.data;
}

/**
 * Admin: Fetch stats
 */
export async function fetchAdminStats(accessToken) {
  const res = await fetch(`${BACKEND_API_URL}/admin/stats`, {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Gagal memuat statistik admin.');
  }
  return data.data;
}

/**
 * Photos: Save photobooth session
 */
export async function savePhotoSession(accessToken, sessionData) {
  const res = await fetch(`${BACKEND_API_URL}/photos/sessions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`,
    },
    body: JSON.stringify(sessionData),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Gagal menyimpan sesi photobooth ke database.');
  }
  return data.data;
}

/**
 * Photos: Fetch user photobooth sessions
 */
export async function fetchUserSessions(accessToken) {
  const res = await fetch(`${BACKEND_API_URL}/photos/sessions`, {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Gagal memuat daftar galeri foto.');
  }
  return data.data;
}

/**
 * Photos: Fetch single session detail
 */
export async function fetchSessionDetail(accessToken, sessionId) {
  const res = await fetch(`${BACKEND_API_URL}/photos/sessions/${sessionId}`, {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Gagal memuat detail sesi foto.');
  }
  return data.data;
}

/**
 * Photos: Delete a session and its files
 */
export async function deleteUserSession(accessToken, sessionId) {
  const res = await fetch(`${BACKEND_API_URL}/photos/sessions/${sessionId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Gagal menghapus sesi foto.');
  }
  return data;
}

/**
 * Admin: Fetch all sessions across users
 */
export async function fetchAdminSessions(accessToken) {
  const res = await fetch(`${BACKEND_API_URL}/admin/sessions`, {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Gagal memuat daftar sesi untuk admin.');
  }
  return data.data;
}

/**
 * Admin: Fetch session detail
 */
export async function fetchAdminSessionDetail(accessToken, sessionId) {
  const res = await fetch(`${BACKEND_API_URL}/admin/sessions/${sessionId}`, {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Gagal memuat detail sesi admin.');
  }
  return data.data;
}

````

#### FILE: `frontend/src/utils/dipAlgorithms.js`
- **Ukuran**: 8,217 bytes | **Baris**: 300 | **Git**: `tracked` | **SHA-256**: `4f9adffa28dc22b2c755b83b83f9d6cfbed3702e31a8de86958b068d1db8cec2` | **Status**: Verbatim utuh (tanpa secret)

````javascript
/**
 * SnapBox — Digital Image Processing (DIP) Algorithms
 * Pure pixel-level canvas image manipulation functions.
 * Operates directly on ImageData pixel arrays (RGBA buffer).
 */

/**
 * Clamp value between min and max
 */
export function clamp(val, min = 0, max = 255) {
  return Math.max(min, Math.min(max, Math.round(val)));
}

/**
 * Grayscale Conversion
 * Uses standard ITU-R BT.601 luminance weights: Y = 0.299R + 0.587G + 0.114B
 * @param {ImageData} imageData 
 */
export function applyGrayscale(imageData) {
  const data = imageData.data;
  const len = data.length;
  for (let i = 0; i < len; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const gray = 0.299 * r + 0.587 * g + 0.114 * b;
    data[i] = gray;
    data[i + 1] = gray;
    data[i + 2] = gray;
  }
  return imageData;
}

/**
 * Thresholding (Binarization)
 * Converts pixels to 0 (black) or 255 (white) based on threshold value (0-255).
 * @param {ImageData} imageData 
 * @param {number} threshold - Threshold cut-off value (default: 128)
 */
export function applyThreshold(imageData, threshold = 128) {
  const data = imageData.data;
  const len = data.length;
  const t = clamp(threshold, 0, 255);

  for (let i = 0; i < len; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const gray = 0.299 * r + 0.587 * g + 0.114 * b;
    const val = gray >= t ? 255 : 0;
    data[i] = val;
    data[i + 1] = val;
    data[i + 2] = val;
  }
  return imageData;
}

/**
 * Brightness Adjustment
 * Adds/subtracts intensity offset [-100, 100] to RGB channels.
 * @param {ImageData} imageData 
 * @param {number} brightness - Offset between -100 and 100
 */
export function applyBrightness(imageData, brightness = 0) {
  if (brightness === 0) return imageData;
  const data = imageData.data;
  const len = data.length;
  const b = brightness;

  for (let i = 0; i < len; i += 4) {
    data[i] = clamp(data[i] + b);
    data[i + 1] = clamp(data[i + 1] + b);
    data[i + 2] = clamp(data[i + 2] + b);
  }
  return imageData;
}

/**
 * Contrast Adjustment
 * Uses standard contrast scaling formula:
 * Factor F = 259 * (C + 255) / (255 * (259 - C))
 * P' = F * (P - 128) + 128
 * @param {ImageData} imageData 
 * @param {number} contrast - Contrast value between -100 and 100
 */
export function applyContrast(imageData, contrast = 0) {
  if (contrast === 0) return imageData;
  const data = imageData.data;
  const len = data.length;
  const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));

  for (let i = 0; i < len; i += 4) {
    data[i] = clamp(factor * (data[i] - 128) + 128);
    data[i + 1] = clamp(factor * (data[i + 1] - 128) + 128);
    data[i + 2] = clamp(factor * (data[i + 2] - 128) + 128);
  }
  return imageData;
}

/**
 * Histogram Equalization
 * Stretches contrast evenly using Cumulative Distribution Function (CDF).
 * Equalizes luminance channel while preserving color ratios.
 * @param {ImageData} imageData 
 */
export function applyHistogramEqualization(imageData) {
  const data = imageData.data;
  const numPixels = data.length / 4;

  // 1. Calculate luminance histogram (256 bins)
  const hist = new Uint32Array(256);
  const lum = new Uint8Array(numPixels);

  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    const y = clamp(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
    lum[p] = y;
    hist[y]++;
  }

  // 2. Compute CDF (Cumulative Distribution Function)
  const cdf = new Uint32Array(256);
  cdf[0] = hist[0];
  for (let i = 1; i < 256; i++) {
    cdf[i] = cdf[i - 1] + hist[i];
  }

  // 3. Find minimum non-zero CDF value
  let cdfMin = 0;
  for (let i = 0; i < 256; i++) {
    if (cdf[i] > 0) {
      cdfMin = cdf[i];
      break;
    }
  }

  // 4. Build equalization lookup table (LUT)
  const lut = new Uint8Array(256);
  const denom = numPixels - cdfMin;
  if (denom > 0) {
    for (let i = 0; i < 256; i++) {
      lut[i] = clamp(Math.round(((cdf[i] - cdfMin) / denom) * 255));
    }
  } else {
    for (let i = 0; i < 256; i++) lut[i] = i;
  }

  // 5. Apply equalized luminance back to pixels
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    const origY = lum[p];
    const newY = lut[origY];

    if (origY === 0) {
      data[i] = newY;
      data[i + 1] = newY;
      data[i + 2] = newY;
    } else {
      const ratio = newY / origY;
      data[i] = clamp(data[i] * ratio);
      data[i + 1] = clamp(data[i + 1] * ratio);
      data[i + 2] = clamp(data[i + 2] * ratio);
    }
  }

  return imageData;
}

/**
 * Sobel Edge Detection
 * Computes gradient approximation using 3x3 kernels for horizontal (Gx) and vertical (Gy).
 * Gx = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]
 * Gy = [[-1, -2, -1], [ 0,  0,  0], [ 1,  2,  1]]
 * Magnitude G = sqrt(Gx^2 + Gy^2)
 * @param {ImageData} imageData 
 */
export function applySobelEdgeDetection(imageData) {
  const width = imageData.width;
  const height = imageData.height;
  const data = imageData.data;

  // Convert input to a single-channel grayscale buffer for faster convolution
  const gray = new Uint8Array(width * height);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    gray[p] = clamp(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
  }

  const output = new Uint8Array(width * height);

  // Apply 3x3 Sobel kernels
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;

      // 3x3 Neighborhood
      const p00 = gray[idx - width - 1];
      const p01 = gray[idx - width];
      const p02 = gray[idx - width + 1];

      const p10 = gray[idx - 1];
      const p12 = gray[idx + 1];

      const p20 = gray[idx + width - 1];
      const p21 = gray[idx + width];
      const p22 = gray[idx + width + 1];

      // Horizontal gradient Gx
      const gx = -p00 + p02 - 2 * p10 + 2 * p12 - p20 + p22;

      // Vertical gradient Gy
      const gy = -p00 - 2 * p01 - p02 + p20 + 2 * p21 + p22;

      // Gradient magnitude
      const mag = Math.sqrt(gx * gx + gy * gy);
      output[idx] = clamp(mag);
    }
  }

  // Write edge map back to RGBA
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    const val = output[p];
    data[i] = val;
    data[i + 1] = val;
    data[i + 2] = val;
  }

  return imageData;
}

/**
 * Master Pipeline Processor
 * Applies all active settings in proper DIP sequence from original image.
 * Sequence:
 *   1. Brightness & Contrast
 *   2. Histogram Equalization (if enabled)
 *   3. Grayscale (if enabled)
 *   4. Thresholding (if enabled)
 *   5. Sobel Edge Detection (if enabled)
 * 
 * @param {HTMLImageElement|HTMLCanvasElement} sourceImage - The pristine original image source
 * @param {object} settings - Active filter parameters
 * @returns {string} Processed image as dataURL
 */
export function processImageToDataUrl(sourceImage, settings = {}) {
  const {
    brightness = 0,
    contrast = 0,
    grayscale = false,
    threshold = null,
    histogramEq = false,
    sobel = false,
  } = settings;

  const width = sourceImage.naturalWidth || sourceImage.width || 800;
  const height = sourceImage.naturalHeight || sourceImage.height || 600;

  // Create isolated offscreen canvas
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Draw clean source image
  ctx.drawImage(sourceImage, 0, 0, width, height);

  // Extract raw pixel data
  let imageData = ctx.getImageData(0, 0, width, height);

  // 1. Brightness & Contrast
  if (brightness !== 0) {
    applyBrightness(imageData, brightness);
  }
  if (contrast !== 0) {
    applyContrast(imageData, contrast);
  }

  // 2. Histogram Equalization
  if (histogramEq) {
    applyHistogramEqualization(imageData);
  }

  // 3. Grayscale
  if (grayscale) {
    applyGrayscale(imageData);
  }

  // 4. Thresholding
  if (threshold !== null && threshold !== undefined) {
    applyThreshold(imageData, threshold);
  }

  // 5. Sobel Edge Detection
  if (sobel) {
    applySobelEdgeDetection(imageData);
  }

  // Put modified pixels back to canvas
  ctx.putImageData(imageData, 0, 0);

  return canvas.toDataURL('image/jpeg', 0.95);
}

````

### 7.6 Frontend UI Components

#### FILE: `frontend/src/components/Icon.jsx`
- **Ukuran**: 8,483 bytes | **Baris**: 276 | **Git**: `tracked` | **SHA-256**: `fad20e920a984715245fbfbf9465d01cf6f46ac77a7b05653ecbb97e1a27e002` | **Status**: Verbatim utuh (tanpa secret)

````jsx
/**
 * SnapBox — Icon Component
 * Minimalist inline SVG icons (stroke: 1.5, stroke="currentColor", fill="none").
 * No external icon library dependencies.
 */

export default function Icon({
  name,
  size = 20,
  strokeWidth = 1.5,
  title,
  className = '',
  style,
  ...props
}) {
  const iconProps = {
    xmlns: 'http://www.w3.org/2000/svg',
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className: `sb-icon ${className}`.trim(),
    style: { display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, ...style },
    'aria-hidden': title ? undefined : 'true',
    role: title ? 'img' : undefined,
    ...props,
  };

  const renderPath = () => {
    switch (name) {
      case 'camera':
        return (
          <>
            <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
            <circle cx="12" cy="13" r="3" />
          </>
        );
      case 'home':
        return (
          <>
            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </>
        );
      case 'image':
        return (
          <>
            <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
            <circle cx="9" cy="9" r="2" />
            <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
          </>
        );
      case 'shield':
        return (
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        );
      case 'mail':
        return (
          <>
            <rect width="20" height="16" x="2" y="4" rx="2" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
          </>
        );
      case 'lock':
        return (
          <>
            <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </>
        );
      case 'eye':
        return (
          <>
            <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
            <circle cx="12" cy="12" r="3" />
          </>
        );
      case 'eye-off':
        return (
          <>
            <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
            <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
            <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
            <line x1="2" x2="22" y1="2" y2="22" />
          </>
        );
      case 'alert':
        return (
          <>
            <circle cx="12" cy="12" r="10" />
            <line x1="12" x2="12" y1="8" y2="12" />
            <line x1="12" x2="12.01" y1="16" y2="16" />
          </>
        );
      case 'logout':
        return (
          <>
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" x2="9" y1="12" y2="12" />
          </>
        );
      case 'user':
        return (
          <>
            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </>
        );
      case 'arrow-right':
        return (
          <>
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
          </>
        );
      case 'check':
        return (
          <polyline points="20 6 9 17 4 12" />
        );
      case 'x':
        return (
          <>
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </>
        );
      case 'refresh':
        return (
          <>
            <polyline points="23 4 23 10 17 10" />
            <polyline points="1 20 1 14 7 14" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
          </>
        );
      case 'timer':
        return (
          <>
            <line x1="10" x2="14" y1="2" y2="2" />
            <line x1="12" x2="12" y1="14" y2="8" />
            <circle cx="12" cy="14" r="8" />
          </>
        );
      case 'sliders':
        return (
          <>
            <line x1="4" y1="21" x2="4" y2="14" />
            <line x1="4" y1="10" x2="4" y2="3" />
            <line x1="12" y1="21" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12" y2="3" />
            <line x1="20" y1="21" x2="20" y2="16" />
            <line x1="20" y1="12" x2="20" y2="3" />
            <line x1="1" y1="14" x2="7" y2="14" />
            <line x1="9" y1="8" x2="15" y2="8" />
            <line x1="17" y1="16" x2="23" y2="16" />
          </>
        );
      case 'layout':
        return (
          <>
            <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
            <line x1="3" y1="9" x2="21" y2="9" />
            <line x1="9" y1="21" x2="9" y2="9" />
          </>
        );
      case 'grid':
        return (
          <>
            <rect width="7" height="7" x="3" y="3" rx="1" />
            <rect width="7" height="7" x="14" y="3" rx="1" />
            <rect width="7" height="7" x="14" y="14" rx="1" />
            <rect width="7" height="7" x="3" y="14" rx="1" />
          </>
        );
      case 'palette':
        return (
          <>
            <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
            <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
            <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
            <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
            <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.563-2.512 5.563-5.563C22 6.5 17.5 2 12 2Z" />
          </>
        );
      case 'type':
        return (
          <>
            <polyline points="4 7 4 4 20 4 20 7" />
            <line x1="9" y1="20" x2="15" y2="20" />
            <line x1="12" y1="4" x2="12" y2="20" />
          </>
        );
      case 'sparkle':
        return (
          <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
        );
      case 'heart':
        return (
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        );
      case 'download':
        return (
          <>
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </>
        );
      case 'save':
        return (
          <>
            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
            <polyline points="17 21 17 13 7 13 7 21" />
            <polyline points="7 3 7 8 15 8" />
          </>
        );
      case 'trash':
        return (
          <>
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            <path d="M10 11v6" />
            <path d="M14 11v6" />
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
          </>
        );
      case 'search':
        return (
          <>
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </>
        );
      case 'users':
        return (
          <>
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </>
        );
      case 'film':
        return (
          <>
            <rect width="18" height="18" x="3" y="3" rx="2" />
            <path d="M7 3v18" />
            <path d="M17 3v18" />
            <path d="M3 7h4" />
            <path d="M3 12h18" />
            <path d="M3 17h4" />
            <path d="M17 7h4" />
            <path d="M17 17h4" />
          </>
        );
      case 'chevron-down':
        return (
          <polyline points="6 9 12 15 18 9" />
        );
      default:
        return null;
    }
  };

  return (
    <svg {...iconProps}>
      {title && <title>{title}</title>}
      {renderPath()}
    </svg>
  );
}

````

#### FILE: `frontend/src/components/Navbar.jsx`
- **Ukuran**: 5,097 bytes | **Baris**: 148 | **Git**: `tracked` | **SHA-256**: `b37e69a066c9e21c46d15fa23c30625d6ca6db5169e83571ddb2b17d8cf50a2f` | **Status**: Verbatim utuh (tanpa secret)

````jsx
import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Icon from './Icon';
import ProfileMenu from './ProfileMenu';

export default function Navbar({ currentPath, navigate }) {
  const { user, isAdmin, isAuthenticated, logout } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const pillRef = useRef(null);

  useEffect(() => {
    setIsProfileOpen(false);
  }, [currentPath]);

  const handleLogout = async () => {
    setIsProfileOpen(false);
    await logout();
    navigate('/login');
  };

  const handleBrandClick = () => {
    navigate(isAuthenticated ? (isAdmin ? '/admin' : '/dashboard') : '/login');
  };

  return (
    <header className="sb-navbar">
      <div className="sb-navbar-container">
        {/* Brand Wordmark (lowercase, no tagline, no icon box) */}
        <div
          className="sb-brand-wordmark"
          onClick={handleBrandClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && handleBrandClick()}
        >
          snapbox
        </div>

        {/* Navigation Items */}
        <nav className="sb-nav" aria-label="Navigasi Utama">
          {isAuthenticated ? (
            <>
              <div className="sb-nav-links">
                {/* Dashboard Link */}
                <button
                  className={`sb-nav-link ${currentPath === '/dashboard' ? 'active' : ''}`}
                  onClick={() => navigate('/dashboard')}
                  type="button"
                >
                  <Icon name="home" size={18} />
                  <span>Dashboard</span>
                </button>

                {/* Photobooth Link */}
                <button
                  className={`sb-nav-link ${currentPath === '/camera' ? 'active' : ''}`}
                  onClick={() => navigate('/camera')}
                  type="button"
                >
                  <Icon name="camera" size={18} />
                  <span>Photobooth</span>
                </button>

                {/* Galeri Link */}
                <button
                  className={`sb-nav-link ${currentPath === '/gallery' ? 'active' : ''}`}
                  onClick={() => navigate('/gallery')}
                  type="button"
                >
                  <Icon name="image" size={18} />
                  <span>Galeri</span>
                </button>

                {/* Admin Link (Only for Admin, distinguished purely by shield icon) */}
                {isAdmin && (
                  <button
                    className={`sb-nav-link ${currentPath === '/admin' ? 'active' : ''}`}
                    onClick={() => navigate('/admin')}
                    type="button"
                  >
                    <Icon name="shield" size={18} />
                    <span>Panel Admin</span>
                  </button>
                )}
              </div>

              {/* Actions: User Profile Pill & Logout (outside sb-nav-links) */}
              <div className="sb-nav-actions">
                <div className="sb-profile-menu-container">
                  <button
                    ref={pillRef}
                    className="sb-user-pill"
                    onClick={() => setIsProfileOpen((prev) => !prev)}
                    type="button"
                    aria-haspopup="true"
                    aria-expanded={isProfileOpen}
                    title="Profil pengguna"
                  >
                    <div className="sb-user-avatar">
                      {(user?.fullName || user?.email || 'U')[0].toUpperCase()}
                    </div>
                    <span className="sb-user-name">
                      {user?.fullName || user?.email?.split('@')[0] || 'Pengguna'}
                    </span>
                    <Icon name="chevron-down" size={12} className="sb-user-pill-chevron" />
                  </button>

                  <ProfileMenu
                    isOpen={isProfileOpen}
                    onClose={() => setIsProfileOpen(false)}
                    triggerRef={pillRef}
                  />
                </div>

                <button
                  className="sb-logout-btn"
                  onClick={handleLogout}
                  title="Keluar dari akun"
                  type="button"
                >
                  <Icon name="logout" size={16} />
                  <span>Keluar</span>
                </button>
              </div>
            </>
          ) : (
            <div className="sb-nav-links">
              <button
                className="sb-guest-btn sb-guest-btn-outline"
                onClick={() => navigate('/login')}
                type="button"
              >
                Masuk
              </button>
              <button
                className="sb-guest-btn sb-guest-btn-solid"
                onClick={() => navigate('/register')}
                type="button"
              >
                Buat akun
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
````

#### FILE: `frontend/src/components/ProfileMenu.jsx`
- **Ukuran**: 5,408 bytes | **Baris**: 166 | **Git**: `tracked` | **SHA-256**: `cca3bc1e30247d069c6c5b1500f2700f0a701de51c74e16be3f98fd203462d71` | **Status**: Verbatim utuh (tanpa secret)

````jsx
import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateMyProfile } from '../services/auth';
import Icon from './Icon';

export default function ProfileMenu({ isOpen, onClose, triggerRef }) {
  const { user, token, refreshProfile } = useAuth();
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(user?.fullName || '');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });
  const menuRef = useRef(null);

  useEffect(() => {
    setNameInput(user?.fullName || '');
  }, [user?.fullName]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
        triggerRef?.current?.focus();
      }
    };

    const handleClickOutside = (e) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target) &&
        !triggerRef?.current?.contains(e.target)
      ) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose, triggerRef]);

  const handleUpdateName = async (e) => {
    e.preventDefault();
    if (!nameInput.trim()) {
      setFeedback({ type: 'error', message: 'Nama tidak boleh kosong.' });
      return;
    }

    setSaving(true);
    setFeedback({ type: '', message: '' });

    try {
      await updateMyProfile(token, { fullName: nameInput.trim() });
      await refreshProfile();
      setEditingName(false);
      setFeedback({ type: 'success', message: 'Nama profil berhasil diperbarui.' });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Gagal memperbarui profil.' });
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const roleLabel = user?.role === 'admin' ? 'Administrator' : 'Pengguna';
  const initial = (user?.fullName || user?.email || 'U')[0].toUpperCase();

  return (
    <div className="sb-profile-menu" ref={menuRef} role="dialog" aria-label="Profil Pengguna">
      {/* Avatar, Full Name & Email */}
      <div className="sb-profile-header">
        <div className="sb-profile-avatar">{initial}</div>
        <div className="sb-profile-identity">
          <div className="sb-profile-fullname">{user?.fullName || 'Tanpa Nama'}</div>
          <div className="sb-profile-email">{user?.email || '-'}</div>
        </div>
      </div>

      {/* Label-value rows: Peran, ID pengguna */}
      <div className="sb-profile-details">
        <div className="sb-profile-row">
          <span className="sb-profile-label">Peran</span>
          <span className="sb-profile-val">{roleLabel}</span>
        </div>
        <div className="sb-profile-row">
          <span className="sb-profile-label">ID pengguna</span>
          <span className="sb-profile-val mono">{user?.id || '-'}</span>
        </div>
      </div>

      {/* Note */}
      <div className="sb-profile-note">
        Peran akun hanya bisa diubah oleh admin.
      </div>

      {/* Feedback banner */}
      {feedback.message && (
        <div className={`sb-profile-feedback ${feedback.type}`} role="alert">
          <Icon name={feedback.type === 'success' ? 'check' : 'alert'} size={14} />
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Edit Name Button or Form */}
      {editingName ? (
        <form onSubmit={handleUpdateName} className="sb-profile-edit-form">
          <div className="sb-field" style={{ gap: 4 }}>
            <label className="sb-label" htmlFor="popup-edit-name" style={{ fontSize: 11 }}>
              Nama lengkap
            </label>
            <input
              id="popup-edit-name"
              type="text"
              className="sb-input"
              style={{ height: 36, fontSize: 13, padding: '0 10px' }}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              disabled={saving}
              autoFocus
            />
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
            <button
              type="button"
              className="sb-btn-secondary"
              style={{ height: 32, padding: '0 12px', fontSize: 12, flex: 1 }}
              onClick={() => {
                setEditingName(false);
                setFeedback({ type: '', message: '' });
              }}
              disabled={saving}
            >
              Batal
            </button>
            <button
              type="submit"
              className="sb-btn-primary"
              style={{ height: 32, padding: '0 12px', fontSize: 12, flex: 1 }}
              disabled={saving}
            >
              {saving ? 'Menyimpan…' : 'Simpan'}
            </button>
          </div>
        </form>
      ) : (
        <button
          type="button"
          className="sb-profile-edit-btn"
          onClick={() => {
            setNameInput(user?.fullName || '');
            setFeedback({ type: '', message: '' });
            setEditingName(true);
          }}
        >
          Ubah nama
        </button>
      )}
    </div>
  );
}

````

#### FILE: `frontend/src/components/ProtectedRoute.jsx`
- **Ukuran**: 3,138 bytes | **Baris**: 125 | **Git**: `tracked` | **SHA-256**: `ce9c163662ec58e51fbaa2e0e4e1f55a988ed0b0cac4ef813a137f1e6dcfd9fe` | **Status**: Verbatim utuh (tanpa secret)

````jsx
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, requiredRole, navigate }) {
  const { user, role, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div style={styles.centerPage}>
        <div style={styles.spinnerCard}>
          <div style={styles.cameraIcon}>📸</div>
          <div style={styles.spinner}></div>
          <div style={styles.spinnerText}>Memeriksa Sesi SnapBox...</div>
        </div>
      </div>
    );
  }

  // Not logged in -> redirect to login
  if (!isAuthenticated) {
    navigate('/login');
    return null;
  }

  // Role check: Admin-only route accessed by a regular user
  if (requiredRole === 'admin' && role !== 'admin') {
    return (
      <div style={styles.centerPage}>
        <div style={styles.forbiddenCard}>
          <div style={styles.forbiddenIcon}>🚫</div>
          <h2 style={styles.forbiddenTitle}>Akses Khusus Administrator</h2>
          <p style={styles.forbiddenText}>
            Halaman ini hanya dapat diakses oleh akun dengan hak akses <strong>Administrator</strong>. Akun Anda saat ini memiliki role <strong>{role || 'User'}</strong>.
          </p>
          <div style={styles.forbiddenActions}>
            <button style={styles.backBtn} onClick={() => navigate('/dashboard')}>
              ← Kembali ke Dashboard Pengguna
            </button>
          </div>
        </div>
      </div>
    );
  }

  return children;
}

const styles = {
  centerPage: {
    minHeight: 'calc(100vh - 70px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FAFAFC',
    padding: '20px',
  },
  spinnerCard: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #EDE9FE',
    borderRadius: 20,
    padding: '40px',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 16,
    boxShadow: '0 10px 30px rgba(124, 58, 237, 0.08)',
  },
  cameraIcon: {
    fontSize: 36,
  },
  spinner: {
    width: 32,
    height: 32,
    border: '3px solid #EDE9FE',
    borderTopColor: '#7C3AED',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  spinnerText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: 600,
  },
  forbiddenCard: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #FEE2E2',
    borderRadius: 20,
    padding: '36px 32px',
    maxWidth: 480,
    textAlign: 'center',
    boxShadow: '0 10px 30px rgba(239, 68, 68, 0.08)',
  },
  forbiddenIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  forbiddenTitle: {
    fontSize: 22,
    fontWeight: 800,
    color: '#991B1B',
    margin: '0 0 10px',
  },
  forbiddenText: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 1.6,
    margin: '0 0 24px',
  },
  forbiddenActions: {
    display: 'flex',
    justifyContent: 'center',
  },
  backBtn: {
    backgroundColor: '#7C3AED',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: 10,
    padding: '12px 24px',
    fontSize: 14,
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 4px 14px rgba(124, 58, 237, 0.25)',
  },
};

````

#### FILE: `frontend/src/components/camera/CameraPreview.jsx`
- **Ukuran**: 7,157 bytes | **Baris**: 217 | **Git**: `tracked` | **SHA-256**: `f40652a5520272e2b6800c20c986a4986088b68a9fb3c9d57a13a2d5b9f7ca2c` | **Status**: Verbatim utuh (tanpa secret)

````jsx
import { useState, useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import Icon from '../Icon';

const CameraPreview = forwardRef(function CameraPreview(
  {
    isStreaming,
    cameraError,
    onStartCamera,
    onStopCamera,
    isMirrored = true,
    flashActive = false,
    children, // Overlays such as Countdown
  },
  ref
) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [internalError, setInternalError] = useState('');

  // Start the webcam feed
  const startStream = async () => {
    setLoading(true);
    setInternalError('');

    // Stop existing stream if any
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Browser Anda tidak mendukung akses kamera (MediaDevices API).');
      }

      const constraints = {
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user',
        },
        audio: false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }

      setLoading(false);
      if (onStartCamera) onStartCamera(stream);
    } catch (err) {
      setLoading(false);
      let userMsg = 'Gagal mengakses kamera.';
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        userMsg = 'Izin kamera ditolak. Izinkan akses kamera melalui bilah alamat browser Anda.';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        userMsg = 'Perangkat webcam tidak ditemukan. Pastikan webcam terpasang.';
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        userMsg = 'Kamera sedang digunakan aplikasi lain. Tutup aplikasi tersebut dan coba lagi.';
      } else if (err.message) {
        userMsg = err.message;
      }
      setInternalError(userMsg);
      if (onStopCamera) onStopCamera();
    }
  };

  // Stop the webcam feed
  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (onStopCamera) onStopCamera();
  };

  // Expose captureFrame, startStream, and stopStream via ref
  useImperativeHandle(ref, () => ({
    captureFrame: () => {
      const video = videoRef.current;
      if (!video || !streamRef.current) return null;

      const width = video.videoWidth || 1280;
      const height = video.videoHeight || 720;

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');

      // Mirror capture if preview is mirrored so output matches what user sees
      if (isMirrored) {
        ctx.translate(width, 0);
        ctx.scale(-1, 1);
      }

      ctx.drawImage(video, 0, 0, width, height);
      return canvas.toDataURL('image/jpeg', 0.95);
    },
    startStream,
    stopStream,
  }));

  // Auto-start on mount
  useEffect(() => {
    startStream();

    // Critical cleanup: Stop all tracks when component unmounts
    return () => {
      stopStream();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeError = cameraError || internalError;

  return (
    <div className="sb-cam-viewfinder-wrap">
      {/* Viewfinder Frame */}
      <div className="sb-cam-viewfinder">
        {/* Subtle Corner Guides */}
        <div className="sb-cam-corner" style={{ top: 12, left: 12, borderTop: '2px solid var(--accent)', borderLeft: '2px solid var(--accent)' }} />
        <div className="sb-cam-corner" style={{ top: 12, right: 12, borderTop: '2px solid var(--accent)', borderRight: '2px solid var(--accent)' }} />
        <div className="sb-cam-corner" style={{ bottom: 12, left: 12, borderBottom: '2px solid var(--accent)', borderLeft: '2px solid var(--accent)' }} />
        <div className="sb-cam-corner" style={{ bottom: 12, right: 12, borderBottom: '2px solid var(--accent)', borderRight: '2px solid var(--accent)' }} />

        {/* Video Element */}
        <video
          ref={videoRef}
          playsInline
          autoPlay
          muted
          className="sb-cam-video"
          style={{
            transform: isMirrored ? 'scaleX(-1)' : 'none',
            display: isStreaming && !activeError ? 'block' : 'none',
          }}
        />

        {/* Loading State */}
        {loading && (
          <div className="sb-cam-center-overlay">
            <div className="sb-spinner" style={{ width: 36, height: 36, borderWidth: 3 }} />
            <div className="sb-cam-overlay-title" style={{ marginTop: 16 }}>
              Menghubungkan ke webcam…
            </div>
          </div>
        )}

        {/* Error State */}
        {!loading && activeError && (
          <div className="sb-cam-center-overlay">
            <Icon name="alert" size={40} style={{ color: 'var(--danger)' }} />
            <div className="sb-cam-overlay-title">Kamera tidak dapat diakses</div>
            <p className="sb-cam-overlay-desc">{activeError}</p>
            <button
              type="button"
              className="sb-btn-primary"
              style={{ height: 38, padding: '0 20px', fontSize: 13 }}
              onClick={startStream}
            >
              <Icon name="refresh" size={16} />
              <span>Coba akses kembali</span>
            </button>
          </div>
        )}

        {/* Camera Off State */}
        {!loading && !activeError && !isStreaming && (
          <div className="sb-cam-center-overlay">
            <Icon name="camera" size={40} style={{ color: 'var(--muted)' }} />
            <div className="sb-cam-overlay-title">Kamera dinonaktifkan</div>
            <p className="sb-cam-overlay-desc">
              Kamera saat ini sedang mati. Klik tombol di bawah untuk menyalakan kembali.
            </p>
            <button
              type="button"
              className="sb-btn-primary"
              style={{ height: 38, padding: '0 20px', fontSize: 13 }}
              onClick={startStream}
            >
              <Icon name="camera" size={16} />
              <span>Nyalakan kamera</span>
            </button>
          </div>
        )}

        {/* Flash Animation Layer */}
        {flashActive && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: '#FFFFFF',
              zIndex: 30,
              pointerEvents: 'none',
              animation: 'cameraFlash 0.45s ease-out forwards',
            }}
          />
        )}

        {/* Overlays (e.g. Countdown) */}
        {children}
      </div>
    </div>
  );
});

export default CameraPreview;
````

#### FILE: `frontend/src/components/camera/CountdownOverlay.jsx`
- **Ukuran**: 1,832 bytes | **Baris**: 54 | **Git**: `tracked` | **SHA-256**: `6f56975359da6774d5162f00c55538af139d808842af1778e55eba0a0fa6bdf4` | **Status**: Verbatim utuh (tanpa secret)

````jsx
import Icon from '../Icon';

export default function CountdownOverlay({
  countdown,
  currentPhotoIndex,
  totalPhotos,
  isIntermission,
}) {
  return (
    <div className="sb-countdown-overlay">
      {/* Top Header Pill */}
      <div className="sb-countdown-pill">
        <Icon name="timer" size={15} />
        <span>Foto {currentPhotoIndex + 1} dari {totalPhotos}</span>
      </div>

      {/* Main Countdown Display */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
        {isIntermission ? (
          <div key="intermission" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 22, fontWeight: 600, color: '#FFFFFF', letterSpacing: '-0.02em', marginBottom: 4 }}>
              Pose berikutnya
            </div>
            <div style={{ fontSize: 14, color: 'rgba(255, 255, 255, 0.75)' }}>
              Bersiap untuk foto ke-{currentPhotoIndex + 1}…
            </div>
          </div>
        ) : (
          <div key={countdown} style={{ textAlign: 'center' }}>
            <div className="sb-countdown-num">
              {countdown > 0 ? countdown : 'Snap'}
            </div>
            <div className="sb-countdown-hint">
              {countdown > 0 ? 'Tersenyum ke kamera' : 'Mengambil foto…'}
            </div>
          </div>
        )}
      </div>

      {/* Progress Dots */}
      <div className="sb-countdown-progress">
        {Array.from({ length: totalPhotos }).map((_, idx) => {
          let dotClass = 'sb-countdown-dot';
          if (idx < currentPhotoIndex) {
            dotClass += ' captured';
          } else if (idx === currentPhotoIndex) {
            dotClass += ' active';
          }
          return <div key={idx} className={dotClass} />;
        })}
      </div>
    </div>
  );
}
````

#### FILE: `frontend/src/components/camera/PhotoReview.jsx`
- **Ukuran**: 3,615 bytes | **Baris**: 117 | **Git**: `tracked` | **SHA-256**: `0b9301e0b70af590cc3b67c0f753598b8a940c29b8d41980e2d42c4c96590fad` | **Status**: Verbatim utuh (tanpa secret)

````jsx
import { useState } from 'react';
import Icon from '../Icon';

export default function PhotoReview({
  photos = [],
  onRetake,
  onContinue,
}) {
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [isContinuing, setIsContinuing] = useState(false);

  const handleRetakeClick = () => {
    if (window.confirm('Apakah Anda yakin ingin mengulang sesi foto ini? Seluruh 4 foto saat ini akan dihapus.')) {
      onRetake();
    }
  };

  const handleContinueClick = () => {
    setIsContinuing(true);
    if (onContinue) {
      onContinue(photos);
    }
  };

  return (
    <div className="sb-review-container">
      {/* Title Header */}
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ fontSize: 26, fontWeight: 600, color: 'var(--ink)', margin: '0 0 6px', letterSpacing: '-0.02em' }}>
          Hasil foto
        </h2>
        <p style={{ fontSize: 14, color: 'var(--muted)', margin: 0, lineHeight: 1.5 }}>
          Periksa hasil pose Anda di bawah ini sebelum melanjutkan ke tahap berikutnya.
        </p>
      </div>

      {/* Grid of Photos */}
      <div className="sb-review-grid">
        {photos.map((photoUrl, index) => (
          <div
            key={index}
            className="sb-review-card"
            onClick={() => setSelectedPhoto({ url: photoUrl, index })}
          >
            <div className="sb-review-imgwrap">
              <img
                src={photoUrl}
                alt={`Pose ${index + 1}`}
                className="sb-review-img"
              />
              <div className="sb-review-badge">
                Foto {index + 1}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Action Buttons (Always Pill, No '→') */}
      <div className="sb-review-actions">
        <button
          type="button"
          className="sb-btn-secondary"
          onClick={handleRetakeClick}
          disabled={isContinuing}
        >
          <Icon name="refresh" size={16} />
          <span>Ambil ulang sesi</span>
        </button>

        <button
          type="button"
          className="sb-btn-primary"
          onClick={handleContinueClick}
          disabled={isContinuing}
        >
          <span>Lanjutkan ke editor</span>
          <Icon name="arrow-right" size={16} />
        </button>
      </div>

      {/* Single Photo Enlarged Modal */}
      {selectedPhoto && (
        <div className="sb-modal-overlay" onClick={() => setSelectedPhoto(null)}>
          <div className="sb-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="sb-modal-header">
              <span className="sb-modal-title">Foto {selectedPhoto.index + 1}</span>
              <button
                type="button"
                className="sb-modal-close"
                onClick={() => setSelectedPhoto(null)}
                aria-label="Tutup"
              >
                <Icon name="x" size={18} />
              </button>
            </div>
            <img
              src={selectedPhoto.url}
              alt={`Pose Detail ${selectedPhoto.index + 1}`}
              className="sb-modal-img"
            />
            <div className="sb-modal-footer">
              <a
                href={selectedPhoto.url}
                download={`SnapBox_Pose_${selectedPhoto.index + 1}.jpg`}
                className="sb-btn-secondary"
                style={{ height: 36, padding: '0 16px', fontSize: 13, textDecoration: 'none' }}
              >
                Unduh foto ini
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
````

#### FILE: `frontend/src/components/editor/PhotoEditor.jsx`
- **Ukuran**: 14,900 bytes | **Baris**: 433 | **Git**: `tracked` | **SHA-256**: `e7c0b4dcc03b5e631e8b1cc50bca2fe09bf123d5039bb227878d4e9c13b0f0ba` | **Status**: Verbatim utuh (tanpa secret)

````jsx
import { useState, useEffect, useRef, useCallback } from 'react';
import { processImageToDataUrl } from '../../utils/dipAlgorithms';
import Icon from '../Icon';

const DEFAULT_FILTER = {
  brightness: 0,
  contrast: 0,
  grayscale: false,
  threshold: null,
  histogramEq: false,
  sobel: false,
};

export default function PhotoEditor({
  originalPhotos = [],
  onBack,
  onContinueToStrip,
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Settings for each of the 4 photos
  const [filters, setFilters] = useState(() =>
    originalPhotos.map(() => ({ ...DEFAULT_FILTER }))
  );

  // Processed image data URLs for each photo
  const [processedPhotos, setProcessedPhotos] = useState(() => [...originalPhotos]);

  // Image objects cache for fast real-time canvas processing
  const imgCacheRef = useRef([]);

  // Preload original photos into Image objects
  useEffect(() => {
    let isMounted = true;
    const promises = originalPhotos.map((src) => {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.src = src;
      });
    });

    Promise.all(promises).then((loadedImages) => {
      if (isMounted) {
        imgCacheRef.current = loadedImages;
        // Initial render of processed photos
        reprocessAll(loadedImages, filters);
      }
    });

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [originalPhotos]);

  // Reprocess a single photo given its index and settings
  const reprocessSingle = useCallback((index, currentFilters) => {
    const img = imgCacheRef.current[index];
    if (!img) return;

    const dataUrl = processImageToDataUrl(img, currentFilters[index]);
    setProcessedPhotos((prev) => {
      const next = [...prev];
      next[index] = dataUrl;
      return next;
    });
  }, []);

  // Reprocess all 4 photos
  const reprocessAll = (images, currentFilters) => {
    const updated = images.map((img, idx) => {
      return processImageToDataUrl(img, currentFilters[idx]);
    });
    setProcessedPhotos(updated);
  };

  // Update filter for currently selected photo
  const updateCurrentFilter = (patch) => {
    setFilters((prev) => {
      const next = [...prev];
      next[selectedIndex] = { ...next[selectedIndex], ...patch };
      // Process immediately
      reprocessSingle(selectedIndex, next);
      return next;
    });
  };

  // Preset Filters Handlers
  const applyPreset = (presetName) => {
    let newFilter = { ...DEFAULT_FILTER };

    switch (presetName) {
      case 'grayscale':
        newFilter.grayscale = true;
        break;
      case 'threshold':
        newFilter.threshold = 128;
        break;
      case 'histogramEq':
        newFilter.histogramEq = true;
        break;
      case 'sobel':
        newFilter.sobel = true;
        break;
      case 'vivid':
        newFilter.brightness = 15;
        newFilter.contrast = 25;
        break;
      case 'normal':
      default:
        newFilter = { ...DEFAULT_FILTER };
        break;
    }

    updateCurrentFilter(newFilter);
  };

  // Reset current photo filter
  const handleResetCurrent = () => {
    updateCurrentFilter({ ...DEFAULT_FILTER });
  };

  // Reset all 4 photos filters
  const handleResetAll = () => {
    const resetFilters = originalPhotos.map(() => ({ ...DEFAULT_FILTER }));
    setFilters(resetFilters);
    if (imgCacheRef.current.length > 0) {
      reprocessAll(imgCacheRef.current, resetFilters);
    }
  };

  // Apply current photo's settings to all 4 photos
  const handleApplyToAll = () => {
    const currentSettings = filters[selectedIndex];
    const newFilters = originalPhotos.map(() => ({ ...currentSettings }));
    setFilters(newFilters);
    if (imgCacheRef.current.length > 0) {
      reprocessAll(imgCacheRef.current, newFilters);
    }
  };

  const currentSettings = filters[selectedIndex] || DEFAULT_FILTER;
  const currentProcessedPhoto = processedPhotos[selectedIndex] || originalPhotos[selectedIndex];

  const isNormalActive =
    !currentSettings.grayscale &&
    currentSettings.threshold === null &&
    !currentSettings.histogramEq &&
    !currentSettings.sobel &&
    currentSettings.brightness === 0 &&
    currentSettings.contrast === 0;

  const isGrayscaleActive =
    currentSettings.grayscale &&
    currentSettings.threshold === null &&
    !currentSettings.sobel;

  const isThresholdActive = currentSettings.threshold !== null;
  const isHistogramEqActive = currentSettings.histogramEq;
  const isSobelActive = currentSettings.sobel;
  const isVividActive = currentSettings.brightness === 15 && currentSettings.contrast === 25;

  return (
    <div style={{ width: '100%', maxWidth: 1040, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Title Header */}
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ fontSize: 26, fontWeight: 600, color: 'var(--ink)', margin: '0 0 6px', letterSpacing: '-0.02em' }}>
          Edit foto
        </h2>
        <p style={{ fontSize: 14, color: 'var(--muted)', margin: 0, lineHeight: 1.5 }}>
          Terapkan filter dan sesuaikan pencahayaan pada setiap foto.
        </p>
      </div>

      {/* Main Studio Workspace */}
      <div className="sb-workspace-grid">
        {/* Left Column: Photo Preview & Selector Tabs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Main Selected Photo Canvas Preview */}
          <div className="sb-preview-area" style={{ position: 'relative', width: '100%', padding: 16, overflow: 'hidden' }}>
            <img
              src={currentProcessedPhoto}
              alt={`Foto Terpilih ${selectedIndex + 1}`}
              style={{
                width: '100%',
                maxHeight: 440,
                objectFit: 'contain',
                borderRadius: 'var(--r-img)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: 14,
                left: 14,
                backgroundColor: 'rgba(10, 9, 10, 0.72)',
                color: 'var(--ink)',
                padding: '4px 12px',
                borderRadius: 'var(--r-pill)',
                fontSize: 12,
                fontWeight: 500,
                border: '1px solid var(--line)',
                backdropFilter: 'blur(4px)',
              }}
            >
              Foto #{selectedIndex + 1}
            </div>
          </div>

          {/* 4 Photo Selection Thumbnails */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
            {processedPhotos.map((photo, idx) => (
              <div
                key={idx}
                onClick={() => setSelectedIndex(idx)}
                style={{
                  position: 'relative',
                  aspectRatio: '4 / 3',
                  borderRadius: 'var(--r-input)',
                  overflow: 'hidden',
                  border: selectedIndex === idx ? '2px solid var(--accent)' : '1px solid var(--line)',
                  backgroundColor: 'var(--surface)',
                  cursor: 'pointer',
                  transition: 'border-color var(--transition)',
                }}
              >
                <img
                  src={photo}
                  alt={`Thumb ${idx + 1}`}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <span
                  style={{
                    position: 'absolute',
                    bottom: 4,
                    right: 4,
                    backgroundColor: 'rgba(10, 9, 10, 0.75)',
                    color: 'var(--ink)',
                    fontSize: 11,
                    fontWeight: 500,
                    padding: '1px 6px',
                    borderRadius: 4,
                  }}
                >
                  #{idx + 1}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: DIP Filter Controls */}
        <div className="sb-control-panel">
          {/* Section 1: Presets */}
          <div className="sb-control-section">
            <h3 className="sb-control-section-title">Preset filter</h3>
            <div className="sb-chip-grid">
              <button
                type="button"
                className={`sb-filter-chip ${isNormalActive ? 'active' : ''}`}
                onClick={() => applyPreset('normal')}
              >
                Normal
              </button>
              <button
                type="button"
                className={`sb-filter-chip ${isGrayscaleActive ? 'active' : ''}`}
                onClick={() => applyPreset('grayscale')}
              >
                Grayscale
              </button>
              <button
                type="button"
                className={`sb-filter-chip ${isThresholdActive ? 'active' : ''}`}
                onClick={() => applyPreset('threshold')}
              >
                Thresholding
              </button>
              <button
                type="button"
                className={`sb-filter-chip ${isHistogramEqActive ? 'active' : ''}`}
                onClick={() => applyPreset('histogramEq')}
              >
                Histogram EQ
              </button>
              <button
                type="button"
                className={`sb-filter-chip ${isSobelActive ? 'active' : ''}`}
                onClick={() => applyPreset('sobel')}
              >
                Sobel Edge
              </button>
              <button
                type="button"
                className={`sb-filter-chip ${isVividActive ? 'active' : ''}`}
                onClick={() => applyPreset('vivid')}
              >
                Vivid Boost
              </button>
            </div>
          </div>

          {/* Section 2: Sliders & Parameter Tuning */}
          <div className="sb-control-section">
            <h3 className="sb-control-section-title">Pengaturan piksel</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Brightness Slider */}
              <div className="sb-slider-wrap">
                <div className="sb-slider-header">
                  <label className="sb-slider-label">Kecerahan (Brightness)</label>
                  <span className="sb-slider-val">
                    {currentSettings.brightness > 0 ? `+${currentSettings.brightness}` : currentSettings.brightness}
                  </span>
                </div>
                <input
                  type="range"
                  min="-100"
                  max="100"
                  value={currentSettings.brightness}
                  onChange={(e) => updateCurrentFilter({ brightness: parseInt(e.target.value, 10) })}
                  className="sb-range-input"
                />
              </div>

              {/* Contrast Slider */}
              <div className="sb-slider-wrap">
                <div className="sb-slider-header">
                  <label className="sb-slider-label">Kontras (Contrast)</label>
                  <span className="sb-slider-val">
                    {currentSettings.contrast > 0 ? `+${currentSettings.contrast}` : currentSettings.contrast}
                  </span>
                </div>
                <input
                  type="range"
                  min="-100"
                  max="100"
                  value={currentSettings.contrast}
                  onChange={(e) => updateCurrentFilter({ contrast: parseInt(e.target.value, 10) })}
                  className="sb-range-input"
                />
              </div>

              {/* Threshold Slider (only if thresholding is active) */}
              {currentSettings.threshold !== null && (
                <div className="sb-slider-wrap">
                  <div className="sb-slider-header">
                    <label className="sb-slider-label">Nilai Ambang (Threshold)</label>
                    <span className="sb-slider-val">{currentSettings.threshold}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="255"
                    value={currentSettings.threshold}
                    onChange={(e) => updateCurrentFilter({ threshold: parseInt(e.target.value, 10) })}
                    className="sb-range-input"
                  />
                  <button
                    type="button"
                    onClick={() => updateCurrentFilter({ threshold: null })}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--danger)',
                      fontSize: 12,
                      fontWeight: 500,
                      cursor: 'pointer',
                      padding: 0,
                      marginTop: 4,
                      textAlign: 'left',
                    }}
                  >
                    Matikan efek thresholding
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Section 3: Multi-photo Batch Tools */}
          <div className="sb-control-section">
            <h3 className="sb-control-section-title">Alat batch</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <button
                type="button"
                className="sb-btn-secondary"
                onClick={handleResetCurrent}
                title="Kembalikan foto yang sedang aktif ke versi original"
              >
                Reset foto ini
              </button>
              <button
                type="button"
                className="sb-btn-secondary"
                onClick={handleResetAll}
                title="Kembalikan seluruh 4 foto ke versi original"
              >
                Reset semua
              </button>
              <button
                type="button"
                className="sb-btn-secondary"
                onClick={handleApplyToAll}
                title="Salin efek foto ini ke seluruh 4 foto"
                style={{ gridColumn: '1 / -1' }}
              >
                Terapkan ke semua foto
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Actions Bar */}
      <div className="sb-actions-bar">
        <button type="button" className="sb-btn-secondary" onClick={onBack}>
          Kembali
        </button>

        <button
          type="button"
          className="sb-btn-primary"
          onClick={() => onContinueToStrip(processedPhotos)}
        >
          <span>Lanjut ke susun strip</span>
          <Icon name="arrow-right" size={16} />
        </button>
      </div>
    </div>
  );
}
````

#### FILE: `frontend/src/components/strip/PhotoStripComposer.jsx`
- **Ukuran**: 17,781 bytes | **Baris**: 512 | **Git**: `tracked` | **SHA-256**: `4f6843519897328f01d6a46dbbf917bd08cb31ede0330274cfb368d2ee141043` | **Status**: Verbatim utuh (tanpa secret)

````jsx
import { useState, useEffect, useRef, useCallback } from 'react';
import Icon from '../Icon';

const TEMPLATES = [
  { id: 'classic_vertical', name: 'Klasik Vertikal', desc: 'Strip 4 foto memanjang khas photobooth', icon: 'layout' },
  { id: 'modern_grid', name: 'Grid 2x2 Card', desc: 'Kartu kolase modern 2 kolom x 2 baris', icon: 'grid' },
  { id: 'vintage_film', name: 'Vintage Film Strip', desc: 'Strip retro dengan lubang klise film & polaroid footer', icon: 'camera' },
];

const BG_PRESETS = [
  { name: 'Putih Bersih', value: '#FFFFFF', textDark: true },
  { name: 'Hitam Elegan', value: '#18181B', textDark: false },
  { name: 'Pastel Ungu', value: '#EDE9FE', textDark: true },
  { name: 'Soft Pink', value: '#FCE7F3', textDark: true },
  { name: 'Cream Estetik', value: '#FAF5EE', textDark: true },
  { name: 'Mint Segar', value: '#D1FAE5', textDark: true },
];

const DECORATIONS = [
  { id: 'none', label: 'Polos', icon: null },
  { id: 'sparkles', label: 'Bintang & Kilau', icon: 'sparkle' },
  { id: 'hearts', label: 'Hati & Cinta', icon: 'heart' },
];

export default function PhotoStripComposer({
  photos = [],
  onBack,
  onContinueToPreview,
}) {
  const [template, setTemplate] = useState('classic_vertical');
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [caption, setCaption] = useState('SnapBox Studio');
  const [showDate, setShowDate] = useState(true);
  const [dateText, setDateText] = useState(() => {
    return new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  });
  const [decoration, setDecoration] = useState('sparkles');

  const canvasRef = useRef(null);
  const [stripDataUrl, setStripDataUrl] = useState('');
  const [isComposing, setIsComposing] = useState(true);

  // Preloaded image elements
  const loadedImgsRef = useRef([]);

  // Load photos into HTMLImageElements
  useEffect(() => {
    let isMounted = true;
    const promises = photos.map((src) => {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.src = src;
      });
    });

    Promise.all(promises).then((imgs) => {
      if (isMounted) {
        loadedImgsRef.current = imgs;
        drawStrip();
      }
    });

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photos]);

  // Redraw strip whenever parameters change
  const drawStrip = useCallback(() => {
    const canvas = canvasRef.current;
    const imgs = loadedImgsRef.current;
    if (!canvas || imgs.length < 4) return;

    setIsComposing(true);
    const ctx = canvas.getContext('2d');

    const isDarkBg = bgColor === '#18181B';
    const textColor = isDarkBg ? '#F4F4F5' : '#18181B';
    const subtextColor = isDarkBg ? '#A1A1AA' : '#71717A';
    const borderColor = isDarkBg ? '#27272A' : '#E4E4E7';

    // Helper: Draw image keeping 4:3 aspect ratio centered in destination rect
    const drawFittedImage = (img, x, y, destW, destH, radius = 0) => {
      ctx.save();
      if (radius > 0) {
        ctx.beginPath();
        ctx.roundRect(x, y, destW, destH, radius);
        ctx.clip();
      }

      // Calculate source crop to preserve aspect ratio without stretching
      const srcRatio = img.width / img.height;
      const destRatio = destW / destH;
      let sX = 0, sY = 0, sW = img.width, sH = img.height;

      if (srcRatio > destRatio) {
        sW = img.height * destRatio;
        sX = (img.width - sW) / 2;
      } else {
        sH = img.width / destRatio;
        sY = (img.height - sH) / 2;
      }

      ctx.drawImage(img, sX, sY, sW, sH, x, y, destW, destH);
      ctx.restore();

      // Border outline
      if (radius > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(x, y, destW, destH, radius);
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
    };

    // ─── TEMPLATE 1: CLASSIC VERTICAL ──────────────────────────────────────────
    if (template === 'classic_vertical') {
      const W = 640;
      const H = 2050;
      canvas.width = W;
      canvas.height = H;

      // Background
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, W, H);

      // Outer border
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 8;
      ctx.strokeRect(10, 10, W - 20, H - 20);

      // Header Branding
      ctx.fillStyle = textColor;
      ctx.font = 'bold 24px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(caption || 'SnapBox Studio', W / 2, 60);

      if (decoration === 'sparkles') {
        ctx.font = '18px sans-serif';
        ctx.fillText('✨', W / 2 - 130, 58);
        ctx.fillText('✨', W / 2 + 130, 58);
      } else if (decoration === 'hearts') {
        ctx.font = '18px sans-serif';
        ctx.fillText('💖', W / 2 - 130, 58);
        ctx.fillText('💖', W / 2 + 130, 58);
      }

      // 4 Photos Stacked Vertically
      const photoW = 540;
      const photoH = 405; // 4:3 ratio
      const startX = 50;
      let startY = 90;
      const spacing = 36;

      for (let i = 0; i < 4; i++) {
        drawFittedImage(imgs[i], startX, startY, photoW, photoH, 12);
        startY += photoH + spacing;
      }

      // Footer
      if (showDate && dateText) {
        ctx.fillStyle = subtextColor;
        ctx.font = '600 16px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(dateText, W / 2, H - 55);
      }

      ctx.fillStyle = isDarkBg ? '#B8B2B5' : '#6A6266';
      ctx.font = 'bold 15px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('snapbox', W / 2, H - 30);
    }

    // ─── TEMPLATE 2: MODERN GRID (2x2 CARD) ──────────────────────────────────
    else if (template === 'modern_grid') {
      const W = 1100;
      const H = 1380;
      canvas.width = W;
      canvas.height = H;

      // Background
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, W, H);

      // Decorative Frame
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 12;
      ctx.strokeRect(16, 16, W - 32, H - 32);

      // Header
      ctx.fillStyle = textColor;
      ctx.font = 'bold 36px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(caption || 'SnapBox Studio', W / 2, 85);

      if (decoration === 'sparkles') {
        ctx.font = '24px sans-serif';
        ctx.fillText('✨  ✨  ✨', W / 2, 125);
      } else if (decoration === 'hearts') {
        ctx.font = '24px sans-serif';
        ctx.fillText('💖  💖  💖', W / 2, 125);
      }

      // 2x2 Grid Layout
      const marginX = 60;
      const marginY = 155;
      const cellW = 460;
      const cellH = 345;
      const gapX = 60;
      const gapY = 40;

      const positions = [
        { x: marginX, y: marginY },
        { x: marginX + cellW + gapX, y: marginY },
        { x: marginX, y: marginY + cellH + gapY },
        { x: marginX + cellW + gapX, y: marginY + cellH + gapY },
      ];

      for (let i = 0; i < 4; i++) {
        drawFittedImage(imgs[i], positions[i].x, positions[i].y, cellW, cellH, 16);
      }

      // Footer
      const footerY = marginY + (cellH * 2) + gapY + 80;
      if (showDate && dateText) {
        ctx.fillStyle = subtextColor;
        ctx.font = '600 20px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`• ${dateText} •`, W / 2, footerY);
      }

      ctx.fillStyle = isDarkBg ? '#B8B2B5' : '#6A6266';
      ctx.font = 'bold 18px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('snapbox', W / 2, footerY + 32);
    }

    // ─── TEMPLATE 3: VINTAGE FILM STRIP ───────────────────────────────────────
    else if (template === 'vintage_film') {
      const W = 680;
      const H = 2120;
      canvas.width = W;
      canvas.height = H;

      // Vintage Strip Body
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, W, H);

      // Film Sprocket Margins on Left and Right
      const marginFilmW = 44;
      const holeW = 18;
      const holeH = 14;
      const holeGap = 32;

      ctx.fillStyle = isDarkBg ? '#27272A' : '#E4E4E7';
      for (let y = 30; y < H - 40; y += holeH + holeGap) {
        // Left Sprocket Hole
        ctx.beginPath();
        ctx.roundRect((marginFilmW - holeW) / 2, y, holeW, holeH, 4);
        ctx.fill();

        // Right Sprocket Hole
        ctx.beginPath();
        ctx.roundRect(W - marginFilmW + (marginFilmW - holeW) / 2, y, holeW, holeH, 4);
        ctx.fill();
      }

      // Header Film Notch
      ctx.fillStyle = textColor;
      ctx.font = 'bold 22px "Courier New", Courier, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(caption || 'snapbox', W / 2, 55);

      // 4 Photos
      const photoW = 540;
      const photoH = 405;
      const startX = 70;
      let startY = 80;
      const spacing = 36;

      for (let i = 0; i < 4; i++) {
        // Dark retro film frame behind photo
        ctx.fillStyle = isDarkBg ? '#09090B' : '#F4F4F5';
        ctx.fillRect(startX - 8, startY - 8, photoW + 16, photoH + 16);

        drawFittedImage(imgs[i], startX, startY, photoW, photoH, 4);
        startY += photoH + spacing;
      }

      // Polaroid Bottom Note
      const polaroidY = startY + 20;
      ctx.fillStyle = isDarkBg ? '#18181B' : '#FFFFFF';
      ctx.fillRect(startX - 8, polaroidY, photoW + 16, 120);
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(startX - 8, polaroidY, photoW + 16, 120);

      ctx.fillStyle = textColor;
      ctx.font = 'italic bold 22px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(caption, W / 2, polaroidY + 50);

      if (showDate && dateText) {
        ctx.fillStyle = subtextColor;
        ctx.font = '15px "Courier New", monospace';
        ctx.fillText(dateText, W / 2, polaroidY + 84);
      }
    }

    // Save dataURL of generated strip
    const dataUrl = canvas.toDataURL('image/png');
    setStripDataUrl(dataUrl);
    setIsComposing(false);
  }, [template, bgColor, caption, showDate, dateText, decoration]);

  // Trigger draw on parameter change
  useEffect(() => {
    drawStrip();
  }, [drawStrip]);

  return (
    <div style={{ width: '100%', maxWidth: 1040, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Title Header */}
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ fontSize: 26, fontWeight: 600, color: 'var(--ink)', margin: '0 0 6px', letterSpacing: '-0.02em' }}>
          Susun photo strip
        </h2>
        <p style={{ fontSize: 14, color: 'var(--muted)', margin: 0, lineHeight: 1.5 }}>
          Pilih template tata letak, warna latar, dan tambahkan teks kenangan.
        </p>
      </div>

      {/* Main Composer Workspace */}
      <div className="sb-workspace-grid">
        {/* Left Column: Live Canvas Preview */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="sb-preview-area" style={{ position: 'relative', width: '100%', padding: 20 }}>
            {/* Real Canvas element */}
            <canvas
              ref={canvasRef}
              style={{
                maxWidth: '100%',
                height: 'auto',
                maxHeight: template === 'modern_grid' ? 540 : 620,
                objectFit: 'contain',
                borderRadius: 'var(--r-img)',
                border: '1px solid var(--line)',
              }}
            />
            {isComposing && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundColor: 'rgba(10, 9, 10, 0.75)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 12,
                  color: 'var(--ink)',
                  fontSize: 13,
                  fontWeight: 500,
                  borderRadius: 'var(--r-card)',
                }}
              >
                <div className="sb-spinner" />
                <span>Memperbarui desain...</span>
              </div>
            )}
          </div>
          <p style={{ fontSize: 12, color: 'var(--muted)', textAlign: 'center', margin: 0 }}>
            Pratinjau diperbarui secara langsung saat Anda mengubah pengaturan.
          </p>
        </div>

        {/* Right Column: Customization Controls */}
        <div className="sb-control-panel">
          {/* 1. Template Selector */}
          <div className="sb-control-section">
            <h3 className="sb-control-section-title">Pilihan template</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {TEMPLATES.map((tmpl) => (
                <div
                  key={tmpl.id}
                  className={`sb-template-option ${template === tmpl.id ? 'selected' : ''}`}
                  onClick={() => setTemplate(tmpl.id)}
                >
                  <Icon name={tmpl.icon} size={20} style={{ color: template === tmpl.id ? 'var(--accent)' : 'var(--muted)' }} />
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>{tmpl.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{tmpl.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 2. Background Color Picker */}
          <div className="sb-control-section">
            <h3 className="sb-control-section-title">Warna latar</h3>
            <div className="sb-swatch-grid">
              {BG_PRESETS.map((swatch) => (
                <button
                  key={swatch.value}
                  type="button"
                  className={`sb-swatch-circle ${bgColor === swatch.value ? 'selected' : ''}`}
                  style={{ backgroundColor: swatch.value }}
                  onClick={() => setBgColor(swatch.value)}
                  title={swatch.name}
                  aria-label={swatch.name}
                />
              ))}
            </div>
          </div>

          {/* 3. Text & Caption Tuning */}
          <div className="sb-control-section">
            <h3 className="sb-control-section-title">Teks dan tanggal</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--muted)' }}>
                  Judul atau teks strip:
                </label>
                <input
                  type="text"
                  maxLength={40}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="SnapBox Studio"
                  className="sb-input"
                  style={{ height: 44, padding: '0 14px' }}
                />
              </div>

              <label className="sb-checkbox-label">
                <input
                  type="checkbox"
                  checked={showDate}
                  onChange={(e) => setShowDate(e.target.checked)}
                  className="sb-checkbox-input"
                />
                <span>Tampilkan tanggal</span>
              </label>

              {showDate && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--muted)' }}>
                    Format tanggal:
                  </label>
                  <input
                    type="text"
                    value={dateText}
                    onChange={(e) => setDateText(e.target.value)}
                    placeholder="9 Nov 2026"
                    className="sb-input"
                    style={{ height: 44, padding: '0 14px' }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* 4. Simple Decoration */}
          <div className="sb-control-section">
            <h3 className="sb-control-section-title">Hiasan strip</h3>
            <div className="sb-chip-grid">
              {DECORATIONS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  className={`sb-filter-chip ${decoration === d.id ? 'active' : ''}`}
                  onClick={() => setDecoration(d.id)}
                  style={{ gap: 6 }}
                >
                  {d.icon && <Icon name={d.icon} size={14} />}
                  <span>{d.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Actions Bar */}
      <div className="sb-actions-bar">
        <button type="button" className="sb-btn-secondary" onClick={onBack}>
          Kembali
        </button>

        <button
          type="button"
          className="sb-btn-primary"
          onClick={() => onContinueToPreview(stripDataUrl, { template, bgColor, caption })}
          disabled={!stripDataUrl}
        >
          <span>Lanjut ke pratinjau</span>
          <Icon name="arrow-right" size={16} />
        </button>
      </div>
    </div>
  );
}
````

#### FILE: `frontend/src/components/strip/FinalStripPreview.jsx`
- **Ukuran**: 5,710 bytes | **Baris**: 184 | **Git**: `tracked` | **SHA-256**: `5bb285efdb655669c5f6665ab97add652a767248080587ef25a60f1b3adc62f3` | **Status**: Verbatim utuh (tanpa secret)

````jsx
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { savePhotoSession } from '../../services/auth';
import Icon from '../Icon';

export default function FinalStripPreview({
  stripDataUrl,
  originalPhotos = [],
  editedPhotos = [],
  templateName = 'classic_vertical',
  backgroundColor = '#FFFFFF',
  caption = 'SnapBox Studio',
  onBackToComposer,
  onBackToEditor,
  onNewSession,
  navigate,
}) {
  const { token } = useAuth();
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleDownload = () => {
    if (!stripDataUrl) return;
    const link = document.createElement('a');
    link.download = `SnapBox_PhotoStrip_${Date.now()}.png`;
    link.href = stripDataUrl;
    link.click();
  };

  const handleSaveSession = async () => {
    if (!token) {
      setErrorMsg('Sesi login telah kedaluwarsa. Silakan login kembali.');
      return;
    }
    if (saving || saveSuccess) return;

    setSaving(true);
    setErrorMsg('');

    try {
      const payload = {
        session_name: caption || 'Sesi Photobooth SnapBox',
        template_name: templateName,
        background_color: backgroundColor,
        original_photos: originalPhotos,
        edited_photos: editedPhotos.length > 0 ? editedPhotos : originalPhotos,
        strip_photo: stripDataUrl,
      };

      const result = await savePhotoSession(token, payload);
      setSaveSuccess(result);
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menyimpan sesi ke database.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ width: '100%', maxWidth: 740, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Title Header */}
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ fontSize: 26, fontWeight: 600, color: 'var(--ink)', margin: '0 0 6px', letterSpacing: '-0.02em' }}>
          Pratinjau akhir
        </h2>
        <p style={{ fontSize: 14, color: 'var(--muted)', margin: 0, lineHeight: 1.5 }}>
          Simpan sesi ke galeri akun atau unduh berkas photo strip.
        </p>
      </div>

      {/* Status Line */}
      {saveSuccess && (
        <div className="sb-status-line" style={{ justifyContent: 'center' }}>
          <Icon name="check" size={16} style={{ color: 'var(--accent)' }} />
          <span>
            Sesi berhasil disimpan. Kode sesi: <strong>{saveSuccess.session_code}</strong>.
          </span>
          <button
            type="button"
            className="sb-btn-secondary"
            onClick={() => navigate('/gallery')}
            style={{ height: 32, padding: '0 14px', fontSize: 12, marginLeft: 8 }}
          >
            Buka galeri
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="sb-status-line error" style={{ justifyContent: 'center' }}>
          <Icon name="alert" size={16} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main Preview Card */}
      <div
        style={{
          width: '100%',
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--line)',
          borderRadius: 'var(--r-card)',
          padding: '28px 24px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 22,
        }}
      >
        <div
          style={{
            backgroundColor: 'var(--canvas)',
            border: '1px solid var(--line)',
            borderRadius: 'var(--r-img)',
            padding: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            maxWidth: '100%',
          }}
        >
          <img
            src={stripDataUrl}
            alt="SnapBox Photo Strip Final"
            style={{
              maxWidth: '100%',
              maxHeight: '60vh',
              objectFit: 'contain',
              borderRadius: 'var(--r-img)',
            }}
          />
        </div>

        {/* Primary Action Buttons: Save & Download */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          {!saveSuccess ? (
            <button
              type="button"
              className="sb-btn-primary"
              onClick={handleSaveSession}
              disabled={saving}
            >
              <Icon name="save" size={16} />
              <span>{saving ? 'Menyimpan...' : 'Simpan sesi'}</span>
            </button>
          ) : (
            <div
              className="sb-btn-secondary"
              style={{ cursor: 'default', opacity: 0.9 }}
            >
              <Icon name="check" size={16} style={{ color: 'var(--accent)' }} />
              <span>Sesi sudah tersimpan</span>
            </div>
          )}

          <button
            type="button"
            className="sb-btn-secondary"
            onClick={handleDownload}
          >
            <Icon name="download" size={16} />
            <span>Unduh file PNG</span>
          </button>
        </div>
      </div>

      {/* Bottom Navigation Options */}
      <div className="sb-actions-bar" style={{ justifyContent: 'center', gap: 12 }}>
        <button type="button" className="sb-btn-secondary" onClick={onBackToComposer}>
          Ubah desain strip
        </button>

        <button type="button" className="sb-btn-secondary" onClick={onBackToEditor}>
          Edit filter foto
        </button>

        <button type="button" className="sb-btn-secondary" onClick={onNewSession}>
          Mulai sesi baru
        </button>
      </div>
    </div>
  );
}
````

### 7.7 Frontend Pages

#### FILE: `frontend/src/pages/LoginPage.jsx`
- **Ukuran**: 5,653 bytes | **Baris**: 169 | **Git**: `tracked` | **SHA-256**: `0bd128e4416d9489c13c95fbf8edebe68738d4d97517d83f350928ae31371bf1` | **Status**: Verbatim utuh (tanpa secret)

````jsx
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';

export default function LoginPage({ navigate }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Silakan masukkan email dan password Anda.');
      return;
    }

    setLoading(true);
    try {
      const result = await login(email, password);
      if (result.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Login gagal. Periksa kembali email dan password Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sb-auth-page">
      <div className="sb-auth-shell">
        {/* Left Pane: Form */}
        <div className="sb-auth-form-pane">
          <div className="sb-auth-form-wrap">
            {/* Wordmark */}
            <div
              className="sb-auth-brand"
              onClick={() => navigate('/login')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && navigate('/login')}
            >
              snapbox
            </div>

            {/* Title & Subtitle */}
            <h1 className="sb-auth-title">Masuk</h1>
            <p className="sb-auth-subtitle">
              Masuk ke akun Anda untuk mengelola sesi dan koleksi foto.
            </p>

            {/* Error Banner */}
            {error && (
              <div className="sb-error-banner" role="alert">
                <Icon name="alert" size={18} />
                <span>{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="sb-form">
              {/* Email */}
              <div className="sb-field">
                <label className="sb-label" htmlFor="login-email">
                  Alamat email
                </label>
                <div className="sb-input-wrap">
                  <span className="sb-input-icon">
                    <Icon name="mail" size={18} />
                  </span>
                  <input
                    id="login-email"
                    type="email"
                    required
                    placeholder="nama@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="sb-input"
                    disabled={loading}
                    autoComplete="email"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="sb-field">
                <label className="sb-label" htmlFor="login-password">
                  Kata sandi
                </label>
                <div className="sb-input-wrap">
                  <span className="sb-input-icon">
                    <Icon name="lock" size={18} />
                  </span>
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="sb-input"
                    disabled={loading}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="sb-eye-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  >
                    <Icon name={showPassword ? 'eye-off' : 'eye'} size={18} />
                  </button>
                </div>
              </div>

              {/* Primary Submit Button */}
              <button
                type="submit"
                className="sb-btn-primary"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="sb-spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                    <span>Memverifikasi…</span>
                  </>
                ) : (
                  <span>Masuk</span>
                )}
              </button>
            </form>

            {/* Switch to Register */}
            <div className="sb-auth-switch">
              <span>Belum memiliki akun? </span>
              <button
                type="button"
                className="sb-link"
                onClick={() => navigate('/register')}
              >
                Daftar akun baru
              </button>
            </div>
          </div>
        </div>

        {/* Right Pane: Decorative Photo Strip (Pure CSS) */}
        <div className="sb-auth-strip-pane" aria-hidden="true">
          <div className="sb-decor-strip">
            <div className="sb-decor-frame" />
            <div className="sb-decor-frame" />
            <div className="sb-decor-frame" />
            <div className="sb-decor-frame" />
            <div className="sb-decor-strip-footer">snapbox</div>
          </div>
        </div>
      </div>
    </div>
  );
}
````

#### FILE: `frontend/src/pages/RegisterPage.jsx`
- **Ukuran**: 7,835 bytes | **Baris**: 229 | **Git**: `tracked` | **SHA-256**: `64366f4b5068b6171d2628df50848d241743d389e67af931375dfe0afddfb856` | **Status**: Verbatim utuh (tanpa secret)

````jsx
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';

export default function RegisterPage({ navigate }) {
  const { register } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validations
    if (!fullName.trim()) {
      setError('Nama lengkap tidak boleh kosong.');
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      setError('Masukkan alamat email yang valid.');
      return;
    }

    if (password.length < 6) {
      setError('Kata sandi minimal harus terdiri dari 6 karakter.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok dengan kata sandi.');
      return;
    }

    setLoading(true);
    try {
      await register(email, password, fullName);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Registrasi akun gagal. Silakan coba kembali.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sb-auth-page">
      <div className="sb-auth-shell">
        {/* Left Pane: Form */}
        <div className="sb-auth-form-pane">
          <div className="sb-auth-form-wrap">
            {/* Wordmark */}
            <div
              className="sb-auth-brand"
              onClick={() => navigate('/login')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && navigate('/login')}
            >
              snapbox
            </div>

            {/* Title & Subtitle */}
            <h1 className="sb-auth-title">Buat akun</h1>
            <p className="sb-auth-subtitle">
              Daftar untuk mulai membuat dan menyimpan sesi photobooth Anda.
            </p>

            {/* Error Banner */}
            {error && (
              <div className="sb-error-banner" role="alert">
                <Icon name="alert" size={18} />
                <span>{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="sb-form">
              {/* Full Name */}
              <div className="sb-field">
                <label className="sb-label" htmlFor="register-name">
                  Nama lengkap
                </label>
                <div className="sb-input-wrap">
                  <span className="sb-input-icon">
                    <Icon name="user" size={18} />
                  </span>
                  <input
                    id="register-name"
                    type="text"
                    required
                    placeholder="Budi Santoso"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="sb-input"
                    disabled={loading}
                    autoComplete="name"
                  />
                </div>
              </div>

              {/* Email */}
              <div className="sb-field">
                <label className="sb-label" htmlFor="register-email">
                  Alamat email
                </label>
                <div className="sb-input-wrap">
                  <span className="sb-input-icon">
                    <Icon name="mail" size={18} />
                  </span>
                  <input
                    id="register-email"
                    type="email"
                    required
                    placeholder="nama@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="sb-input"
                    disabled={loading}
                    autoComplete="email"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="sb-field">
                <label className="sb-label" htmlFor="register-password">
                  Kata sandi (minimal 6 karakter)
                </label>
                <div className="sb-input-wrap">
                  <span className="sb-input-icon">
                    <Icon name="lock" size={18} />
                  </span>
                  <input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Minimal 6 karakter"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="sb-input"
                    disabled={loading}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="sb-eye-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  >
                    <Icon name={showPassword ? 'eye-off' : 'eye'} size={18} />
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="sb-field">
                <label className="sb-label" htmlFor="register-confirm-password">
                  Konfirmasi kata sandi
                </label>
                <div className="sb-input-wrap">
                  <span className="sb-input-icon">
                    <Icon name="lock" size={18} />
                  </span>
                  <input
                    id="register-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Ulangi kata sandi"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="sb-input"
                    disabled={loading}
                    autoComplete="new-password"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="sb-btn-primary"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="sb-spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                    <span>Mendaftarkan akun…</span>
                  </>
                ) : (
                  <span>Buat akun</span>
                )}
              </button>
            </form>

            {/* Switch to Login */}
            <div className="sb-auth-switch">
              <span>Sudah memiliki akun? </span>
              <button
                type="button"
                className="sb-link"
                onClick={() => navigate('/login')}
              >
                Masuk di sini
              </button>
            </div>
          </div>
        </div>

        {/* Right Pane: Decorative Photo Strip (Pure CSS) */}
        <div className="sb-auth-strip-pane" aria-hidden="true">
          <div className="sb-decor-strip">
            <div className="sb-decor-frame" />
            <div className="sb-decor-frame" />
            <div className="sb-decor-frame" />
            <div className="sb-decor-frame" />
            <div className="sb-decor-strip-footer">snapbox</div>
          </div>
        </div>
      </div>
    </div>
  );
}
````

#### FILE: `frontend/src/pages/UserDashboard.jsx`
- **Ukuran**: 3,141 bytes | **Baris**: 95 | **Git**: `tracked` | **SHA-256**: `ef2532979f3c9dca42949a07888d72380c34034bf2dd51bab0673c6961fe1a54` | **Status**: Verbatim utuh (tanpa secret)

````jsx
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';

export default function UserDashboard({ navigate }) {
  const { user } = useAuth();

  const firstName =
    user?.fullName?.trim()?.split(' ')[0] ||
    user?.email?.split('@')[0] ||
    'Pengguna';

  return (
    <div className="sb-dash-page">
      <div className="sb-dash-container">
        {/* Header: Greeting & Quick Action */}
        <div className="sb-dash-header">
          <div>
            <h1 className="sb-dash-greeting">Halo, {firstName}</h1>
            <p className="sb-dash-subgreeting">
              Mulai sesi foto baru atau lihat hasil sebelumnya.
            </p>
          </div>
          <button
            type="button"
            className="sb-btn-primary"
            onClick={() => navigate('/camera')}
          >
            <Icon name="camera" size={18} />
            <span>Mulai sesi foto</span>
          </button>
        </div>

        {/* Photobooth Panel (Full width, max 1040px) */}
        <div className="sb-booth-card">
          <div>
            <h2 className="sb-booth-title">Photobooth</h2>
            <p className="sb-booth-desc" style={{ marginTop: 4 }}>
              Ambil 4 foto, pilih filter, lalu simpan sebagai strip.
            </p>
          </div>

          {/* Two tilted CSS-only decorative photo strips */}
          <div className="sb-booth-strip-container" aria-hidden="true">
            <div className="sb-decor-strip tilt-left">
              <div className="sb-decor-frame" />
              <div className="sb-decor-frame" />
              <div className="sb-decor-frame" />
              <div className="sb-decor-frame" />
              <div className="sb-decor-strip-footer">snapbox</div>
            </div>

            <div className="sb-decor-strip tilt-right">
              <div className="sb-decor-frame" />
              <div className="sb-decor-frame" />
              <div className="sb-decor-frame" />
              <div className="sb-decor-frame" />
              <div className="sb-decor-strip-footer">snapbox</div>
            </div>
          </div>

          <div>
            <button
              type="button"
              className="sb-btn-secondary"
              onClick={() => navigate('/camera')}
            >
              <Icon name="camera" size={18} />
              <span>Buka photobooth</span>
            </button>
          </div>
        </div>

        {/* Gallery Section */}
        <div className="sb-gallery-section">
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: 'var(--ink)', margin: '0 0 4px' }}>
              Galeri foto
            </h3>
            <p className="sb-gallery-desc">
              Lihat dan unduh koleksi hasil cetak photo strip sesi terdahulu Anda.
            </p>
          </div>
          <button
            type="button"
            className="sb-btn-secondary"
            onClick={() => navigate('/gallery')}
          >
            <Icon name="image" size={18} />
            <span>Buka galeri</span>
          </button>
        </div>
      </div>
    </div>
  );
}
````

#### FILE: `frontend/src/pages/PhotoboothPage.jsx`
- **Ukuran**: 11,107 bytes | **Baris**: 340 | **Git**: `tracked` | **SHA-256**: `633929cacc77279878bca55e7e42899582de5a261d11d18fbd0beaf4f41d0e35` | **Status**: Verbatim utuh (tanpa secret)

````jsx
import { useState, useRef, useEffect, useCallback } from 'react';
import CameraPreview from '../components/camera/CameraPreview';
import CountdownOverlay from '../components/camera/CountdownOverlay';
import PhotoReview from '../components/camera/PhotoReview';
import PhotoEditor from '../components/editor/PhotoEditor';
import PhotoStripComposer from '../components/strip/PhotoStripComposer';
import FinalStripPreview from '../components/strip/FinalStripPreview';
import Icon from '../components/Icon';

const DEFAULT_TOTAL_PHOTOS = 4;
const COUNTDOWN_SECONDS = 3;

export default function PhotoboothPage({ navigate }) {
  const cameraRef = useRef(null);
  const timerRef = useRef(null);

  // Camera & Stream States
  const [isStreaming, setIsStreaming] = useState(false);
  const [isMirrored, setIsMirrored] = useState(true);
  const [cameraError, setCameraError] = useState('');
  const [flashActive, setFlashActive] = useState(false);

  // Session Flow States: 'ready' | 'running' | 'review' | 'editor' | 'composer' | 'preview'
  const [sessionState, setSessionState] = useState('ready');
  const [photos, setPhotos] = useState([]);
  const [editedPhotos, setEditedPhotos] = useState([]);
  const [stripDataUrl, setStripDataUrl] = useState('');
  const [composerMetadata, setComposerMetadata] = useState({
    template: 'classic_vertical',
    bgColor: '#FFFFFF',
    caption: 'SnapBox Studio',
  });
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [countdown, setCountdown] = useState(COUNTDOWN_SECONDS);
  const [isIntermission, setIsIntermission] = useState(false);

  // Clean up any running countdown timers on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  // Handler when CameraPreview confirms camera has started
  const handleStartCamera = () => {
    setIsStreaming(true);
    setCameraError('');
  };

  // Handler when CameraPreview stops
  const handleStopCamera = () => {
    setIsStreaming(false);
  };

  // Trigger camera flash effect
  const triggerFlash = () => {
    setFlashActive(true);
    setTimeout(() => {
      setFlashActive(false);
    }, 450);
  };

  // Countdown and Auto-Capture Sequence
  const runPhotoSequence = useCallback(
    (photoIdx, currentPhotos) => {
      if (photoIdx >= DEFAULT_TOTAL_PHOTOS) {
        // All photos captured -> transition to review
        setSessionState('review');
        return;
      }

      setCurrentPhotoIndex(photoIdx);
      setIsIntermission(false);

      let currentSec = COUNTDOWN_SECONDS;
      setCountdown(currentSec);

      const countdownInterval = setInterval(() => {
        currentSec -= 1;
        setCountdown(currentSec);

        if (currentSec <= 0) {
          clearInterval(countdownInterval);

          // 1. Trigger Flash
          triggerFlash();

          // 2. Capture Frame from Canvas
          const capturedDataUrl = cameraRef.current?.captureFrame();
          const updatedPhotos = [...currentPhotos, capturedDataUrl];
          setPhotos(updatedPhotos);

          // 3. Check if more photos remain
          const nextIdx = photoIdx + 1;
          if (nextIdx < DEFAULT_TOTAL_PHOTOS) {
            // Show intermission between poses (~1.8 seconds)
            setIsIntermission(true);
            timerRef.current = setTimeout(() => {
              runPhotoSequence(nextIdx, updatedPhotos);
            }, 1800);
          } else {
            // Finished!
            timerRef.current = setTimeout(() => {
              setSessionState('review');
            }, 600);
          }
        }
      }, 1000);

      timerRef.current = countdownInterval;
    },
    []
  );

  // Start a new 4-photo capture session
  const handleStartSession = () => {
    if (!isStreaming) {
      alert('Kamera belum aktif. Silakan nyalakan kamera terlebih dahulu.');
      return;
    }
    setPhotos([]);
    setEditedPhotos([]);
    setStripDataUrl('');
    setSessionState('running');
    runPhotoSequence(0, []);
  };

  // Retake the entire session
  const handleRetake = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setPhotos([]);
    setEditedPhotos([]);
    setStripDataUrl('');
    setSessionState('ready');
    setCurrentPhotoIndex(0);
    setCountdown(COUNTDOWN_SECONDS);
    setIsIntermission(false);
  };

  // Review → Continue to DIP Editor
  const handleReviewContinue = (reviewedPhotos) => {
    setEditedPhotos([...reviewedPhotos]);
    setSessionState('editor');
  };

  // Editor → Back to Review
  const handleEditorBack = () => {
    setSessionState('review');
  };

  // Editor → Continue to Strip Composer
  const handleEditorContinueToStrip = (newEditedPhotos) => {
    setEditedPhotos(newEditedPhotos);
    setSessionState('composer');
  };

  // Composer → Back to Editor
  const handleComposerBack = () => {
    setSessionState('editor');
  };

  // Composer → Continue to Final Preview
  const handleComposerContinueToPreview = (finalStrip, meta = {}) => {
    setStripDataUrl(finalStrip);
    if (meta.template) setComposerMetadata(meta);
    setSessionState('preview');
  };

  const getStatusLabel = () => {
    switch (sessionState) {
      case 'ready':
      case 'running':
        return 'Langkah 1 dari 4';
      case 'review':
        return 'Langkah 1 dari 4';
      case 'editor':
        return 'Langkah 2 dari 4';
      case 'composer':
        return 'Langkah 3 dari 4';
      case 'preview':
        return 'Langkah 4 dari 4';
      default:
        return '';
    }
  };

  return (
    <div className="sb-cam-page">
      <div className="sb-cam-container">
        {/* Top Breadcrumb & Status */}
        <div className="sb-cam-topbar">
          <button
            type="button"
            className="sb-cam-backlink"
            onClick={() => navigate('/dashboard')}
          >
            Kembali ke dashboard
          </button>
          <div className="sb-cam-status-pill">
            <span>{getStatusLabel()}</span>
          </div>
        </div>

        {/* ─── Stage 1: LIVE CAMERA & RUNNING CAPTURE ─── */}
        {(sessionState === 'ready' || sessionState === 'running') && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Header Title */}
            <div className="sb-cam-header">
              <h1 className="sb-cam-title">Studio photobooth</h1>
              <p className="sb-cam-desc">
                {sessionState === 'running'
                  ? 'Sesi otomatis sedang berlangsung. Bersiaplah untuk setiap countdown.'
                  : 'Posisikan diri Anda di depan kamera lalu tekan tombol untuk memulai sesi 4 foto.'}
              </p>
            </div>

            {/* Camera Viewfinder */}
            <CameraPreview
              ref={cameraRef}
              isStreaming={isStreaming}
              cameraError={cameraError}
              isMirrored={isMirrored}
              flashActive={flashActive}
              onStartCamera={handleStartCamera}
              onStopCamera={handleStopCamera}
            >
              {sessionState === 'running' && (
                <CountdownOverlay
                  countdown={countdown}
                  currentPhotoIndex={currentPhotoIndex}
                  totalPhotos={DEFAULT_TOTAL_PHOTOS}
                  isIntermission={isIntermission}
                />
              )}
            </CameraPreview>

            {/* Camera Control Toolbar (Only in Ready State) */}
            {sessionState === 'ready' && (
              <div className="sb-cam-controls">
                {/* Mirror Toggle Button */}
                <button
                  type="button"
                  className="sb-btn-secondary"
                  onClick={() => setIsMirrored(!isMirrored)}
                  title="Cerminkan tampilan kamera"
                >
                  <Icon name="refresh" size={16} />
                  <span>{isMirrored ? 'Cermin: Aktif' : 'Cermin: Mati'}</span>
                </button>

                {/* Primary Start Session Button */}
                <button
                  type="button"
                  className="sb-btn-primary"
                  onClick={handleStartSession}
                  disabled={!isStreaming}
                  style={{ height: 48, padding: '0 32px' }}
                >
                  <Icon name="camera" size={18} />
                  <span>Mulai sesi foto (4 foto)</span>
                </button>

                {/* Camera Power Toggle Button */}
                <button
                  type="button"
                  className="sb-btn-secondary"
                  onClick={() => {
                    if (isStreaming) {
                      cameraRef.current?.stopStream();
                    } else {
                      cameraRef.current?.startStream();
                    }
                  }}
                >
                  <Icon name={isStreaming ? 'x' : 'camera'} size={16} />
                  <span>{isStreaming ? 'Matikan kamera' : 'Nyalakan kamera'}</span>
                </button>
              </div>
            )}

            {/* Pose Tips Card */}
            {sessionState === 'ready' && (
              <div className="sb-cam-tips">
                <Icon name="timer" size={16} style={{ color: 'var(--accent)' }} />
                <span>
                  Sesi memotret 4 foto berturut-turut dengan jeda countdown 3 detik.
                </span>
              </div>
            )}
          </div>
        )}

        {/* ─── Stage 2: PHOTO REVIEW ─── */}
        {sessionState === 'review' && (
          <PhotoReview
            photos={photos}
            onRetake={handleRetake}
            onContinue={handleReviewContinue}
          />
        )}

        {/* ─── Stage 3: DIP PHOTO EDITOR ─── */}
        {sessionState === 'editor' && (
          <PhotoEditor
            originalPhotos={photos}
            onBack={handleEditorBack}
            onContinueToStrip={handleEditorContinueToStrip}
          />
        )}

        {/* ─── Stage 4: PHOTO STRIP COMPOSER ─── */}
        {sessionState === 'composer' && (
          <PhotoStripComposer
            photos={editedPhotos.length > 0 ? editedPhotos : photos}
            onBack={handleComposerBack}
            onContinueToPreview={handleComposerContinueToPreview}
          />
        )}

        {/* ─── Stage 5: FINAL STRIP PREVIEW & DOWNLOAD ─── */}
        {sessionState === 'preview' && (
          <FinalStripPreview
            stripDataUrl={stripDataUrl}
            originalPhotos={photos}
            editedPhotos={editedPhotos}
            templateName={composerMetadata.template}
            backgroundColor={composerMetadata.bgColor}
            caption={composerMetadata.caption}
            onBackToComposer={() => setSessionState('composer')}
            onBackToEditor={() => setSessionState('editor')}
            onNewSession={handleRetake}
            navigate={navigate}
          />
        )}
      </div>
    </div>
  );
}
````

#### FILE: `frontend/src/pages/GalleryPage.jsx`
- **Ukuran**: 21,002 bytes | **Baris**: 576 | **Git**: `tracked` | **SHA-256**: `4d6d7d1fcaaa00163a4a3889fc93e5c7bc82f0f8000772ac727e52dbe091f9a7` | **Status**: Verbatim utuh (tanpa secret)

````jsx
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchUserSessions, fetchSessionDetail, deleteUserSession } from '../services/auth';
import Icon from '../components/Icon';

const API_BASE_URL = 'http://localhost:3001';

/**
 * Component to securely load authenticated photos into Blob URLs
 * Uses Authorization header, displays real human photos, and cleans up Blob URLs on unmount.
 */
function AuthenticatedImage({
  src,
  token,
  alt = 'Foto Photobooth',
  className = '',
  style = {},
  ...props
}) {
  const [blobUrl, setBlobUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!src || !token) {
      setLoading(false);
      return;
    }

    let isMounted = true;
    let objectUrl = null;

    setLoading(true);
    setError(false);

    const fullUrl = src.startsWith('http') ? src : `${API_BASE_URL}${src}`;

    fetch(fullUrl, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.blob();
      })
      .then((blob) => {
        if (!isMounted) return;
        objectUrl = URL.createObjectURL(blob);
        setBlobUrl(objectUrl);
        setLoading(false);
      })
      .catch((err) => {
        if (!isMounted) return;
        console.warn('Gagal memuat gambar terautentikasi:', err.message);
        setError(true);
        setLoading(false);
      });

    return () => {
      isMounted = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [src, token]);

  if (loading) {
    return (
      <div
        className={`sb-gallery-img-placeholder ${className}`}
        style={style}
      >
        <div className="sb-spinner" />
      </div>
    );
  }

  if (error || !blobUrl) {
    return (
      <div
        className={`sb-gallery-img-placeholder sb-gallery-img-error ${className}`}
        style={style}
      >
        <Icon name="image" size={28} style={{ color: 'var(--muted)' }} />
      </div>
    );
  }

  return <img src={blobUrl} alt={alt} className={className} style={style} {...props} />;
}

export default function GalleryPage({ navigate }) {
  const { token } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  // Detail Modal State
  const [selectedSessionId, setSelectedSessionId] = useState(null);
  const [sessionDetail, setSessionDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [photoFilter, setPhotoFilter] = useState('all'); // 'all' | 'edited' | 'original'

  // Load user sessions
  const loadSessions = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setErrorMsg('');

    try {
      const data = await fetchUserSessions(token);
      setSessions(data || []);
    } catch (err) {
      setErrorMsg(err.message || 'Gagal memuat galeri foto Anda.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  // Open Session Detail Modal
  const handleOpenDetail = async (sessionId) => {
    setSelectedSessionId(sessionId);
    setLoadingDetail(true);
    setSessionDetail(null);
    setPhotoFilter('all');

    try {
      const detail = await fetchSessionDetail(token, sessionId);
      setSessionDetail(detail);
    } catch (err) {
      alert(`Gagal memuat detail sesi: ${err.message}`);
      setSelectedSessionId(null);
    } finally {
      setLoadingDetail(false);
    }
  };

  // Close Detail Modal
  const handleCloseDetail = () => {
    setSelectedSessionId(null);
    setSessionDetail(null);
  };

  // Delete Session
  const handleDeleteSession = async (session, e) => {
    if (e) e.stopPropagation();

    const confirmed = window.confirm(
      `Apakah Anda yakin ingin menghapus "${session.session_name || 'Sesi ini'}"? Seluruh foto asli, foto hasil edit, dan photo strip pada server akan dihapus secara permanen.`
    );
    if (!confirmed) return;

    setDeletingId(session.id);
    setFeedback({ type: '', message: '' });

    try {
      await deleteUserSession(token, session.id);
      setFeedback({
        type: 'success',
        message: 'Sesi photobooth dan seluruh file terkait berhasil dihapus.',
      });
      if (selectedSessionId === session.id) {
        handleCloseDetail();
      }
      await loadSessions();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Gagal menghapus sesi.',
      });
    } finally {
      setDeletingId(null);
    }
  };

  // Download strip or individual photo helper via authenticated blob
  const handleDownloadFile = async (downloadUrl, filename = 'SnapBox_Photo.png', e) => {
    if (e) e.stopPropagation();
    try {
      const urlWithParam = downloadUrl.includes('?')
        ? `${downloadUrl}&download=1`
        : `${downloadUrl}?download=1`;
      const fullUrl = `${API_BASE_URL}${urlWithParam}`;

      const res = await fetch(fullUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Gagal mengunduh file dari server.');
      const blob = await res.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      alert(`Gagal mengunduh file: ${err.message}`);
    }
  };

  // Filter individual photos for the modal
  const modalPhotos = useMemo(() => {
    if (!sessionDetail || !sessionDetail.photos) return [];
    if (photoFilter === 'edited') {
      return sessionDetail.photos.filter((p) => p.photo_type === 'edited');
    }
    if (photoFilter === 'original') {
      return sessionDetail.photos.filter((p) => p.photo_type === 'original');
    }
    return sessionDetail.photos;
  }, [sessionDetail, photoFilter]);

  const editedCount = useMemo(() => {
    if (!sessionDetail?.photos) return 0;
    return sessionDetail.photos.filter((p) => p.photo_type === 'edited').length;
  }, [sessionDetail]);

  const originalCount = useMemo(() => {
    if (!sessionDetail?.photos) return 0;
    return sessionDetail.photos.filter((p) => p.photo_type === 'original').length;
  }, [sessionDetail]);

  return (
    <div className="sb-gallery-page">
      <div className="sb-gallery-container">
        {/* Page Header */}
        <div className="sb-gallery-header">
          <div>
            <h1 className="sb-gallery-title">Galeri</h1>
            <p className="sb-gallery-subtitle">
              Semua sesi foto yang sudah disimpan.
              {sessions.length > 0 && (
                <span className="sb-gallery-count"> {sessions.length} strip tersimpan.</span>
              )}
            </p>
          </div>
          <div className="sb-gallery-header-actions">
            <button
              type="button"
              className="sb-btn-secondary"
              onClick={loadSessions}
              disabled={loading}
              title="Muat ulang galeri"
            >
              <Icon name="refresh" size={16} />
              <span>Muat ulang</span>
            </button>
            <button
              type="button"
              className="sb-btn-primary"
              onClick={() => navigate('/camera')}
            >
              <Icon name="camera" size={16} />
              <span>Sesi foto baru</span>
            </button>
          </div>
        </div>

        {/* Feedback */}
        {feedback.message && (
          <div className={`sb-gallery-feedback ${feedback.type === 'error' ? 'error' : 'success'}`}>
            <Icon name={feedback.type === 'error' ? 'alert' : 'check'} size={16} />
            <span>{feedback.message}</span>
          </div>
        )}

        {/* Error */}
        {errorMsg && (
          <div className="sb-gallery-feedback error">
            <Icon name="alert" size={16} />
            <span>{errorMsg} Coba muat ulang halaman.</span>
          </div>
        )}

        {/* Gallery Content */}
        {loading ? (
          <div className="sb-gallery-loading">
            <div className="sb-spinner" />
            <span>Memuat galeri...</span>
          </div>
        ) : sessions.length === 0 ? (
          /* Empty State */
          <div className="sb-gallery-empty">
            <Icon name="film" size={40} style={{ color: 'var(--muted)' }} />
            <h3 className="sb-gallery-empty-title">Belum ada foto tersimpan</h3>
            <p className="sb-gallery-empty-desc">
              Simpan sesi photobooth pertama Anda untuk melihatnya di sini.
            </p>
            <button
              type="button"
              className="sb-btn-primary"
              onClick={() => navigate('/camera')}
            >
              <Icon name="camera" size={16} />
              <span>Mulai sesi foto</span>
            </button>
          </div>
        ) : (
          /* Sessions Grid */
          <div className="sb-gallery-grid">
            {sessions.map((sess) => {
              const isDeleting = deletingId === sess.id;
              const formattedDate = sess.created_at
                ? new Date(sess.created_at).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })
                : '-';

              const templateLabel =
                sess.template_name === 'modern_grid'
                  ? 'Grid 2x2'
                  : sess.template_name === 'vintage_film'
                  ? 'Vintage Film'
                  : 'Klasik Vertikal';

              return (
                <div key={sess.id} className="sb-gallery-card">
                  {/* Thumbnail */}
                  <button
                    type="button"
                    className="sb-gallery-thumb-btn"
                    onClick={() => handleOpenDetail(sess.id)}
                    title="Buka detail sesi"
                  >
                    {sess.strip ? (
                      <AuthenticatedImage
                        src={sess.strip.download_url}
                        token={token}
                        alt={sess.session_name}
                        className="sb-gallery-thumb-img"
                      />
                    ) : (
                      <div className="sb-gallery-thumb-empty">
                        <Icon name="film" size={32} style={{ color: 'var(--muted)' }} />
                      </div>
                    )}
                    <span className="sb-gallery-template-pill">{templateLabel}</span>
                  </button>

                  {/* Card Info */}
                  <div className="sb-gallery-card-info">
                    <div className="sb-gallery-card-name" title={sess.session_name}>
                      {sess.session_name}
                    </div>
                    <div className="sb-gallery-card-meta">
                      <span>{formattedDate}</span>
                      <span className="sb-gallery-card-code">{sess.session_code}</span>
                    </div>
                    <div className="sb-gallery-card-actions">
                      <button
                        type="button"
                        className="sb-gallery-action-btn"
                        onClick={() => handleOpenDetail(sess.id)}
                      >
                        <Icon name="eye" size={14} />
                        <span>Detail</span>
                      </button>

                      {sess.strip && (
                        <button
                          type="button"
                          className="sb-gallery-action-btn"
                          onClick={(e) =>
                            handleDownloadFile(
                              sess.strip.download_url,
                              `SnapBox_${sess.session_code}.png`,
                              e
                            )
                          }
                          title="Unduh photo strip (PNG)"
                        >
                          <Icon name="download" size={14} />
                          <span>Unduh</span>
                        </button>
                      )}

                      <button
                        type="button"
                        className="sb-gallery-action-btn sb-gallery-delete-btn"
                        onClick={(e) => handleDeleteSession(sess, e)}
                        disabled={isDeleting}
                        title="Hapus sesi dari galeri"
                      >
                        {isDeleting ? (
                          <div className="sb-spinner" style={{ width: 12, height: 12, borderWidth: 2 }} />
                        ) : (
                          <Icon name="trash" size={14} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Detail Modal */}
        {selectedSessionId && (
          <div className="sb-modal-overlay" onClick={handleCloseDetail}>
            <div className="sb-gallery-modal" onClick={(e) => e.stopPropagation()}>
              {/* Modal Header */}
              <div className="sb-modal-header">
                <div>
                  <span className="sb-modal-title">
                    {sessionDetail?.session_name || 'Detail sesi'}
                  </span>
                  {sessionDetail?.session_code && (
                    <span className="sb-gallery-modal-code">{sessionDetail.session_code}</span>
                  )}
                </div>
                <button
                  type="button"
                  className="sb-modal-close"
                  onClick={handleCloseDetail}
                  aria-label="Tutup"
                >
                  <Icon name="x" size={18} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="sb-gallery-modal-body">
                {loadingDetail ? (
                  <div className="sb-gallery-loading">
                    <div className="sb-spinner" />
                    <span>Memuat detail foto...</span>
                  </div>
                ) : !sessionDetail ? (
                  <div className="sb-gallery-feedback error">
                    <Icon name="alert" size={16} />
                    <span>Gagal memuat detail sesi.</span>
                  </div>
                ) : (
                  <div className="sb-gallery-detail-layout">
                    {/* Left: Strip */}
                    <div className="sb-gallery-strip-col">
                      <p className="sb-gallery-section-label">Photo strip</p>
                      {sessionDetail.strip ? (
                        <>
                          <div className="sb-gallery-strip-wrap">
                            <AuthenticatedImage
                              src={sessionDetail.strip.download_url}
                              token={token}
                              alt="Photo Strip Final"
                              className="sb-gallery-strip-img"
                            />
                          </div>
                          <button
                            type="button"
                            className="sb-btn-secondary"
                            style={{ width: '100%' }}
                            onClick={() =>
                              handleDownloadFile(
                                sessionDetail.strip.download_url,
                                `SnapBox_Strip_${sessionDetail.session_code}.png`
                              )
                            }
                          >
                            <Icon name="download" size={16} />
                            <span>Unduh photo strip</span>
                          </button>
                        </>
                      ) : (
                        <p style={{ color: 'var(--muted)', fontSize: 13 }}>Strip tidak ditemukan.</p>
                      )}
                    </div>

                    {/* Right: Individual Photos */}
                    <div className="sb-gallery-photos-col">
                      <div className="sb-gallery-photos-header">
                        <p className="sb-gallery-section-label">
                          Foto individual ({sessionDetail.photos.length})
                        </p>
                        {/* Filter Chips */}
                        <div className="sb-chip-grid">
                          <button
                            type="button"
                            className={`sb-filter-chip ${photoFilter === 'all' ? 'active' : ''}`}
                            onClick={() => setPhotoFilter('all')}
                          >
                            Semua ({sessionDetail.photos.length})
                          </button>
                          <button
                            type="button"
                            className={`sb-filter-chip ${photoFilter === 'edited' ? 'active' : ''}`}
                            onClick={() => setPhotoFilter('edited')}
                          >
                            Hasil edit ({editedCount})
                          </button>
                          <button
                            type="button"
                            className={`sb-filter-chip ${photoFilter === 'original' ? 'active' : ''}`}
                            onClick={() => setPhotoFilter('original')}
                          >
                            Foto asli ({originalCount})
                          </button>
                        </div>
                      </div>

                      <div className="sb-gallery-photos-grid">
                        {modalPhotos.map((p, idx) => (
                          <div key={p.id} className="sb-gallery-photo-item">
                            <AuthenticatedImage
                              src={p.download_url}
                              token={token}
                              alt={`Pose ${p.sequence_number || idx + 1}`}
                              className="sb-gallery-photo-img"
                            />
                            <div className="sb-gallery-photo-meta">
                              <span className="sb-gallery-photo-type">
                                {p.photo_type === 'edited' ? 'Edit' : 'Asli'} #{p.sequence_number || idx + 1}
                              </span>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                {p.file_size && (
                                  <span style={{ fontSize: 11, color: 'var(--muted)' }}>
                                    {Math.round(p.file_size / 1024)} KB
                                  </span>
                                )}
                                <button
                                  type="button"
                                  className="sb-gallery-mini-dl"
                                  onClick={() =>
                                    handleDownloadFile(
                                      p.download_url,
                                      `Photo_${p.photo_type}_#${p.sequence_number || idx + 1}.jpg`
                                    )
                                  }
                                  title="Unduh foto ini"
                                >
                                  <Icon name="download" size={12} />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="sb-modal-footer">
                {sessionDetail && (
                  <button
                    type="button"
                    className="sb-gallery-modal-del-btn"
                    onClick={() => handleDeleteSession(sessionDetail)}
                  >
                    <Icon name="trash" size={14} />
                    <span>Hapus sesi ini</span>
                  </button>
                )}
                <button type="button" className="sb-btn-secondary" onClick={handleCloseDetail}>
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
````

#### FILE: `frontend/src/pages/AdminDashboard.jsx`
- **Ukuran**: 25,080 bytes | **Baris**: 594 | **Git**: `tracked` | **SHA-256**: `e9273855326aed3a9dde851266c3c7fd44cef795613d3f94ccfb0b90bbc69b46` | **Status**: Verbatim utuh (tanpa secret)

````jsx
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  fetchAdminUsers,
  updateAdminUserRole,
  fetchAdminStats,
  fetchAdminSessions,
  fetchAdminSessionDetail,
} from '../services/auth';
import Icon from '../components/Icon';

const API_BASE_URL = 'http://localhost:3001';

function formatBytes(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export default function AdminDashboard({ navigate }) {
  const { user, token } = useAuth();
  const [users, setUsers] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', message: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'sessions'

  // Admin Session Inspection Modal
  const [inspectSessionId, setInspectSessionId] = useState(null);
  const [sessionDetail, setSessionDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const loadData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setFeedback({ type: '', message: '' });

    try {
      const [usersData, statsData, sessionsData] = await Promise.all([
        fetchAdminUsers(token),
        fetchAdminStats(token),
        fetchAdminSessions(token).catch(() => []),
      ]);
      setUsers(usersData || []);
      setStats(statsData || null);
      setSessions(sessionsData || []);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Gagal memuat data admin.' });
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle role modification
  const handleToggleRole = async (targetUser) => {
    if (targetUser.id === user.id) {
      setFeedback({
        type: 'error',
        message: 'Demi keamanan, Anda tidak dapat mengubah role akun administrator Anda sendiri.',
      });
      return;
    }

    const newRole = targetUser.role === 'admin' ? 'user' : 'admin';
    const confirmMsg =
      newRole === 'admin'
        ? `Apakah Anda yakin ingin menaikkan "${targetUser.full_name || targetUser.email}" menjadi administrator?`
        : `Apakah Anda yakin ingin menurunkan "${targetUser.full_name || targetUser.email}" menjadi pengguna reguler?`;

    if (!window.confirm(confirmMsg)) return;

    setUpdatingId(targetUser.id);
    setFeedback({ type: '', message: '' });

    try {
      await updateAdminUserRole(token, targetUser.id, newRole);
      setFeedback({
        type: 'success',
        message: `Peran untuk "${targetUser.email}" berhasil diubah menjadi "${newRole}".`,
      });
      await loadData();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Gagal mengubah role pengguna.' });
    } finally {
      setUpdatingId(null);
    }
  };

  // Inspect Session Modal
  const handleInspectSession = async (sessionId) => {
    setInspectSessionId(sessionId);
    setLoadingDetail(true);
    setSessionDetail(null);

    try {
      const detail = await fetchAdminSessionDetail(token, sessionId);
      setSessionDetail(detail);
    } catch (err) {
      alert(`Gagal memuat detail sesi: ${err.message}`);
      setInspectSessionId(null);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleCloseInspect = () => {
    setInspectSessionId(null);
    setSessionDetail(null);
  };

  // Filtered lists
  const filteredUsers = users.filter((u) => {
    const term = searchTerm.toLowerCase();
    const nameMatch = (u.full_name || '').toLowerCase().includes(term);
    const emailMatch = (u.email || '').toLowerCase().includes(term);
    return nameMatch || emailMatch;
  });

  const filteredSessions = sessions.filter((s) => {
    const term = searchTerm.toLowerCase();
    const codeMatch = (s.session_code || '').toLowerCase().includes(term);
    const nameMatch = (s.session_name || '').toLowerCase().includes(term);
    const emailMatch = (s.user_email || '').toLowerCase().includes(term);
    const templateMatch = (s.template_name || '').toLowerCase().includes(term);
    return codeMatch || nameMatch || emailMatch || templateMatch;
  });

  return (
    <div className="sb-admin-page">
      <div className="sb-admin-container">
        {/* Page Header */}
        <div className="sb-admin-header">
          <div>
            <h1 className="sb-admin-title">Admin</h1>
            <p className="sb-admin-subtitle">
              Kelola akun pengguna dan pantau sesi photobooth.
            </p>
          </div>
          <button
            type="button"
            className="sb-btn-secondary"
            onClick={loadData}
            disabled={loading}
          >
            <Icon name="refresh" size={16} />
            <span>{loading ? 'Memuat...' : 'Segarkan'}</span>
          </button>
        </div>

        {/* Feedback */}
        {feedback.message && (
          <div className={`sb-admin-feedback ${feedback.type === 'error' ? 'error' : 'success'}`}>
            <Icon name={feedback.type === 'error' ? 'alert' : 'check'} size={16} />
            <span>{feedback.message}</span>
          </div>
        )}

        {/* Stats Row */}
        {stats && (
          <div className="sb-admin-stats-row">
            <div className="sb-admin-stat">
              <span className="sb-admin-stat-value">{stats.total_accounts ?? users.length}</span>
              <span className="sb-admin-stat-label">Akun terdaftar</span>
            </div>
            <div className="sb-admin-stat-divider" />
            <div className="sb-admin-stat">
              <span className="sb-admin-stat-value">{stats.total_sessions ?? sessions.length}</span>
              <span className="sb-admin-stat-label">Sesi photobooth</span>
            </div>
            <div className="sb-admin-stat-divider" />
            <div className="sb-admin-stat">
              <span className="sb-admin-stat-value">{stats.total_photos ?? 0}</span>
              <span className="sb-admin-stat-label">File foto</span>
            </div>
            <div className="sb-admin-stat-divider" />
            <div className="sb-admin-stat">
              <span className="sb-admin-stat-value">{stats.total_strips ?? 0}</span>
              <span className="sb-admin-stat-label">Photo strip</span>
            </div>
            <div className="sb-admin-stat-divider" />
            <div className="sb-admin-stat">
              <span className="sb-admin-stat-value">{formatBytes(stats.storage_bytes ?? 0)}</span>
              <span className="sb-admin-stat-label">Storage terpakai</span>
            </div>
            <div className="sb-admin-stat-divider" />
            <div className="sb-admin-stat">
              <span className="sb-admin-stat-value">
                {stats.admin_count ?? 1} / {stats.user_count ?? 0}
              </span>
              <span className="sb-admin-stat-label">Admin / Member</span>
            </div>
          </div>
        )}

        {/* Tab Switcher */}
        <div className="sb-admin-tabs">
          <button
            type="button"
            className={`sb-admin-tab ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => { setActiveTab('users'); setSearchTerm(''); }}
          >
            <Icon name="users" size={15} />
            <span>Daftar akun ({users.length})</span>
          </button>
          <button
            type="button"
            className={`sb-admin-tab ${activeTab === 'sessions' ? 'active' : ''}`}
            onClick={() => { setActiveTab('sessions'); setSearchTerm(''); }}
          >
            <Icon name="film" size={15} />
            <span>Sesi photobooth ({sessions.length})</span>
          </button>
        </div>

        {/* Tab 1: Users Table */}
        {activeTab === 'users' && (
          <div className="sb-admin-table-card">
            <div className="sb-admin-table-toolbar">
              <div>
                <h2 className="sb-admin-table-title">Daftar akun pengguna</h2>
                <p className="sb-admin-table-subtitle">
                  Kelola peran akun yang terdaftar di database.
                </p>
              </div>
              <div className="sb-admin-search-wrap">
                <Icon name="search" size={15} style={{ color: 'var(--muted)', flexShrink: 0 }} />
                <input
                  type="text"
                  placeholder="Cari nama atau email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="sb-admin-search-input"
                />
              </div>
            </div>

            {loading ? (
              <div className="sb-admin-loading">
                <div className="sb-spinner" />
                <span>Memuat data pengguna...</span>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="sb-admin-empty">
                <span>Tidak ada pengguna yang sesuai pencarian.</span>
              </div>
            ) : (
              <div className="sb-admin-table-wrap">
                <table className="sb-admin-table">
                  <thead>
                    <tr className="sb-admin-thead-row">
                      <th className="sb-admin-th">Pengguna</th>
                      <th className="sb-admin-th">Email</th>
                      <th className="sb-admin-th">Peran</th>
                      <th className="sb-admin-th">Terdaftar</th>
                      <th className="sb-admin-th sb-admin-th-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => {
                      const isSelf = u.id === user.id;
                      const isAdminUser = u.role === 'admin';
                      const isUpdating = updatingId === u.id;

                      return (
                        <tr key={u.id} className="sb-admin-tr">
                          {/* Name & Avatar */}
                          <td className="sb-admin-td">
                            <div className="sb-admin-user-cell">
                              <div className="sb-admin-avatar">
                                {(u.full_name || u.email || 'U')[0].toUpperCase()}
                              </div>
                              <div>
                                <div className="sb-admin-user-name">
                                  {u.full_name || 'Tanpa Nama'}
                                  {isSelf && <span className="sb-admin-self-pill">Anda</span>}
                                </div>
                                <div className="sb-admin-user-id">ID: {u.id.slice(0, 8)}...</div>
                              </div>
                            </div>
                          </td>

                          {/* Email */}
                          <td className="sb-admin-td">
                            <span className="sb-admin-email">{u.email}</span>
                          </td>

                          {/* Role */}
                          <td className="sb-admin-td">
                            <span className="sb-admin-role-pill">
                              {isAdminUser ? 'Admin' : 'User'}
                            </span>
                          </td>

                          {/* Date */}
                          <td className="sb-admin-td sb-admin-td-nowrap">
                            <span className="sb-admin-date">
                              {u.created_at
                                ? new Date(u.created_at).toLocaleDateString('id-ID', {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric',
                                  })
                                : '-'}
                            </span>
                          </td>

                          {/* Action */}
                          <td className="sb-admin-td sb-admin-td-right">
                            {isSelf ? (
                              <span className="sb-admin-locked">Akun aktif (terkunci)</span>
                            ) : (
                              <button
                                type="button"
                                className={`sb-admin-role-btn ${isAdminUser ? 'demote' : ''}`}
                                onClick={() => handleToggleRole(u)}
                                disabled={isUpdating}
                              >
                                {isUpdating
                                  ? 'Memproses...'
                                  : isAdminUser
                                  ? 'Ubah ke user'
                                  : 'Jadikan admin'}
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Sessions Table */}
        {activeTab === 'sessions' && (
          <div className="sb-admin-table-card">
            <div className="sb-admin-table-toolbar">
              <div>
                <h2 className="sb-admin-table-title">Audit sesi pemotretan</h2>
                <p className="sb-admin-table-subtitle">
                  Semua sesi photobooth dan file tersimpan di storage.
                </p>
              </div>
              <div className="sb-admin-search-wrap">
                <Icon name="search" size={15} style={{ color: 'var(--muted)', flexShrink: 0 }} />
                <input
                  type="text"
                  placeholder="Cari kode, sesi, atau email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="sb-admin-search-input"
                />
              </div>
            </div>

            {loading ? (
              <div className="sb-admin-loading">
                <div className="sb-spinner" />
                <span>Memuat daftar sesi...</span>
              </div>
            ) : filteredSessions.length === 0 ? (
              <div className="sb-admin-empty">
                <span>Belum ada sesi photobooth tersimpan.</span>
              </div>
            ) : (
              <div className="sb-admin-table-wrap">
                <table className="sb-admin-table">
                  <thead>
                    <tr className="sb-admin-thead-row">
                      <th className="sb-admin-th">Kode sesi</th>
                      <th className="sb-admin-th">Nama sesi</th>
                      <th className="sb-admin-th">Pemilik</th>
                      <th className="sb-admin-th">Template</th>
                      <th className="sb-admin-th">Foto</th>
                      <th className="sb-admin-th">Photo strip</th>
                      <th className="sb-admin-th">Tanggal</th>
                      <th className="sb-admin-th sb-admin-th-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSessions.map((s) => (
                      <tr key={s.id} className="sb-admin-tr">
                        {/* Session Code */}
                        <td className="sb-admin-td sb-admin-td-nowrap">
                          <span className="sb-admin-code-pill">{s.session_code || '-'}</span>
                        </td>

                        {/* Session Name */}
                        <td className="sb-admin-td">
                          <span className="sb-admin-session-name">
                            {s.session_name || 'Sesi Photobooth'}
                          </span>
                        </td>

                        {/* Owner */}
                        <td className="sb-admin-td">
                          <div className="sb-admin-owner-name">{s.user_name || 'Tanpa Nama'}</div>
                          <div className="sb-admin-owner-email">{s.user_email}</div>
                        </td>

                        {/* Template */}
                        <td className="sb-admin-td">
                          <span className="sb-admin-template-pill">
                            {s.template_name === 'classic_white'
                              ? 'Classic White'
                              : s.template_name === 'neon_party'
                              ? 'Neon Party'
                              : s.template_name === 'pastel_dream'
                              ? 'Pastel Dream'
                              : s.template_name || 'Default'}
                          </span>
                        </td>

                        {/* Photo Count */}
                        <td className="sb-admin-td sb-admin-td-nowrap">
                          <span className="sb-admin-count-text">{s.photo_count || 4} foto</span>
                        </td>

                        {/* Strip Status */}
                        <td className="sb-admin-td sb-admin-td-nowrap">
                          <span className={`sb-admin-strip-pill ${s.has_strip ? 'has-strip' : ''}`}>
                            {s.has_strip ? `PNG (${s.download_count}x unduh)` : 'Belum ada'}
                          </span>
                        </td>

                        {/* Created At */}
                        <td className="sb-admin-td sb-admin-td-nowrap">
                          <span className="sb-admin-date">
                            {s.created_at
                              ? new Date(s.created_at).toLocaleDateString('id-ID', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })
                              : '-'}
                          </span>
                        </td>

                        {/* Action: Inspect */}
                        <td className="sb-admin-td sb-admin-td-right">
                          <button
                            type="button"
                            className="sb-admin-inspect-btn"
                            onClick={() => handleInspectSession(s.id)}
                          >
                            <Icon name="eye" size={14} />
                            <span>Detail</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Modal: Admin Session Detail */}
        {inspectSessionId && (
          <div className="sb-modal-overlay" onClick={handleCloseInspect}>
            <div className="sb-modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="sb-modal-header">
                <span className="sb-modal-title">Detail file sesi</span>
                <button
                  type="button"
                  className="sb-modal-close"
                  onClick={handleCloseInspect}
                  aria-label="Tutup"
                >
                  <Icon name="x" size={18} />
                </button>
              </div>

              {loadingDetail ? (
                <div className="sb-admin-loading" style={{ padding: '40px 24px' }}>
                  <div className="sb-spinner" />
                  <span>Memuat metadata file...</span>
                </div>
              ) : sessionDetail ? (
                <div className="sb-modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {/* Info Grid */}
                  <div className="sb-admin-info-grid">
                    <div className="sb-admin-info-item">
                      <span className="sb-admin-info-label">Nama sesi</span>
                      <span className="sb-admin-info-val">
                        {sessionDetail.session?.session_name || '-'}
                      </span>
                    </div>
                    <div className="sb-admin-info-item">
                      <span className="sb-admin-info-label">Kode sesi</span>
                      <span className="sb-admin-info-val sb-admin-mono">
                        {sessionDetail.session?.session_code || '-'}
                      </span>
                    </div>
                    <div className="sb-admin-info-item">
                      <span className="sb-admin-info-label">Pemilik akun</span>
                      <span className="sb-admin-info-val">
                        {sessionDetail.user?.full_name || sessionDetail.user?.email || '-'}
                      </span>
                    </div>
                    <div className="sb-admin-info-item">
                      <span className="sb-admin-info-label">Template dan warna</span>
                      <span className="sb-admin-info-val">
                        {sessionDetail.session?.template_name || 'Standard'} (
                        {sessionDetail.session?.background_color || '#FFF'})
                      </span>
                    </div>
                  </div>

                  {/* Strip file */}
                  {sessionDetail.strip && (
                    <div>
                      <h4 className="sb-admin-section-heading">File photo strip (PNG)</h4>
                      <div className="sb-admin-file-row">
                        <div>
                          <div className="sb-admin-file-name">{sessionDetail.strip.filename}</div>
                          <div className="sb-admin-file-meta">
                            {formatBytes(sessionDetail.strip.file_size_bytes)} · {sessionDetail.strip.download_count}x diunduh
                          </div>
                        </div>
                        <a
                          href={`${API_BASE_URL}/api/photos/strips/${sessionDetail.strip.id}/download?token=${token}&download=1`}
                          target="_blank"
                          rel="noreferrer"
                          className="sb-btn-secondary"
                          style={{ textDecoration: 'none', height: 36, padding: '0 14px', fontSize: 13 }}
                        >
                          <Icon name="download" size={14} />
                          <span>Unduh strip</span>
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Photos list */}
                  <div>
                    <h4 className="sb-admin-section-heading">
                      File foto tersimpan ({sessionDetail.photos_count || 0} file)
                    </h4>
                    <div className="sb-admin-photos-list">
                      {(sessionDetail.photos || []).map((p) => (
                        <div key={p.id} className="sb-admin-photo-row">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span className="sb-admin-photo-type-pill">
                              {p.photo_type ? p.photo_type : 'photo'}
                            </span>
                            <span className="sb-admin-file-name">{p.file_name}</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <span className="sb-admin-file-meta">{formatBytes(p.file_size)}</span>
                            <a
                              href={`${API_BASE_URL}/api/photos/${p.id}/download?token=${token}&download=1`}
                              target="_blank"
                              rel="noreferrer"
                              className="sb-btn-secondary"
                              style={{ textDecoration: 'none', height: 30, padding: '0 10px', fontSize: 12 }}
                            >
                              <Icon name="download" size={12} />
                              <span>Unduh</span>
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}

              <div className="sb-modal-footer">
                <button type="button" className="sb-btn-secondary" onClick={handleCloseInspect}>
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
````

### 7.8 Frontend Global Stylesheet

#### FILE: `frontend/src/theme.css`
- **Ukuran**: 52,779 bytes | **Baris**: 2735 | **Git**: `tracked` | **SHA-256**: `5f6e02090104ea4db1098a84fad575565a5859999c1ee4b7bf7edf5f1f6fb185` | **Status**: Verbatim utuh (tanpa secret)

````css
/**
 * SnapBox — Theme CSS (Phase C)
 * Modern minimalist, clean, elegant design tokens and scoped utility classes.
 */

/* ─── Typography & Fonts ───────────────────────────────────────────────────── */
@font-face {
  font-family: 'Instrument Sans';
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url('/fonts/instrument-sans-400.woff2') format('woff2');
}

@font-face {
  font-family: 'Instrument Sans';
  font-style: normal;
  font-weight: 500;
  font-display: swap;
  src: url('/fonts/instrument-sans-500.woff2') format('woff2');
}

@font-face {
  font-family: 'Instrument Sans';
  font-style: normal;
  font-weight: 600;
  font-display: swap;
  src: url('/fonts/instrument-sans-600.woff2') format('woff2');
}

/* ─── Design Tokens (Light Theme Default) ──────────────────────────────────── */
:root {
  --canvas: #F8F3F4;
  --surface: #FFFFFF;
  --ink: #2A2326;
  --muted: #7A6E72;
  --line: #EADFE1;
  --accent: #C93F63;
  --danger: #B42318;
  --danger-bg: #FEF3F2;

  --r-input: 12px;
  --r-card: 20px;
  --r-pill: 999px;

  --font-family: 'Instrument Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --transition: 140ms ease;
}

/* ─── Dark Theme (.theme-dark) ─────────────────────────────────────────────── */
.theme-dark {
  --canvas: #121113;
  --surface: #1B1A1D;
  --ink: #F4F1F2;
  --muted: #9C969B;
  --line: #2C2A2F;
  --accent: #E0627F;
  --danger: #F87171;
  --danger-bg: #2C181A;
}

/* ─── Global Reset & Base Styles ───────────────────────────────────────────── */
*, *::before, *::after {
  box-sizing: border-box;
}

html, body {
  margin: 0;
  padding: 0;
  background-color: var(--canvas);
  color: var(--ink);
  font-family: var(--font-family);
  font-size: 15px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

button, input, select, textarea {
  font-family: inherit;
  font-size: inherit;
}

/* Focus-visible ring */
button:focus-visible,
a:focus-visible,
input:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

/* ─── Keyframe Animations ─────────────────────────────────────────────────── */
@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes countdownPulse {
  0% { transform: scale(0.6); opacity: 0; }
  50% { transform: scale(1.15); opacity: 1; }
  100% { transform: scale(1); opacity: 1; }
}

@keyframes cameraFlash {
  0% { opacity: 0.95; }
  100% { opacity: 0; }
}

/* Prefers reduced motion */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}

/* ─── Buttons & Chips (Always Pill) ────────────────────────────────────────── */
.sb-btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  padding: 0 24px;
  background-color: var(--ink);
  color: var(--canvas);
  border: 1px solid var(--ink);
  border-radius: var(--r-pill);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: opacity var(--transition), background-color var(--transition);
  white-space: nowrap;
  user-select: none;
}

.sb-btn-primary:hover:not(:disabled) {
  opacity: 0.88;
}

.sb-btn-primary:active:not(:disabled) {
  opacity: 0.78;
}

.sb-btn-primary:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.sb-btn-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  padding: 0 20px;
  background-color: transparent;
  color: var(--ink);
  border: 1px solid var(--line);
  border-radius: var(--r-pill);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: border-color var(--transition), color var(--transition), background-color var(--transition);
  white-space: nowrap;
  user-select: none;
}

.sb-btn-secondary:hover:not(:disabled) {
  border-color: var(--ink);
}

.sb-btn-secondary:active:not(:disabled) {
  background-color: var(--surface);
}

.sb-btn-secondary:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.sb-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: var(--r-pill);
  border: 1px solid var(--line);
  background-color: var(--surface);
  color: var(--muted);
  font-size: 12px;
  font-weight: 500;
  user-select: none;
}

/* ─── Navbar Component ─────────────────────────────────────────────────────── */
.sb-navbar {
  height: 64px;
  background-color: var(--surface);
  border-bottom: 1px solid var(--line);
  position: sticky;
  top: 0;
  z-index: 50;
  padding: 0 24px;
}

.sb-navbar-container {
  max-width: 1040px;
  margin: 0 auto;
  padding: 0;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.sb-brand-wordmark {
  font-size: 20px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--ink);
  text-decoration: none;
  cursor: pointer;
  user-select: none;
  display: inline-flex;
  align-items: center;
  border-radius: var(--r-pill);
}

.sb-nav {
  display: flex;
  align-items: center;
  height: 100%;
  min-width: 0;
  overflow: visible;
}

.sb-nav-links {
  display: flex;
  align-items: center;
  gap: 4px;
  height: 100%;
  min-width: 0;
}

.sb-nav-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 64px;
  padding: 0 12px;
  border: none;
  background: transparent;
  color: var(--muted);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  transition: color var(--transition), border-color var(--transition);
  white-space: nowrap;
}

.sb-nav-link:hover {
  color: var(--ink);
}

.sb-nav-link.active {
  color: var(--ink);
  border-bottom-color: var(--accent);
  font-weight: 600;
}

.sb-nav-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-left: 12px;
  padding-left: 12px;
  border-left: 1px solid var(--line);
  flex-shrink: 0;
}

.sb-user-pill {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 3px 10px 3px 4px;
  border: 1px solid var(--line);
  border-radius: var(--r-pill);
  background-color: var(--surface);
  color: var(--ink);
  cursor: pointer;
  user-select: none;
  font-family: inherit;
  transition: border-color var(--transition);
}

.sb-user-pill:hover {
  border-color: var(--ink);
}

.sb-user-pill:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.sb-user-pill-chevron {
  color: var(--muted);
  transition: transform var(--transition);
}

.sb-user-pill[aria-expanded="true"] .sb-user-pill-chevron {
  transform: rotate(180deg);
}

.sb-user-avatar {
  width: 26px;
  height: 26px;
  border-radius: var(--r-pill);
  background-color: var(--canvas);
  color: var(--ink);
  font-size: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--line);
}

.sb-user-name {
  font-size: 13px;
  font-weight: 500;
  color: var(--ink);
  max-width: 110px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sb-logout-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 12px;
  border-radius: var(--r-pill);
  border: 1px solid var(--line);
  background-color: transparent;
  color: var(--muted);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: color var(--transition), border-color var(--transition);
  white-space: nowrap;
}

.sb-logout-btn:hover {
  color: var(--ink);
  border-color: var(--ink);
}

.sb-guest-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 36px;
  padding: 0 16px;
  border-radius: var(--r-pill);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition);
  white-space: nowrap;
}

.sb-guest-btn-outline {
  border: 1px solid var(--line);
  background-color: transparent;
  color: var(--ink);
}

.sb-guest-btn-outline:hover {
  border-color: var(--ink);
}

.sb-guest-btn-solid {
  border: 1px solid var(--ink);
  background-color: var(--ink);
  color: var(--canvas);
}

.sb-guest-btn-solid:hover {
  opacity: 0.88;
}

@media (max-width: 860px) {
  .sb-nav-links {
    overflow-x: auto;
    overflow-y: hidden;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
  }

  .sb-nav-links::-webkit-scrollbar {
    display: none;
  }
}

@media (max-width: 720px) {
  .sb-navbar {
    padding: 0 16px;
  }
  .sb-user-name {
    display: none;
  }
  .sb-user-pill-chevron {
    display: none;
  }
  .sb-user-pill {
    padding: 3px;
  }
  .sb-nav-link span:not(.sb-icon) {
    display: none;
  }
  .sb-nav-link {
    padding: 0 8px;
  }
  .sb-logout-btn span:not(.sb-icon) {
    display: none;
  }
  .sb-logout-btn {
    padding: 0 8px;
  }
  .sb-profile-menu {
    position: fixed;
    top: 72px;
    right: 16px;
    width: min(300px, calc(100vw - 32px));
  }
}

/* ─── Auth (Login & Register) Layout ───────────────────────────────────────── */
.sb-auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 20px;
  background-color: var(--canvas);
}

.sb-auth-shell {
  width: 100%;
  max-width: 860px;
  min-height: 540px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  background-color: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-card);
  overflow: hidden;
}

.sb-auth-form-pane {
  padding: 44px 40px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.sb-auth-form-wrap {
  width: 100%;
  max-width: 380px;
  margin: 0 auto 0 0;
  text-align: left;
}

.sb-auth-brand {
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--ink);
  margin-bottom: 24px;
  cursor: pointer;
  user-select: none;
  display: inline-block;
}

.sb-auth-title {
  font-size: 28px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--ink);
  margin: 0 0 6px;
  line-height: 1.25;
}

.sb-auth-subtitle {
  font-size: 14px;
  color: var(--muted);
  margin: 0 0 24px;
  line-height: 1.5;
}

.sb-auth-strip-pane {
  background-color: var(--canvas);
  border-left: 1px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 24px;
  user-select: none;
}

/* Shared CSS-only vertical photo strip */
.sb-decor-strip {
  width: 136px;
  background-color: var(--surface);
  border: 1px solid var(--line);
  border-radius: 6px;
  padding: 12px 10px 18px 10px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  transition: transform var(--transition);
}

.sb-decor-strip.tilt-left {
  transform: rotate(-6deg);
}

.sb-decor-strip.tilt-right {
  transform: rotate(5deg);
}

.sb-decor-frame {
  width: 100%;
  aspect-ratio: 4 / 3;
  background-color: var(--canvas);
  border: 1px solid var(--line);
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sb-decor-strip-footer {
  text-align: center;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: var(--muted);
  margin-top: 4px;
}

@media (max-width: 860px) {
  .sb-auth-shell {
    grid-template-columns: 1fr;
    max-width: 440px;
    min-height: auto;
  }
  .sb-auth-strip-pane {
    display: none;
  }
  .sb-auth-form-pane {
    padding: 36px 28px;
  }
  .sb-auth-form-wrap {
    max-width: 100%;
  }
}

@media (max-width: 480px) {
  .sb-auth-page {
    padding: 16px 12px;
  }
  .sb-auth-shell {
    border-radius: var(--r-input);
  }
  .sb-auth-form-pane {
    padding: 28px 18px;
  }
}

/* ─── Form Inputs ──────────────────────────────────────────────────────────── */
.sb-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  text-align: left;
}

.sb-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.sb-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--ink);
}

.sb-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.sb-input-icon {
  position: absolute;
  left: 12px;
  color: var(--muted);
  pointer-events: none;
  display: flex;
  align-items: center;
}

.sb-input {
  width: 100%;
  height: 44px;
  padding: 0 40px 0 38px;
  border-radius: var(--r-input);
  border: 1px solid var(--line);
  background-color: var(--canvas);
  color: var(--ink);
  font-size: 14px;
  outline: none;
  transition: border-color var(--transition);
}

.sb-input:hover {
  border-color: var(--muted);
}

.sb-input:focus {
  border-color: var(--accent);
}

.sb-input:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.sb-eye-btn {
  position: absolute;
  right: 6px;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  border-radius: var(--r-pill);
  color: var(--muted);
  cursor: pointer;
  padding: 0;
  transition: color var(--transition);
}

.sb-eye-btn:hover {
  color: var(--ink);
}

.sb-error-banner {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  border-radius: var(--r-input);
  background-color: var(--danger-bg);
  border: 1px solid var(--line);
  color: var(--danger);
  font-size: 13px;
  line-height: 1.45;
  margin-bottom: 20px;
  text-align: left;
}

.sb-error-banner .sb-icon {
  margin-top: 2px;
  color: var(--danger);
}

.sb-auth-switch {
  margin-top: 24px;
  font-size: 14px;
  color: var(--muted);
}

.sb-link {
  background: none;
  border: none;
  padding: 0;
  color: var(--accent);
  font-weight: 500;
  cursor: pointer;
  font-size: inherit;
  text-decoration: none;
  transition: text-decoration var(--transition);
}

.sb-link:hover {
  text-decoration: underline;
}

/* ─── User Dashboard Styles ────────────────────────────────────────────────── */
.sb-dash-page {
  min-height: calc(100vh - 64px);
  background-color: var(--canvas);
  padding: 40px 24px 60px;
}

.sb-dash-container {
  max-width: 1040px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.sb-dash-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
}

.sb-dash-greeting {
  font-size: 30px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--ink);
  margin: 0 0 4px;
  line-height: 1.25;
}

.sb-dash-subgreeting {
  font-size: 15px;
  color: var(--muted);
  margin: 0;
  line-height: 1.5;
}

.sb-dash-main-grid {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: 28px;
  align-items: start;
}

/* Photobooth Hero Panel (Single card) */
.sb-booth-card {
  background-color: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-card);
  padding: 36px 32px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.sb-booth-strip-container {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 16px 0 24px;
}

.sb-booth-title {
  font-size: 20px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--ink);
  margin: 0;
}

.sb-booth-desc {
  font-size: 14px;
  color: var(--muted);
  margin: 0;
  line-height: 1.5;
}

/* Account Info List */
.sb-account-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-top: 4px;
}

.sb-account-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--ink);
  margin: 0;
}

.sb-account-list {
  display: flex;
  flex-direction: column;
}

.sb-account-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 0;
  border-bottom: 1px solid var(--line);
}

.sb-account-row:first-child {
  padding-top: 0;
}

.sb-account-label {
  font-size: 12px;
  color: var(--muted);
  font-weight: 500;
}

.sb-account-val {
  font-size: 14px;
  color: var(--ink);
  font-weight: 500;
  word-break: break-all;
}

.sb-account-val.mono {
  font-family: monospace;
  font-size: 11px;
  color: var(--muted);
}

.sb-account-note {
  font-size: 12px;
  color: var(--muted);
  line-height: 1.45;
  margin-top: 8px;
}

/* Gallery row section */
.sb-gallery-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 24px 28px;
  border: 1px solid var(--line);
  border-radius: var(--r-card);
  background-color: var(--surface);
  flex-wrap: wrap;
}

.sb-gallery-desc {
  font-size: 14px;
  color: var(--muted);
  margin: 0;
}

@media (max-width: 860px) {
  .sb-dash-main-grid {
    grid-template-columns: 1fr;
  }
}

/* ─── Photobooth & Camera Screens ──────────────────────────────────────────── */
.sb-cam-page {
  min-height: calc(100vh - 64px);
  background-color: var(--canvas);
  color: var(--ink);
  padding: 28px 24px 48px;
}

.sb-cam-container {
  max-width: 1040px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.sb-cam-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.sb-cam-backlink {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  color: var(--muted);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  padding: 6px 0;
  transition: color var(--transition);
}

.sb-cam-backlink:hover {
  color: var(--ink);
}

.sb-cam-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 14px;
  border-radius: var(--r-pill);
  border: 1px solid var(--line);
  background-color: var(--surface);
  color: var(--muted);
  font-size: 13px;
  font-weight: 500;
}

.sb-cam-header {
  text-align: center;
}

.sb-cam-title {
  font-size: 28px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--ink);
  margin: 0 0 6px;
}

.sb-cam-desc {
  font-size: 14px;
  color: var(--muted);
  margin: 0 auto;
  max-width: 520px;
  line-height: 1.5;
}

.sb-cam-viewfinder-wrap {
  width: 100%;
  display: flex;
  justify-content: center;
}

.sb-cam-viewfinder {
  position: relative;
  width: 100%;
  max-width: 760px;
  aspect-ratio: 16 / 9;
  background-color: #0A090A;
  border-radius: var(--r-card);
  overflow: hidden;
  border: 1px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: center;
}

.sb-cam-corner {
  position: absolute;
  width: 20px;
  height: 20px;
  z-index: 10;
  pointer-events: none;
  border-color: var(--accent);
}

.sb-cam-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.sb-cam-center-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
  text-align: center;
  background-color: rgba(10, 9, 10, 0.9);
  z-index: 15;
}

.sb-cam-overlay-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--ink);
  margin: 12px 0 6px;
}

.sb-cam-overlay-desc {
  font-size: 13px;
  color: var(--muted);
  max-width: 420px;
  margin: 0 0 20px;
  line-height: 1.5;
}

.sb-cam-controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 8px;
}

.sb-cam-tips {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 12px 20px;
  border: 1px solid var(--line);
  border-radius: var(--r-pill);
  background-color: var(--surface);
  max-width: 620px;
  margin: 0 auto;
  font-size: 13px;
  color: var(--muted);
  text-align: center;
}

/* ─── Countdown Overlay ────────────────────────────────────────────────────── */
.sb-countdown-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: 24px 20px;
  background-color: rgba(10, 9, 10, 0.4);
  pointer-events: none;
  z-index: 20;
}

.sb-countdown-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background-color: rgba(18, 17, 19, 0.75);
  border: 1px solid rgba(255, 255, 255, 0.15);
  color: #FFFFFF;
  padding: 6px 16px;
  border-radius: var(--r-pill);
  font-size: 13px;
  font-weight: 500;
  backdrop-filter: blur(4px);
}

.sb-countdown-num {
  font-size: 72px;
  font-weight: 600;
  color: #FFFFFF;
  line-height: 1;
  letter-spacing: -0.02em;
  text-shadow: 0 2px 16px rgba(0, 0, 0, 0.6);
  animation: countdownPulse 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.sb-countdown-hint {
  font-size: 16px;
  font-weight: 500;
  color: #FFFFFF;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.6);
  margin-top: 8px;
}

.sb-countdown-progress {
  display: flex;
  align-items: center;
  gap: 10px;
  background-color: rgba(18, 17, 19, 0.75);
  border: 1px solid rgba(255, 255, 255, 0.15);
  padding: 8px 16px;
  border-radius: var(--r-pill);
}

.sb-countdown-dot {
  width: 10px;
  height: 10px;
  border-radius: var(--r-pill);
  border: 1px solid rgba(255, 255, 255, 0.3);
  transition: all var(--transition);
}

.sb-countdown-dot.active {
  background-color: var(--accent);
  border-color: var(--accent);
  transform: scale(1.2);
}

.sb-countdown-dot.captured {
  background-color: #FFFFFF;
  border-color: #FFFFFF;
}

/* ─── Photo Review ─────────────────────────────────────────────────────────── */
.sb-review-container {
  width: 100%;
  max-width: 820px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
}

.sb-review-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  width: 100%;
}

.sb-review-card {
  background-color: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-card);
  overflow: hidden;
  cursor: pointer;
  transition: border-color var(--transition);
}

.sb-review-card:hover {
  border-color: var(--accent);
}

.sb-review-imgwrap {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  background-color: #0A090A;
  overflow: hidden;
}

.sb-review-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.sb-review-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  background-color: rgba(18, 17, 19, 0.75);
  border: 1px solid rgba(255, 255, 255, 0.15);
  color: #FFFFFF;
  padding: 3px 10px;
  border-radius: var(--r-pill);
  font-size: 11px;
  font-weight: 500;
  backdrop-filter: blur(4px);
}

.sb-review-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  flex-wrap: wrap;
  width: 100%;
}

/* ─── Two-Column Workspace (Editor & Composer) ────────────────────────────── */
.sb-workspace-grid {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 28px;
  align-items: start;
  width: 100%;
}

@media (max-width: 860px) {
  .sb-workspace-grid {
    grid-template-columns: 1fr;
  }
}

.sb-preview-area {
  background-color: var(--canvas);
  border: 1px solid var(--line);
  border-radius: var(--r-card);
  padding: 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 440px;
  position: relative;
}

.sb-control-panel {
  background-color: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-card);
  padding: 24px;
  display: flex;
  flex-direction: column;
}

.sb-control-section {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 20px 0;
  border-bottom: 1px solid var(--line);
}

.sb-control-section:first-child {
  padding-top: 0;
}

.sb-control-section:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.sb-control-section-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--ink);
  margin: 0;
}

/* Sliders */
.sb-slider-wrap {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.sb-slider-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.sb-slider-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--muted);
}

.sb-slider-val {
  font-size: 13px;
  font-weight: 600;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
}

.sb-range-input {
  width: 100%;
  height: 6px;
  accent-color: var(--accent);
  background: var(--line);
  border-radius: var(--r-pill);
  outline: none;
  cursor: pointer;
}

.sb-checkbox-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 500;
  color: var(--ink);
  cursor: pointer;
  user-select: none;
}

.sb-checkbox-input {
  width: 16px;
  height: 16px;
  accent-color: var(--accent);
  cursor: pointer;
}

/* Filter Chips */
.sb-chip-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.sb-filter-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 36px;
  padding: 0 16px;
  border-radius: var(--r-pill);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  border: 1px solid var(--line);
  background-color: transparent;
  color: var(--ink);
  transition: all var(--transition);
  user-select: none;
}

.sb-filter-chip:hover {
  border-color: var(--ink);
}

.sb-filter-chip.active {
  background-color: var(--ink);
  color: var(--canvas);
  border-color: var(--ink);
}

/* Color Swatches */
.sb-swatch-grid {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.sb-swatch-circle {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1px solid var(--muted);
  cursor: pointer;
  padding: 0;
  outline: none;
  transition: transform var(--transition), box-shadow var(--transition);
}

.sb-swatch-circle:hover {
  transform: scale(1.1);
}

.sb-swatch-circle.selected {
  box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px var(--accent);
}

/* Template Selection Cards */
.sb-template-option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: var(--r-input);
  border: 1px solid var(--line);
  background-color: transparent;
  cursor: pointer;
  transition: border-color var(--transition);
  user-select: none;
}

.sb-template-option:hover {
  border-color: var(--muted);
}

.sb-template-option.selected {
  border-width: 1.5px;
  border-color: var(--accent);
}

/* Actions Bar */
.sb-actions-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-top: 24px;
  border-top: 1px solid var(--line);
  margin-top: 24px;
  flex-wrap: wrap;
  width: 100%;
}

/* Status Line (FinalStripPreview) */
.sb-status-line {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
  color: var(--ink);
  margin-bottom: 16px;
  width: 100%;
}

.sb-status-line.error {
  color: var(--danger);
}

/* ─── Modal Dialog ─────────────────────────────────────────────────────────── */
.sb-modal-overlay {
  position: fixed;
  inset: 0;
  background-color: rgba(10, 9, 10, 0.8);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 20px;
}

.sb-modal-card {
  background-color: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-card);
  overflow: hidden;
  max-width: 640px;
  width: 100%;
  display: flex;
  flex-direction: column;
}

.sb-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 20px;
  border-bottom: 1px solid var(--line);
}

.sb-modal-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--ink);
}

.sb-modal-close {
  background: none;
  border: none;
  color: var(--muted);
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  border-radius: var(--r-pill);
  transition: color var(--transition);
}

.sb-modal-close:hover {
  color: var(--ink);
}

.sb-modal-img {
  width: 100%;
  max-height: 60vh;
  object-fit: contain;
  background-color: #0A090A;
}

.sb-modal-footer {
  padding: 14px 20px;
  display: flex;
  justify-content: flex-end;
  border-top: 1px solid var(--line);
}

/* ─── Loading & NotFound Screens ───────────────────────────────────────────── */
.sb-loading-screen {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  background-color: var(--canvas);
}

.sb-spinner {
  width: 24px;
  height: 24px;
  border: 2px solid var(--line);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

.sb-loading-text {
  font-size: 14px;
  color: var(--muted);
  font-weight: 500;
}

.sb-not-found-screen {
  min-height: calc(100vh - 64px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
  text-align: center;
  background-color: var(--canvas);
}

.sb-not-found-card {
  max-width: 400px;
  width: 100%;
  padding: 32px 24px;
  background-color: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-card);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.sb-not-found-title {
  font-size: 24px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--ink);
  margin: 0 0 8px;
}

.sb-not-found-desc {
  font-size: 14px;
  color: var(--muted);
  margin: 0 0 24px;
  line-height: 1.5;
}

.sb-not-found-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  padding: 0 22px;
  background-color: var(--ink);
  color: var(--canvas);
  border: 1px solid var(--ink);
  border-radius: var(--r-pill);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: opacity var(--transition);
}

.sb-not-found-btn:hover {
  opacity: 0.88;
}


/* ═══════════════════════════════════════════════════════════════════════════
   GALLERY PAGE
   ═══════════════════════════════════════════════════════════════════════════ */

.sb-gallery-page {
  min-height: calc(100vh - 64px);
  background-color: var(--canvas);
  padding: 32px 24px 56px;
}

.sb-gallery-container {
  max-width: 1040px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.sb-gallery-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.sb-gallery-title {
  font-size: 30px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--ink);
  margin: 0 0 4px;
}

.sb-gallery-subtitle {
  font-size: 14px;
  color: var(--muted);
  margin: 0;
  line-height: 1.5;
}

.sb-gallery-count {
  color: var(--muted);
}

.sb-gallery-header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.sb-gallery-feedback {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-radius: var(--r-input);
  border: 1px solid var(--line);
  font-size: 13px;
  font-weight: 500;
  color: var(--ink);
  background-color: var(--surface);
}

.sb-gallery-feedback.error {
  color: var(--danger);
  background-color: var(--danger-bg);
  border-color: var(--danger);
}

.sb-gallery-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 80px 20px;
  color: var(--muted);
  font-size: 14px;
}

.sb-gallery-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 72px 24px;
  text-align: center;
  background-color: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-card);
}

.sb-gallery-empty-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--ink);
  margin: 4px 0 0;
}

.sb-gallery-empty-desc {
  font-size: 14px;
  color: var(--muted);
  margin: 0 0 8px;
  max-width: 360px;
  line-height: 1.5;
}

.sb-gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 20px;
}

.sb-gallery-card {
  background-color: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-card);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.sb-gallery-thumb-btn {
  position: relative;
  height: 220px;
  background-color: var(--canvas);
  border: none;
  padding: 0;
  cursor: pointer;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
}

.sb-gallery-thumb-btn:hover .sb-gallery-thumb-img {
  opacity: 0.9;
}

.sb-gallery-thumb-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.sb-gallery-thumb-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}

.sb-gallery-template-pill {
  position: absolute;
  bottom: 8px;
  left: 8px;
  background-color: rgba(10, 9, 10, 0.72);
  color: #fff;
  font-size: 11px;
  font-weight: 500;
  padding: 3px 10px;
  border-radius: var(--r-pill);
  border: 1px solid rgba(255,255,255,0.15);
  backdrop-filter: blur(4px);
}

.sb-gallery-card-info {
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}

.sb-gallery-card-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sb-gallery-card-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: var(--muted);
}

.sb-gallery-card-code {
  font-family: monospace;
  font-size: 11px;
  color: var(--muted);
  border: 1px solid var(--line);
  padding: 1px 6px;
  border-radius: 4px;
}

.sb-gallery-card-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  padding-top: 8px;
  border-top: 1px solid var(--line);
  margin-top: auto;
}

.sb-gallery-action-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 30px;
  padding: 0 10px;
  border-radius: var(--r-pill);
  border: 1px solid var(--line);
  background-color: transparent;
  color: var(--muted);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: color var(--transition), border-color var(--transition);
}

.sb-gallery-action-btn:hover {
  color: var(--ink);
  border-color: var(--ink);
}

.sb-gallery-action-btn:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.sb-gallery-delete-btn {
  margin-left: auto;
}

.sb-gallery-delete-btn:hover {
  color: var(--danger);
  border-color: var(--danger);
}

.sb-gallery-img-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--canvas);
  width: 100%;
  height: 100%;
}

.sb-gallery-img-error {
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--canvas);
  width: 100%;
  height: 100%;
  color: var(--muted);
  font-size: 12px;
}

/* Gallery Modal */
.sb-gallery-modal {
  background-color: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-card);
  max-width: 960px;
  width: 100%;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.sb-gallery-modal-code {
  font-family: monospace;
  font-size: 12px;
  color: var(--muted);
  margin-left: 10px;
}

.sb-gallery-modal-body {
  padding: 24px;
  overflow-y: auto;
  flex: 1;
}

.sb-gallery-modal-del-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 14px;
  border-radius: var(--r-pill);
  border: 1px solid var(--line);
  background-color: transparent;
  color: var(--muted);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: color var(--transition), border-color var(--transition);
}

.sb-gallery-modal-del-btn:hover {
  color: var(--danger);
  border-color: var(--danger);
}

/* Gallery Detail Layout */
.sb-gallery-detail-layout {
  display: grid;
  grid-template-columns: minmax(260px, 320px) 1fr;
  gap: 28px;
}

.sb-gallery-strip-col {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.sb-gallery-section-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--muted);
  margin: 0;
}

.sb-gallery-strip-wrap {
  background-color: var(--canvas);
  border: 1px solid var(--line);
  border-radius: var(--r-input);
  padding: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sb-gallery-strip-img {
  max-height: 50vh;
  max-width: 100%;
  object-fit: contain;
  border-radius: 4px;
}

.sb-gallery-photos-col {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.sb-gallery-photos-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.sb-gallery-photos-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 10px;
}

.sb-gallery-photo-item {
  background-color: var(--canvas);
  border: 1px solid var(--line);
  border-radius: var(--r-input);
  overflow: hidden;
}

.sb-gallery-photo-img {
  width: 100%;
  aspect-ratio: 4/3;
  object-fit: cover;
  display: block;
}

.sb-gallery-photo-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 10px;
}

.sb-gallery-photo-type {
  font-size: 11px;
  font-weight: 500;
  color: var(--muted);
}

.sb-gallery-mini-dl {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: var(--r-pill);
  border: 1px solid var(--line);
  background: transparent;
  color: var(--muted);
  cursor: pointer;
  transition: color var(--transition), border-color var(--transition);
}

.sb-gallery-mini-dl:hover {
  color: var(--ink);
  border-color: var(--ink);
}

@media (max-width: 720px) {
  .sb-gallery-detail-layout {
    grid-template-columns: 1fr;
  }
  .sb-gallery-header {
    flex-direction: column;
    align-items: flex-start;
  }
}

/* ═══════════════════════════════════════════════════════════════════════════
   ADMIN DASHBOARD
   ═══════════════════════════════════════════════════════════════════════════ */

.sb-admin-page {
  min-height: calc(100vh - 64px);
  background-color: var(--canvas);
  padding: 32px 24px 56px;
}

.sb-admin-container {
  max-width: 1040px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.sb-admin-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.sb-admin-title {
  font-size: 30px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--ink);
  margin: 0 0 4px;
}

.sb-admin-subtitle {
  font-size: 14px;
  color: var(--muted);
  margin: 0;
}

.sb-admin-feedback {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-radius: var(--r-input);
  border: 1px solid var(--line);
  font-size: 13px;
  font-weight: 500;
  color: var(--ink);
  background-color: var(--surface);
}

.sb-admin-feedback.error {
  color: var(--danger);
  background-color: var(--danger-bg);
  border-color: var(--danger);
}

/* Stats Row */
.sb-admin-stats-row {
  display: flex;
  align-items: center;
  gap: 0;
  background-color: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-card);
  padding: 20px 28px;
  flex-wrap: wrap;
}

.sb-admin-stat {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 0 20px;
}

.sb-admin-stat:first-child {
  padding-left: 0;
}

.sb-admin-stat-value {
  font-size: 28px;
  font-weight: 600;
  color: var(--ink);
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.sb-admin-stat-label {
  font-size: 13px;
  color: var(--muted);
  font-weight: 500;
}

.sb-admin-stat-divider {
  width: 1px;
  height: 40px;
  background-color: var(--line);
  flex-shrink: 0;
}

/* Tabs */
.sb-admin-tabs {
  display: flex;
  gap: 0;
  border-bottom: 1px solid var(--line);
}

.sb-admin-tab {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 10px 18px;
  border: none;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: var(--muted);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  margin-bottom: -1px;
  transition: color var(--transition), border-color var(--transition);
}

.sb-admin-tab:hover {
  color: var(--ink);
}

.sb-admin-tab.active {
  color: var(--ink);
  border-bottom-color: var(--ink);
}

.sb-admin-tab:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

/* Table Card */
.sb-admin-table-card {
  background-color: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-card);
  overflow: hidden;
}

.sb-admin-table-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  gap: 16px;
  flex-wrap: wrap;
  border-bottom: 1px solid var(--line);
}

.sb-admin-table-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--ink);
  margin: 0 0 2px;
}

.sb-admin-table-subtitle {
  font-size: 13px;
  color: var(--muted);
  margin: 0;
}

.sb-admin-search-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  padding: 0 14px;
  border-radius: var(--r-input);
  border: 1px solid var(--line);
  background-color: var(--canvas);
  min-width: 240px;
  transition: border-color var(--transition);
}

.sb-admin-search-wrap:focus-within {
  border-color: var(--accent);
}

.sb-admin-search-input {
  border: none;
  background: transparent;
  outline: none;
  font-size: 13px;
  color: var(--ink);
  width: 100%;
}

.sb-admin-search-input::placeholder {
  color: var(--muted);
}

.sb-admin-table-wrap {
  overflow-x: auto;
}

.sb-admin-table {
  width: 100%;
  border-collapse: collapse;
}

.sb-admin-thead-row {
  border-bottom: 1px solid var(--line);
}

.sb-admin-th {
  text-align: left;
  padding: 12px 16px;
  font-size: 13px;
  font-weight: 500;
  color: var(--muted);
  white-space: nowrap;
}

.sb-admin-th-right {
  text-align: right;
}

.sb-admin-tr {
  border-bottom: 1px solid var(--line);
  transition: background-color var(--transition);
}

.sb-admin-tr:last-child {
  border-bottom: none;
}

.sb-admin-tr:hover {
  background-color: var(--canvas);
}

.sb-admin-td {
  padding: 14px 16px;
  font-size: 14px;
  color: var(--ink);
  vertical-align: middle;
}

.sb-admin-td-right {
  text-align: right;
}

/* User row */
.sb-admin-user-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.sb-admin-avatar {
  width: 34px;
  height: 34px;
  border-radius: var(--r-input);
  background-color: var(--canvas);
  border: 1px solid var(--line);
  color: var(--ink);
  font-weight: 600;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.sb-admin-user-name {
  font-weight: 500;
  color: var(--ink);
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
}

.sb-admin-self-pill {
  font-size: 11px;
  font-weight: 500;
  color: var(--muted);
  border: 1px solid var(--line);
  padding: 1px 7px;
  border-radius: var(--r-pill);
}

.sb-admin-user-id {
  font-size: 11px;
  color: var(--muted);
  font-family: monospace;
}

.sb-admin-email {
  color: var(--muted);
  font-size: 13px;
  font-family: monospace;
}

.sb-admin-role-pill {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 10px;
  border-radius: var(--r-pill);
  border: 1px solid var(--line);
  font-size: 12px;
  font-weight: 500;
  color: var(--ink);
}

.sb-admin-date {
  color: var(--muted);
  font-size: 13px;
  white-space: nowrap;
}

.sb-admin-locked {
  font-size: 12px;
  color: var(--muted);
  font-style: italic;
}

.sb-admin-role-btn {
  display: inline-flex;
  align-items: center;
  height: 32px;
  padding: 0 12px;
  border-radius: var(--r-pill);
  border: 1px solid var(--line);
  background: transparent;
  color: var(--ink);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: all var(--transition);
}

.sb-admin-role-btn:hover {
  border-color: var(--ink);
}

.sb-admin-role-btn.demote:hover {
  color: var(--danger);
  border-color: var(--danger);
}

.sb-admin-role-btn:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.sb-admin-role-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Session row */
.sb-admin-code-pill {
  font-family: monospace;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink);
  border: 1px solid var(--line);
  padding: 2px 8px;
  border-radius: 4px;
  white-space: nowrap;
  display: inline-block;
}

.sb-admin-session-name {
  font-weight: 500;
  color: var(--ink);
  font-size: 14px;
}

.sb-admin-owner-name {
  font-weight: 500;
  color: var(--ink);
  font-size: 13px;
}

.sb-admin-owner-email {
  color: var(--muted);
  font-size: 12px;
}

.sb-admin-template-pill {
  font-size: 12px;
  color: var(--muted);
  border: 1px solid var(--line);
  padding: 2px 8px;
  border-radius: 4px;
}

.sb-admin-count-text {
  font-size: 13px;
  color: var(--muted);
  white-space: nowrap;
}

.sb-admin-strip-pill {
  display: inline-flex;
  align-items: center;
  white-space: nowrap;
  padding: 3px 12px;
  min-height: 24px;
  height: auto;
  line-height: 1.3;
  border-radius: var(--r-pill);
  font-size: 12px;
  font-weight: 500;
  border: 1px solid var(--line);
  color: var(--muted);
}

.sb-admin-strip-pill.has-strip {
  color: var(--ink);
  border-color: var(--muted);
}

.sb-admin-td-nowrap {
  white-space: nowrap;
}

.sb-admin-inspect-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 30px;
  padding: 0 10px;
  border-radius: var(--r-pill);
  border: 1px solid var(--line);
  background: transparent;
  color: var(--muted);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: color var(--transition), border-color var(--transition);
}

.sb-admin-inspect-btn:hover {
  color: var(--ink);
  border-color: var(--ink);
}

.sb-admin-inspect-btn:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

/* Loading / Empty */
.sb-admin-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 56px 20px;
  color: var(--muted);
  font-size: 14px;
}

.sb-admin-empty {
  padding: 48px;
  text-align: center;
  color: var(--muted);
  font-size: 14px;
}

/* Admin Inspect Modal */
.sb-admin-info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
  background-color: var(--canvas);
  padding: 16px;
  border-radius: var(--r-input);
  border: 1px solid var(--line);
}

.sb-admin-info-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sb-admin-info-label {
  font-size: 11px;
  color: var(--muted);
  font-weight: 500;
}

.sb-admin-info-val {
  font-size: 13px;
  font-weight: 600;
  color: var(--ink);
}

.sb-admin-mono {
  font-family: monospace;
}

.sb-admin-section-heading {
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
  margin: 0 0 10px;
}

.sb-admin-file-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  background-color: var(--canvas);
  border: 1px solid var(--line);
  border-radius: var(--r-input);
}

.sb-admin-file-name {
  font-size: 13px;
  font-weight: 500;
  color: var(--ink);
}

.sb-admin-file-meta {
  font-size: 12px;
  color: var(--muted);
}

.sb-admin-photos-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.sb-admin-photo-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  background-color: var(--canvas);
  border: 1px solid var(--line);
  border-radius: var(--r-input);
}

.sb-admin-photo-type-pill {
  font-size: 11px;
  font-weight: 500;
  color: var(--muted);
  border: 1px solid var(--line);
  padding: 1px 7px;
  border-radius: var(--r-pill);
}

@media (max-width: 720px) {
  .sb-admin-stats-row {
    gap: 16px;
    padding: 16px;
  }
  .sb-admin-stat-divider {
    display: none;
  }
  .sb-admin-stat {
    padding: 0;
  }
  .sb-admin-info-grid {
    grid-template-columns: 1fr;
  }
  .sb-admin-table-toolbar {
    flex-direction: column;
    align-items: flex-start;
  }
  .sb-admin-search-wrap {
    width: 100%;
    min-width: 0;
  }
}


/* ═══════════════════════════════════════════════════════════════════════════
   PROFILE MENU POPUP (FASE E)
   ═══════════════════════════════════════════════════════════════════════════ */

.sb-profile-menu-container {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.sb-profile-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 300px;
  max-width: calc(100vw - 32px);
  background-color: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-card);
  padding: 18px;
  z-index: 100;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.sb-profile-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--line);
}

.sb-profile-avatar {
  width: 38px;
  height: 38px;
  border-radius: var(--r-pill);
  background-color: var(--canvas);
  border: 1px solid var(--line);
  color: var(--ink);
  font-size: 15px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.sb-profile-identity {
  display: flex;
  flex-direction: column;
  gap: 2px;
  overflow: hidden;
}

.sb-profile-fullname {
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sb-profile-email {
  font-size: 12px;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-family: monospace;
}

.sb-profile-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sb-profile-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  gap: 8px;
}

.sb-profile-label {
  color: var(--muted);
  font-size: 12px;
}

.sb-profile-val {
  color: var(--ink);
  font-weight: 500;
}

.sb-profile-val.mono {
  font-family: monospace;
  font-size: 11px;
  color: var(--muted);
}

.sb-profile-note {
  font-size: 11px;
  color: var(--muted);
  line-height: 1.4;
}

.sb-profile-edit-btn {
  display: inline-flex;
  align-items: center;
  font-size: 13px;
  font-weight: 500;
  color: var(--ink);
  background: transparent;
  border: none;
  padding: 0;
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 3px;
  transition: color var(--transition);
}

.sb-profile-edit-btn:hover {
  color: var(--muted);
}

.sb-profile-edit-btn:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.sb-profile-edit-form {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sb-profile-feedback {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: var(--r-input);
  border: 1px solid var(--line);
  font-size: 12px;
  font-weight: 500;
}

.sb-profile-feedback.success {
  color: var(--ink);
  background-color: var(--canvas);
}

.sb-profile-feedback.error {
  color: var(--danger);
  background-color: var(--danger-bg);
  border-color: var(--danger);
}
````

### 7.9 Binary Assets Catalog (3 File)

File biner tidak di-dump sebagai teks, tetapi dicatat secara lengkap untuk kelengkapan manifest:

| Relative Path | MIME / Format | Bytes | Git Status | SHA-256 |
| :--- | :--- | ---: | :--- | :--- |
| `frontend/public/fonts/instrument-sans-400.woff2` | `font/woff2` | 16,860 | `tracked` | `9a91efaa3599a6ef01b2f49e9ec670e3a2f39baeef09c73198f1052cf3bb0850` |
| `frontend/public/fonts/instrument-sans-500.woff2` | `font/woff2` | 17,232 | `tracked` | `9d3547da16d950d12a677c772a3ff9b69846e60e7dcd1b5efd540993f7286532` |
| `frontend/public/fonts/instrument-sans-600.woff2` | `font/woff2` | 17,408 | `tracked` | `efb770916eda95a0e31d80cccde9651d4e8617010b21220e9f227c4820d675da` |
