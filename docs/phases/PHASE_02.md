# PHASE 02 — Local Stabilization, Security Hardening & Core Fixes

> **STATUS FASE:** `VERIFIED` *(Seluruh Acceptance Criteria & Testing Checklist terpenuhi: Runtime API/DB/Docker `12/12 PASS` + Cek Manual UI `VERIFIED (manual UI, oleh Owner)`)* — **MENUNGGU GATE APPROVAL OWNER UNTUK FASE 03** *(FASE 03 BELUM DISETUJUI OWNER)*  
> **BATASAN RUANG LINGKUP MUTLAK:** 100% fokus pada **stabilisasi lingkungan lokal dan gratis (Docker Compose baseline di laptop Owner RAM 16 GB)**. **DILARANG menyentuh public deployment, provisioning cloud, atau layanan berbayar.**

## 1. Nama Fase
`PHASE 02 — Local Stabilization, Security Hardening & Core Fixes`

## 2. Tujuan
Menstabilkan dan mengamankan SnapBox pada lingkungan lokal terlebih dahulu dengan:
1. Menjalankan prosedur **backup konsisten** untuk PostgreSQL, `uploads_data`, dan `n8n_data` (controlled stop, lokasi luar Git repo, verifikasi integritas, dan restore test terisolasi) sebelum menyentuh SQL/migrasi.
2. Melakukan **audit katalog privilege dan pemanggil aktual** terlebih dahulu, lalu menetapkan penyesuaian privilege database secara **bersyarat** serta pembatasan RLS `public.strips` melalui migrasi eksplisit ke database lokal existing (idempotent, dengan rollback, tanpa merusak jalur sah backend, GoTrue, trigger, dan RLS).
3. Menutup risiko P0 dalam ruang lingkup lokal (`SEC-01`, `SEC-02`, `SEC-04`, `CFG-01`) dan risiko paparan jaringan lokal akibat port Docker (`SEC-06` pada `SB-P2-010`) tanpa merusak baseline lokal. *(Catatan: `SEC-03` — rotasi secret sensitif default `.env` — adalah `P0 — PRODUCTION READINESS BLOCKER` yang penanganannya masuk **FASE 04** sebelum public deployment; rotasi lokal terpisah bersifat opsional atas persetujuan Owner).*
4. Memperbaiki bug integritas data & UI inti (`P1`) pada backend dan frontend.
5. Memverifikasi runtime penuh Docker lokal (termasuk verifikasi aktual port binding), memeriksa status workflow n8n secara read-only, dan membangun automated test suite.

## 3. Kondisi Awal
- `0/16` kriteria berstatus `VERIFIED` secara runtime (`12/16 STATIC VERIFIED`, `1/16 UNVERIFIED` [n8n], `2/16 NOT IMPLEMENTED` [test suite; Guest Mode & public deploy], `1/16 IN PROGRESS` [dokumentasi]).
- Ditemukan 4 isu P0 dalam ruang lingkup lokal (`SEC-01`, `SEC-02`, `SEC-04`, `CFG-01`), 1 `P0 — PRODUCTION READINESS BLOCKER` untuk FASE 04 (`SEC-03`), temuan paparan port Docker pada seluruh interface host (`SEC-06`), dan bug P1 pada backend/frontend.
- Belum ada automated test suite (`NOT IMPLEMENTED`) dan belum ada `package-lock.json`.

## 4. Target Akhir
- Backup konsisten PostgreSQL, `uploads_data`, dan `n8n_data` tersimpan di luar repo Git, terverifikasi integritasnya, dan lulus restore test (0 penggunaan `docker compose down -v`).
- Migrasi `07_security_hardening.sql` (disusun secara bersyarat berdasarkan hasil audit katalog privilege & pemanggil aktual) diterapkan secara eksplisit ke DB lokal aktif, lulus uji idempotency, memiliki script rollback siap pakai, dan tidak merusak jalur sah dari backend, GoTrue, trigger, maupun RLS.
- **0 risiko P0 dalam ruang lingkup lokal FASE 02 (`SEC-01`, `SEC-02`, `SEC-04`, `CFG-01`)** dan **0 bug/risiko P1 inti (termasuk `SEC-06` port binding)** terbuka di lingkungan lokal (`SEC-03` tercatat eksplisit sebagai target FASE 04).
- Baseline Docker Compose lokal berjalan sehat (`VERIFIED`), port binding loopback terverifikasi di runtime, dan automated test suite baru lulus 100%.

## 5. Task Breakdown

| Task ID | Deskripsi Pekerjaan | Prioritas | Status | Dependency |
| :--- | :--- | :---: | :---: | :--- |
| `SB-P2-001` | Buat branch kerja `phase-02/stabilization-core-fixes` & checkpoint Git aman | `P0` | `VERIFIED` *(Batch 1; HEAD `f7ef6c7`)* | Approval FASE 02 |
| `SB-P2-002` | **Backup Konsisten DB & Docker Volumes + Restore Test:** Jalankan prosedur backup konsisten ke lokasi **di luar Git repo** (`../SnapBox-backups/phase02-pre-migration-<timestamp>/`): (1) controlled stop service penulis (`docker compose stop frontend backend n8n auth rest studio`), (2) logical dump PostgreSQL (`pg_dump` + `pg_dumpall --globals-only`), (3) arsipkan `uploads_data` & `n8n_data` mode `:ro` saat `backend` & `n8n` berhenti (jangan arsipkan raw PGDATA atau SQLite n8n saat aktif menulis), (4) opsional cold snapshot `postgres_data` HANYA setelah `db` dihentikan bersih, (5) nyalakan kembali via `docker compose start` (**JANGAN PERNAH `docker compose down -v`**), (6) verifikasi `SHA256`, ukuran, arsip (`tar -tzf`), dump (`pg_restore --list`), dan SQLite `PRAGMA integrity_check` jika tersedia, (7) lakukan restore test ke target terisolasi lalu bersihkan target sementara. | `P0` | `VERIFIED` *(Batch 1 + Mini-Audit: `SHA256SUMS`, `PRAGMA integrity_check=ok`, `177` file uploads)* | `SB-P2-001` |
| `SB-P2-003` | **Audit Privilege Katalog Bersyarat & Migrasi Eksplisit Hardening DB + RLS (Idempotent + Rollback):** (1) Audit katalog privilege aktual (`information_schema.routine_privileges`, `pg_proc`, `pg_roles`, `pg_policies`, `pg_trigger`) dan petakan seluruh jalur pemanggilan sah dari **backend, GoTrue/`supabase_auth_admin`, trigger, dan RLS** terhadap `public.set_user_role()`, `public.get_user_role()`, `public.custom_access_token_hook()`, `public.handle_new_user()`, dan `public.sync_profile_role()`. (2) Tetapkan penyesuaian privilege secara **bersyarat** berdasarkan hasil audit (DILARANG menetapkan perintah `GRANT`/`REVOKE` final sebelum audit selesai; jangan ubah skema internal Supabase) beserta pembatasan RLS `public.strips` menjadi `owner_or_admin` ke `supabase/volumes/db/init/07_security_hardening.sql` dan `supabase/volumes/db/rollback/07_security_hardening_rollback.sql`. (3) **Terapkan migrasi secara EKSPLISIT ke DB lokal existing via `psql -v ON_ERROR_STOP=1`** (jangan berasumsi `/docker-entrypoint-initdb.d` otomatis berjalan pada volume terinisialisasi), uji idempotency (2× run), verifikasi katalog + seluruh jalur sah, dan mount file di `docker-compose.yml` untuk bootstrap baru. | `P0` | `VERIFIED` *(Batch 2 + `T02`, `T05`, `T06`)* | `SB-P2-002` |
| `SB-P2-004` | **Hardening Backend Auth & CORS Portabel:** Gunakan `crypto.timingSafeEqual` + validasi `header.alg === 'HS256'` di `backend/src/middleware/auth.js`, hapus dukungan `req.query.token`, jadikan `CORS_ORIGINS` berbasis env var (default tetap mendukung localhost dev), tambahkan security headers & rate limiting dasar. | `P0` | `VERIFIED` *(Batch 2 + `T04`, `T12`)* | `SB-P2-001` |
| `SB-P2-005` | **Konfigurasi & Portabilitas Frontend + Hapus `?token=` URL:** Migrasikan `frontend/src/services/auth.js`, `GalleryPage.jsx`, dan `AdminDashboard.jsx` agar membaca `import.meta.env.VITE_API_URL`, `VITE_SUPABASE_URL`, dan `VITE_SUPABASE_ANON_KEY`; ganti `<a href="?token=...">` di `AdminDashboard.jsx` ke authenticated blob download via header `Authorization: Bearer`. | `P0` | `VERIFIED` *(grep frontend=0, `T04` `?token=`=401, `vite build` OK + `VERIFIED (manual UI, oleh Owner)`)* | `SB-P2-004` |
| `SB-P2-006` | **Perbaikan Validasi UUID & RBAC Admin API:** Validasi format UUID pada semua `:id` di `backend/src/routes/admin.js`, blokir self-demotion (`id === req.user.id`) di `PATCH /api/admin/users/:id/role`, dan perbaiki penghitungan `total_photos` agar tidak menghitung baris `photo_type='strip'`. | `P1` | `VERIFIED` *(Batch 3 + `T10`)* | `SB-P2-004` |
| `SB-P2-007` | **Perbaikan Integritas Data & Atomic Rollback `photos.js` + `storage.js`:** Validasi UUID `:id`, rollback hapus baris DB `sessions` (cascade) + file jika gagal simpan di tengah transaksi, naikkan `download_count` HANYA saat `download=1`, validasi jumlah foto `1..8` & template valid, perbaiki `Content-Type` strip dinamis, tambahkan `path.sep` & cek magic bytes di `storage.js`. | `P1` | `VERIFIED` *(Batch 3 + `T03`, `T07`, `T08`, `T09`, `T11`)* | `SB-P2-004` |
| `SB-P2-008` | **Perbaikan Bug UI AdminDashboard & ProtectedRoute:** Perbaiki mapping nama template (`classic_vertical`, `modern_grid`, `vintage_film`), perbaiki ukuran file strip & hilangkan duplikasi strip di modal inspeksi; pindahkan `navigate('/login')` di `ProtectedRoute.jsx` ke `useEffect` dan selaraskan style ke `theme.css`. | `P1` | `VERIFIED (manual UI, oleh Owner)` *(`vite build` OK + verifikasi UI `http://localhost:5173` oleh Owner)* | `SB-P2-005`, `SB-P2-006` |
| `SB-P2-009` | **Perbaikan Stabilitas Frontend (`AuthContext.jsx`, `PhotoboothPage.jsx`, `theme.css`):** Pisahkan ref `setInterval`/`setTimeout` + guard `captureFrame() === null`, tangani error `401` di `initAuth` dengan `clearSession()`, definisikan `--r-img` di `theme.css`. | `P1` | `VERIFIED (manual UI, oleh Owner)` *(`vite build` OK + verifikasi UI `http://localhost:5173` oleh Owner)* | `SB-P2-005` |
| `SB-P2-010` | **Local Docker Hygiene (Termasuk Port Binding Loopback & Lockfiles):** (1) Batasi published port host yang memang dibutuhkan ke loopback IPv4 `127.0.0.1` (contoh: `127.0.0.1:5173:5173`, `127.0.0.1:3001:3001`, `127.0.0.1:${KONG_HTTP_PORT}:8000`, `127.0.0.1:3000:3000`, `127.0.0.1:5678:5678`); (2) hilangkan publikasi port host yang tidak dibutuhkan (`${KONG_HTTPS_PORT}:8443`, serta evaluasi menghapus publikasi host `5432` atau membatasinya ke `127.0.0.1:5432:5432` bila klien DB lokal dibutuhkan); (3) pertahankan seluruh komunikasi antarkontainer melalui `snapbox-network` dan Docker DNS; (4) perbaiki `depends_on` `kong -> auth (service_healthy)` tanpa menghapus volume; (5) perbarui metadata `/health` (hapus label "Phase 1") dan generate `package-lock.json` frontend & backend. | `P1` | `VERIFIED` *(Batch 3 + `T01` + Langkah 5 Batch 4A; auth Studio ditunda ke FASE 03)* | `SB-P2-007` |
| `SB-P2-011` | **Bangun Automated Test Suite (`tests/e2e_phase2.mjs`):** Uji Auth (signup trigger & login hook), RBAC, akses anonim `GET /rest/v1/strips` (lulus bila tidak ada data privat terbaca — terima HTTP `200 []`, `401`, atau `403`, plus verifikasi User A tidak bisa membaca strip User B), pemanggilan tidak sah `POST /rest/v1/rpc/set_user_role` via `anon`/JWT `user` (lulus bila ditolak tanpa mengunci satu kode status HTTP tunggal dan role DB tidak berubah), `?token=` ditolak `401`, invalid UUID `400`, self-demotion ditolak, Photos CRUD + atomic rollback + download counter, dan Admin API. | `P1` | `VERIFIED` *(Batch 4A/4A.1: `12/12 PASS` + Cleanup PASS; committed di `4aef832`)* | `SB-P2-003`..`SB-P2-010` |
| `SB-P2-012` | **Verifikasi Runtime Lokal, Cek Port Binding Aktual & Inspeksi Read-Only n8n:** Jalankan `docker compose up --build -d` (TANPA `-v`), `frontend npm run build`, seluruh `tests/e2e_phase2.mjs`, verifikasi actual published port bindings pada runtime (`docker compose ps` / `docker port` / listener host menunjukkan `127.0.0.1` dan port tak terpakai tidak terbuka), serta inspeksi read-only terhadap instance/volume `n8n_data` untuk memverifikasi keberadaan workflow aktual `snapbox-photo-saved` (belum diubah). | `P0` | `VERIFIED` *(Batch 4A/4A.1 + UI manual Owner; `INT-01` read-only workflow `YeU6pVdlo1ClITqp` aktif & Started)* | `SB-P2-011` |
| `SB-P2-013` | **Update Dokumentasi FASE 02:** Perbarui `PROJECT_STATE.md`, `CHANGELOG.md`, dan `PHASE_02.md` berdasarkan bukti runtime aktual. | `P1` | `VERIFIED` *(Batch 4B–4D selesai)* | `SB-P2-012` |

### Item Resmi Ditunda (Di Luar Scope FASE 02)
- **FASE 03:** Autentikasi Supabase Studio (`DASHBOARD_USERNAME`/`DASHBOARD_PASSWORD`), `BUG-10` (dekorasi `vintage_film` & performa slider DIP), Guest / Quick Booth Mode (`FR-11`), dan hardening webhook n8n.
- **FASE 04:** `SEC-03` (rotasi penuh secret sensitif produksi pada `.env`).

## 6. Prioritas Pekerjaan
- **P0 (Critical — Lokal):** `SB-P2-001`, `SB-P2-002`, `SB-P2-003`, `SB-P2-004`, `SB-P2-005`, `SB-P2-012`
- **P1 (Penting — Lokal):** `SB-P2-006`, `SB-P2-007`, `SB-P2-008`, `SB-P2-009`, `SB-P2-010`, `SB-P2-011`, `SB-P2-013`
- **Di Luar Ruang Lingkup FASE 02:**
  - `SEC-03` (`P0 — PRODUCTION READINESS BLOCKER`, rotasi penuh secret sensitif produksi) — penanganan penuh pada **FASE 04** sebelum publikasi (rotasi lokal terpisah bersifat opsional atas persetujuan Owner).
  - Guest / Quick Booth Mode (Option 1) & ekspor/perubahan workflow n8n (**FASE 03**).
  - Segala bentuk public deployment, provisioning cloud, atau layanan berbayar (**FASE 04–05**).

## 7. Instruksi Teknis Kunci untuk Antigravity (Hanya Setelah FASE 02 Disetujui Owner)

### 7.1 Prosedur Backup Konsisten (`SB-P2-002`)
1. **Lokasi Backup:** Buat folder eksternal **di luar Git repo**, mis. `../SnapBox-backups/phase02-pre-migration-<YYYYMMDD-HHMMSS>/`.
2. **Penghentian Service Terkontrol:**
   - Hentikan layanan penulis aplikasi sebelum dump/arsip: `docker compose stop frontend backend n8n auth rest studio` (**DILARANG keras menggunakan `docker compose down -v`**).
   - Biarkan `snapbox-db` menyala sehat selama logical dump (`pg_dump` & `pg_dumpall --globals-only`) agar hasil dump 100% konsisten secara transaksional.
   - Arsipkan `uploads_data` (saat `backend` berhenti) dan `n8n_data` (saat `n8n` berhenti — menjamin file SQLite tidak sedang aktif menulis/WAL terbuka) menggunakan container sementara dengan mount `:ro`.
   - Jika menambahkan cold snapshot raw `postgres_data`, lakukan **HANYA setelah `docker compose stop db`**.
   - Hidupkan kembali service via `docker compose start`.
3. **Verifikasi Integritas Backup:**
   - Cek ukuran non-zero untuk seluruh file backup & hasilkan `SHA256SUMS.txt`.
   - Uji arsip: `tar -tzf uploads_data.tar.gz > /dev/null` dan `tar -tzf n8n_data.tar.gz > /dev/null`.
   - Uji dump PostgreSQL: `pg_restore --list` (format `-Fc`) atau validasi `.sql`.
4. **Restore Test Terisolasi (Non-Destruktif):**
   - Restore dump PostgreSQL ke database sementara terisolasi (mis. `snapbox_restore_verify`), verifikasi tabel utama (`profiles`, `user_roles`, `sessions`, `photos`, `strips`, `filters`) terbaca utuh, lalu `DROP DATABASE snapbox_restore_verify`.
   - Ekstrak `uploads_data.tar.gz` dan `n8n_data.tar.gz` ke folder temporer di luar repo; jika `database.sqlite` tersedia di `n8n_data`, jalankan `PRAGMA integrity_check;` (harus `ok`); bersihkan folder temporer hasil ekstraksi uji (pertahankan arsip backup asli).

### 7.2 Prosedur Audit Privilege Bersyarat & Migrasi Eksplisit (`SB-P2-003`)
1. **Catatan Kritis PostgreSQL Docker:** Penambahan `07_security_hardening.sql` ke `./supabase/volumes/db/init/` (`/docker-entrypoint-initdb.d/migrations/`) **TIDAK otomatis menjalankan migrasi** pada volume `postgres_data` yang sudah terinisialisasi.
2. **Tahap 1 — Audit Katalog & Pemanggil Aktual (Wajib Sebelum SQL Final):**
   Periksa `information_schema.routine_privileges`, `pg_proc`, `pg_roles`, `pg_policies`, dan `pg_trigger` untuk memetakan privilege aktual setiap role (`PUBLIC`, `anon`, `authenticated`, `service_role`, `postgres`, `supabase_auth_admin`, `authenticator`) serta seluruh jalur pemanggilan sah dari **Backend, GoTrue/`supabase_auth_admin`, PostgreSQL triggers, dan RLS policies**.
3. **Tahap 2 — Keputusan Bersyarat Berdasarkan Hasil Audit (DILARANG Menetapkan `GRANT`/`REVOKE` Final Sebelum Audit Selesai):**
   Susun penyesuaian privilege di `07_security_hardening.sql` **hanya apabila hasil audit menunjukkan kelebihan hak akses**, dengan target keamanan:
   - **`public.set_user_role()`:** Mencegah pemanggilan tidak sah oleh `anon`/`authenticated`/`PUBLIC` via PostgREST RPC sambil menjaga jalur administratif sah sesuai hasil audit.
   - **`public.get_user_role()`:** Memastikan evaluasi kebijakan RLS tetap berjalan normal bagi seluruh role pemanggil RLS yang sah tanpa hak berlebih.
   - **`public.custom_access_token_hook()`:** Menjaga jalur pemanggilan sah GoTrue (`supabase_auth_admin`) dan administrator DB sementara client publik tidak dapat mengeksekusinya langsung.
   - **`public.handle_new_user()` & `public.sync_profile_role()`:** Memastikan trigger registrasi & profil berjalan normal dan tidak terekspos sebagai RPC publik tidak sah.
   - **Skema internal Supabase (`auth`, `storage`, `extensions`, dll.):** **DILARANG mengubah privilege internal Supabase secara sembarangan.**
   - **Kebijakan RLS `public.strips`:** Ubah `strips_select_public` (`USING (TRUE)`) agar hanya pemilik sesi atau admin (`owner_or_admin`) yang dapat membaca baris `public.strips`.
4. **Tahap 3 — Penerapan Eksplisit, Uji Idempotency & Rollback:**
   - Terapkan `07_security_hardening.sql` secara eksplisit ke `snapbox-db` via `psql -v ON_ERROR_STOP=1 -U postgres -d postgres`.
   - Jalankan ulang untuk kedua kalinya dan pastikan 0 error (*idempotent*).
   - Siapkan `supabase/volumes/db/rollback/07_security_hardening_rollback.sql` dan verifikasi pada DB uji sementara (`snapbox_restore_verify`).
   - Verifikasi jalur pemanggilan sah pasca migrasi: backend API, GoTrue signup/login, trigger, dan evaluasi RLS.
   - Mount `07_security_hardening.sql` di `docker-compose.yml` untuk konsistensi bootstrap baru.

### 7.3 Prosedur Local Docker Port Binding (`SB-P2-010`)
- Ubah mapping port host yang memang dibutuhkan menjadi loopback IPv4 (`127.0.0.1:<port>:<port>`) dan hapus publikasi port yang tidak dibutuhkan host (seperti `8443`, serta evaluasi `5432`).
- Jangan mengubah nama service/port internal container pada `snapbox-network` agar komunikasi antarkontainer via Docker DNS (`db:5432`, `kong:8000`, `auth:9999`, `rest:3000`, `meta:8080`, `backend:3001`, `n8n:5678`) tetap 100% utuh.

## 8. File atau Komponen Terdampak
- `supabase/volumes/db/init/07_security_hardening.sql` (baru), `supabase/volumes/db/rollback/07_security_hardening_rollback.sql` (baru), `docker-compose.yml` (mount migrasi, loopback port binding, healthcheck — tanpa hapus volume)
- `backend/src/server.js`, `middleware/auth.js`, `routes/auth.js`, `routes/admin.js`, `routes/photos.js`, `services/storage.js`, `backend/package-lock.json`
- `frontend/src/services/auth.js`, `context/AuthContext.jsx`, `components/ProtectedRoute.jsx`, `pages/GalleryPage.jsx`, `pages/AdminDashboard.jsx`, `pages/PhotoboothPage.jsx`, `theme.css`, `frontend/package-lock.json`
- `tests/e2e_phase2.mjs` (baru)

## 9. Dependency
- Penutupan resmi FASE 01 (`SB-P1-002` & `SB-P1-003` `VERIFIED`) + **persetujuan eksplisit terpisah dari Owner untuk memulai FASE 02**.
- Docker Engine / Docker Desktop aktif di laptop Owner.

## 10. Acceptance Criteria
- [x] Backup konsisten PostgreSQL, `uploads_data`, dan `n8n_data` selesai di luar Git repo dengan controlled stop (0 eksekusi `docker compose down -v`), verifikasi integritas lulus, dan restore test terisolasi berhasil. *(Batch 1 + Mini-Audit: `SHA256SUMS.txt`, `PRAGMA integrity_check=ok`, `177` file uploads)*
- [x] Audit katalog privilege & pemanggil aktual terdokumentasi di `LAST_REPORT.md` sebelum SQL final ditetapkan; `07_security_hardening.sql` diterapkan eksplisit ke DB lokal existing, lulus uji idempotency (2× run), dan script rollback tersedia & terverifikasi. *(Mini-Audit + Batch 2)*
- [x] Seluruh jalur pemanggilan sah dari backend, GoTrue (signup trigger & login hook), trigger profil, dan RLS berjalan normal tanpa regresi. *(Batch 4A.1 `T02`, `T03`, `T05`, `T09`, `T10`)*
- [x] **Uji Runtime RLS `public.strips`:** Akses anonim (`GET /rest/v1/strips` dengan `ANON_KEY`) dinyatakan **lulus** apabila **tidak ada metadata/data privat yang dapat dibaca** — menerima HTTP **`200` dengan hasil kosong `[]`**, **`401`**, maupun **`403`**; serta **User A tidak dapat membaca strip milik User B**. *(`T05`: anon=`200 []`, userB=`200 []`, userBSession=`403`)*
- [x] **Uji Runtime RPC `set_user_role()`:** Pemanggilan tidak sah (`POST /rest/v1/rpc/set_user_role` via `anon` maupun JWT `user` reguler) dinyatakan **lulus** apabila **ditolak** (tanpa mewajibkan satu kode status HTTP tunggal) dan **role target di database tidak berubah**. *(`T06`: anon=`401`, userA=`403`, dbRole=`user`)*
- [x] 0 hardcode `http://localhost:` dan 0 hardcode literal `ANON_KEY` di `frontend/src/`; seluruh env terbaca via `import.meta.env.VITE_*`. *(Batch 2 `git grep` frontend=0 + `vite build` OK + `VERIFIED (manual UI, oleh Owner)`)*
- [x] 0 penggunaan `?token=` di frontend maupun backend middleware. *(Backend `T04` `?token=`=`401`; frontend `git grep` `?token=`=0; tombol unduh blob `AdminDashboard.jsx` `VERIFIED (manual UI, oleh Owner)`)*
- [x] Preview thumbnail di Gallery tidak menaikkan `download_count`; klik Unduh (`?download=1`) menaikkan tepat +1. *(API `T09`: `afterPreview=0`, `afterDownload=1` + Gallery UI `VERIFIED (manual UI, oleh Owner)`)*
- [x] **Uji Runtime Local Docker Port Binding:** Bukti runtime (`docker compose ps` / `docker port` / listener host) mengonfirmasi seluruh published port host yang dipertahankan terikat ke `127.0.0.1`, port yang tidak dibutuhkan host tidak dipublikasikan, dan komunikasi antarkontainer via `snapbox-network` tetap berjalan normal. *(Langkah 5 Batch 4A: 6 port terikat `127.0.0.1` milik `com.docker.backend`, `8443` dihapus, `T01` PASS)*
- [x] `frontend npm run build` sukses 0 error; baseline `docker compose up -d` sehat; `/health/supabase` mengembalikan `status: "ok"`. *(Langkah 3 Batch 4A: `✓ built in 1.35s`, 9/9 container `Up`/`healthy`, `T01` PASS)*
- [x] Automated test suite `tests/e2e_phase2.mjs` lulus 100% dengan output aktual terlampir. *(Batch 4A.1: `12/12 PASS` + Cleanup PASS, exit `0`; committed di `4aef832`)*
- [x] Status keberadaan workflow n8n di `n8n_data` dilaporkan faktual dari inspeksi read-only. *(Mini-Audit + Langkah 6 Batch 4A: `YeU6pVdlo1ClITqp|My workflow` aktif & Started, `/healthz` `200`, webhook `snapbox-photo-saved` `POST`)*
- [x] 0 aktivitas terkait public deployment atau layanan berbayar (`SEC-03` tetap tercatat sebagai `P0 — PRODUCTION READINESS BLOCKER` target FASE 04).

## 11. Testing Checklist
- [x] Verifikasi backup: daftar file + ukuran + `SHA256SUMS.txt` + `tar -tzf` + `pg_restore --list` + `PRAGMA integrity_check` + log restore test terisolasi. *(Batch 1 + Mini-Audit)*
- [x] Verifikasi audit privilege & migrasi eksplisit: output katalog sebelum & sesudah (`information_schema.routine_privileges`, `pg_proc`, `pg_roles`, `pg_policies`, `pg_trigger`), output `psql -v ON_ERROR_STOP=1` (2× run), serta uji script rollback pada DB uji sementara. *(Mini-Audit + Batch 2)*
- [x] Verifikasi jalur sah pasca hardening: backend API, register user baru (`handle_new_user`), login (`custom_access_token_hook`), update nama (`sync_profile_role`), akses galeri via RLS (`get_user_role()`). *(`T02`, `T03`, `T05`, `T09`, `T10`)*
- [x] Security & RBAC runtime tests: akses anonim `public.strips` (`200 []` / `401` / `403`, 0 data privat), User A vs User B isolation, pemanggilan tidak sah `set_user_role()` ditolak + role DB tidak berubah, `?token=` ditolak `401`, invalid UUID `400`, self-demotion ditolak. *(`T04`, `T05`, `T06`, `T07`, `T10`)*
- [x] Functional API tests: Photos CRUD, atomic rollback DB+disk saat error, download counter, delete + disk cleanup. *(`T05`, `T07`, `T08`, `T09`, `T11`)*
- [x] Runtime port binding verification: `docker compose ps` / `docker port` + uji koneksi loopback & komunikasi internal antarcontainer. *(Langkah 3 & 5 Batch 4A + `T01`)*
- [x] Frontend build (`npm run build`) & local UI smoke test. *(`npm run build` lulus `✓ built in 1.35s` + cek manual UI di `http://localhost:5173` `VERIFIED (manual UI, oleh Owner)`)*
- [x] Read-only inspection status workflow n8n pada container/volume lokal. *(Mini-Audit + Langkah 6 Batch 4A: `INT-01` workflow `YeU6pVdlo1ClITqp` aktif & Started secara read-only)*

## 12. Risiko dan Mitigasi
| Risiko | Dampak | Mitigasi |
| :--- | :--- | :--- |
| Korupsi backup PGDATA / SQLite n8n jika diarsipkan saat live write | Backup gagal direstore | Wajib controlled stop service penulis + logical `pg_dump` + verifikasi integritas & restore test |
| Kehilangan volume data lokal (`postgres_data`, `uploads_data`, `n8n_data`) | Database, foto, dan workflow n8n hilang permanen | Larangan keras `docker compose down -v` + backup di luar Git repo |
| Migrasi tidak jalan karena hanya ditaruh di `/docker-entrypoint-initdb.d` | Celah keamanan tetap terbuka di DB lokal aktif | Wajib eksekusi eksplisit via `psql` ke `snapbox-db` + verifikasi katalog & uji runtime |
| Penyesuaian privilege merusak jalur sah backend, GoTrue, trigger, atau RLS | Login, signup, API, atau RLS gagal | Audit katalog & pemanggil aktual dulu sebelum menentukan SQL final secara bersyarat, jangan sentuh skema internal Supabase, uji seluruh jalur sah + siapkan rollback |
| Salah konfigurasi port binding memutus komunikasi antarcontainer | Backend/Frontend/Kong gagal terhubung | Hanya ubah host IP binding (`127.0.0.1:`) di `ports:`, pertahankan port internal & DNS `snapbox-network` |
| Menghapus `?token=` memutus download di AdminDashboard | Admin gagal unduh file | Ganti ke `fetch(..., { Authorization })` + Blob URL pada task yang sama (`SB-P2-005`) |

## 13. Kriteria Kelulusan
- Seluruh Acceptance Criteria berstatus `VERIFIED` berdasarkan bukti aktual di `LAST_REPORT.md`.
- Disetujui Owner untuk masuk ke FASE 03.

## 14. Format Laporan
Antigravity melaporkan hasil setiap batch task pada `docs/handoff/LAST_REPORT.md`.

## 15. Status Fase
`VERIFIED` *(Seluruh Acceptance Criteria & Testing Checklist terpenuhi: Runtime API/DB/Docker `12/12 PASS` + Cek Manual UI `VERIFIED (manual UI, oleh Owner)`)* — **MENUNGGU GATE APPROVAL OWNER UNTUK FASE 03** *(FASE 03 BELUM DISETUJUI OWNER)*
