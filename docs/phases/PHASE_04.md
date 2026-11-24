# PHASE 04 — Hardening Pra-Publik (SEC-03) & Persiapan Public HTTPS Deployment

## 1. Nama Fase
`PHASE 04 — Hardening Pra-Publik (SEC-03) & Persiapan Public HTTPS Deployment (Opsi A: Hybrid Managed Cloud)`

## 2. Tujuan
Menutup temuan `SEC-03` melalui rotasi penuh seluruh secret dan key lokal (dengan backup konsisten terverifikasi dan restore test terisolasi), serta menyiapkan kode aplikasi dan konfigurasi produksi SnapBox untuk target Public HTTPS Deployment (**Opsi A: Hybrid Managed Cloud** — Frontend di Vercel/Netlify, Backend di Node.js PaaS, serta Database/Auth/Private Storage di Supabase Cloud) tanpa merusak baseline Docker lokal 9 container.

## 3. Kondisi Awal
Berdasarkan verifikasi pada `master` @ `c55e51a` (pasca penutupan FASE 3.5 `CLOSED`, `QC PASS`) dan hasil inspeksi read-only **Batch 4-00** & **Batch 4-00B**:
- **Status Proyek:** `16 / 17 VERIFIED`, `0 / 17 STATIC VERIFIED`, `0 / 17 UNVERIFIED`, `1 / 17 NOT IMPLEMENTED` (`SEC-03` & Public HTTPS Deployment).
- **Status Secret & Konfigurasi `.env`:**
  - 6 nilai di `.env` masih berstatus `matches_example=true` (`POSTGRES_PASSWORD`, `JWT_SECRET`, `ANON_KEY`, `SERVICE_ROLE_KEY`, `DASHBOARD_USERNAME`, `DASHBOARD_PASSWORD`).
  - `CORS_ORIGINS` berstatus `MISSING_OR_EMPTY` di `.env`.
  - `N8N_WEBHOOK_SECRET` sudah unik (`matches_example=false`).
- **Pemetaan Database & Role untuk `SEC-03`:**
  - Dari 8 login role (`rolcanlogin = true`) pada PostgreSQL, 5 role internal/aplikasi terdampak langsung oleh rotasi `POSTGRES_PASSWORD`: `postgres`, `authenticator`, `pgbouncer`, `supabase_auth_admin`, dan `supabase_storage_admin` (sesuai `supabase/volumes/db/roles.sql` dan `pg_roles`).
  - Parameter database `app.settings.jwt_secret` dan `app.settings.jwt_exp` dikonfigurasi oleh `supabase/volumes/db/jwt.sql` dan wajib disinkronkan saat `JWT_SECRET` dirotasi.
- **Kesiapan Storage & Build:**
  - `backend/src/services/storage.js` sudah terisolasi rapi dengan API terstruktur (`saveImageFile`, `getSafeAbsolutePath`, `deleteImageFile`, `getStorageStats`), sehingga siap ditingkatkan menjadi Dual-Mode Storage Adapter (`STORAGE_DRIVER=local` default `/app/uploads` untuk lokal vs `supabase` private bucket untuk produksi).
  - `backend/Dockerfile` dan `frontend/Dockerfile` saat ini memakai mode `npm run dev` (development local), sehingga verifikasi production build (`vite build` dan start backend) perlu divalidasi untuk target publik.
- **Baseline Lokal Wajib Utuh:** 9 container Docker pada binding loopback `127.0.0.1`, database 7 tabel aktif (`auth.users=52`, `public.filters=12`, `public.photos=186`, `public.profiles=52`, `public.sessions=22`, `public.strips=22`, `public.user_roles=52`), dan `/app/uploads` (`186` file pada subfolder `photos/` dan `strips/`).
- **Status Kuota & Harga Layanan Cloud:** `[BELUM DIVERIFIKASI LIVE]` — seluruh angka kuota/harga free tier platform cloud tidak diasumsikan pada FASE 04 dan wajib diverifikasi secara live serta disetujui Owner sebelum provisioning di FASE 05.

## 4. Target Akhir
- `SEC-03` berstatus `VERIFIED`: seluruh secret/key lokal telah dirotasi dari nilai `.env.example`, `CORS_ORIGINS` terisi eksplisit, 5 role DB dan `app.settings.jwt_secret` tersinkronisasi, dan seluruh layanan lokal berjalan normal.
- Backup konsisten pra-rotasi (`pg_dump`, `pg_dumpall --globals-only`, arsip `:ro` `uploads_data` dan `n8n_data`) tersimpan di `..\SnapBox-backups\` dengan checksum `SHA256` dan lulus uji integritas serta restore test terisolasi.
- Dual-Mode Storage Adapter (`STORAGE_DRIVER=local` default vs `supabase` private bucket) dan konfigurasi SPA rewrite untuk produksi terimplementasi dan lolos verifikasi production build tanpa mengubah perilaku baseline lokal.
- Seluruh regresi lokal lulus (`tests/e2e_phase2.mjs` `12/12 PASS`, Studio Basic Auth `401`/`200`, n8n `401`/`200`, Automated Browser Smoke QA) dan baseline data (`52/12/186/52/22/22/52` + `186` file) tetap 100% utuh.
- Dokumentasi penutupan FASE 04 lengkap dan branch `phase-4/sec03-deploy-prep` siap di-merge lokal ke `master` sebelum FASE 05.

## 5. Task Breakdown

| Task ID | Deskripsi Pekerjaan | Prioritas | Status | Dependency |
| :--- | :--- | :---: | :---: | :--- |
| `SB-P4-000` | **Batch 4-00 & 4-00B:** Read-Only Inspection & Pemetaan Config/DB/Storage/Roles | `P0` | `VERIFIED` | Kelulusan FASE 3.5 (`c55e51a`) |
| `SB-P4-001` | **Batch 4-01 (`ae4820e`):** Penyusunan `PHASE_04.md` & Sinkronisasi `ROADMAP.md` + `DEPLOYMENT_PLAN.md` (Docs-Only) | `P0` | `VERIFIED` | `SB-P4-000` |
| `SB-P4-002` | **Batch 4-02 (`f7e745c`):** Backup Konsisten (`..\SnapBox-backups\phase-04-pre-sec03_20261125_024558`) + Verifikasi Integritas (`SHA256`, `pg_restore --list`, `tar -tzf`, `PRAGMA integrity_check`) + Restore Test Terisolasi | `P0` | `VERIFIED` | `SB-P4-001` & QC Mandor |
| `SB-P4-003` | **Batch 4-03 (`8bae2df`):** Eksekusi `SEC-03` Rotasi Penuh Secret Lokal (6 secret + 6 role DB + `app.settings.jwt_secret` + `CORS_ORIGINS`) + 4-Layer Auth + Regresi Penuh (`12/12 PASS`, Smoke QA) | `P0` | `VERIFIED` | `SB-P4-002` (Backup terverifikasi) |
| `SB-P4-004` | **Batch 4-04A & 4-04B (`60e71f6`):** Dual-Mode Storage Adapter (`local` default vs `supabase` private bucket) + `TRUST_PROXY` + SPA Rewrite Config + Mock Test `6/6 PASS` + `vite build` + Regresi Penuh | `P1` | `VERIFIED` | `SB-P4-003` |
| `SB-P4-005` | **Batch 4-05:** Audit Akhir, Closure Docs FASE 04, & Phase Gate Merge Lokal `--no-ff` ke `master` | `P0` | `COMPLETED` | `SB-P4-004` |

*Status task valid:* `PENDING` | `IN PROGRESS` | `BLOCKED` | `FAILED` | `COMPLETED` | `VERIFIED`  
*Prioritas valid:* `P0` (Critical) | `P1` (Penting) | `P2` (Penyempurnaan) | `P3` (Opsional)

## 6. Prioritas Pekerjaan
- **P0 (Critical — Wajib Lulus):** `SB-P4-000`, `SB-P4-001`, `SB-P4-002` (backup konsisten + restore test), `SB-P4-003` (eksekusi `SEC-03` rotasi penuh secret lokal + regresi penuh), dan `SB-P4-005` (closure & Phase Gate merge).
- **P1 (Penting — Kesiapan Produksi Opsi A):** `SB-P4-004` (Dual-Mode Storage Adapter, SPA rewrite config, production build verification, regresi lokal).
- **Di Luar Ruang Lingkup FASE 04 (Masuk FASE 05):**
  - Verifikasi live harga/kuota free tier platform cloud (Vercel/Netlify, Render/Railway, Supabase Cloud).
  - Pembuatan akun/project cloud, provisioning layanan publik, pengisian env produksi di platform cloud, dan deploy URL HTTPS publik.
  - Pengujian E2E eksternal dari internet dan publikasi link akhir.

## 7. Instruksi Teknis untuk Antigravity

### Batch 4-00 & 4-00B (`SB-P4-000`) — `VERIFIED`
- Inspeksi read-only `.env` vs `.env.example`, `docker-compose.yml`, `kong.yml`, `roles.sql`, `jwt.sql`, `storage.js`, `Dockerfile`, `pg_roles`, dan snapshot DB (`52/12/186/52/22/22/52`) + `/app/uploads`.

### Batch 4-01 (`SB-P4-001`) — Docs-Only
- Membuat branch `phase-4/sec03-deploy-prep` dari `master` @ `c55e51a`.
- Menyusun `docs/phases/PHASE_04.md`, menyinkronkan `docs/ROADMAP.md` dan `docs/DEPLOYMENT_PLAN.md`, serta memperbarui `docs/handoff/` sebelum commit lokal.

### Batch 4-02 (`SB-P4-002`) — Backup Konsisten & Restore Test
- Hentikan sementara service penulis (`backend`, `frontend`, `auth`, `rest`, `meta`, `kong`, `studio`, `n8n`) secara terkontrol (`docker compose stop`, **DILARANG `docker compose down -v`**) sementara `db` tetap berjalan untuk dump konsisten, atau hentikan seluruh writer sebelum mengarsip volume.
- Simpan seluruh artefak backup di luar repo Git (`..\SnapBox-backups\phase-04-pre-sec03\`) menggunakan mount `:ro` untuk volume `uploads_data` dan `n8n_data`.
- Jalankan `pg_dump -Fc` untuk database `postgres`, `pg_dumpall --globals-only`, serta verifikasi integritas: `SHA256`, `pg_restore --list`, `tar -tzf`, dan `PRAGMA integrity_check` pada database SQLite n8n.
- Lakukan restore test pada container/database terisolasi untuk membuktikan arsip backup dapat dipulihkan 100%, lalu nyalakan kembali seluruh 9 container lokal.
- **Strategi Rollback:** Jika backup/restore test gagal, hentikan proses sebelum menyentuh `.env` atau DB aktif, pertahankan state baseline, dan laporkan error mentah.

### Batch 4-03 (`SB-P4-003`) — Eksekusi `SEC-03` Rotasi Penuh Secret Lokal
- Generate secret baru yang kuat secara kriptografis untuk `POSTGRES_PASSWORD`, `JWT_SECRET`, `DASHBOARD_PASSWORD`, dan `N8N_WEBHOOK_SECRET` (serta `DASHBOARD_USERNAME` bila diperlukan).
- Re-sign `ANON_KEY` dan `SERVICE_ROLE_KEY` menggunakan `JWT_SECRET` baru dengan klaim standar Supabase (`role: anon` / `role: service_role`, `iss: supabase`).
- Perbarui 5 role PostgreSQL (`postgres`, `authenticator`, `pgbouncer`, `supabase_auth_admin`, `supabase_storage_admin`) serta `ALTER DATABASE postgres SET "app.settings.jwt_secret"` dan `app.settings.jwt_exp`.
- Isi `CORS_ORIGINS` secara eksplisit di `.env` (mencakup origin lokal yang sah, tanpa wildcard `*`).
- Recreate container terkait (`docker compose up -d --force-recreate`) tanpa `down -v`, lalu verifikasi penuh: `tests/e2e_phase2.mjs` (`12/12 PASS`), Studio Basic Auth (`401` tanpa kredensial, `200` dengan kredensial baru), webhook n8n (`401` secret salah, `200` secret baru), dan Automated Browser Smoke QA.
- **Strategi Rollback:** Kembalikan `.env` dari salinan backup terenkripsi/aman dan restore DB/role dari backup terverifikasi Batch 4-02 jika terjadi kegagalan autentikasi antarkontainer.

### Batch 4-04 (`SB-P4-004`) — Dual-Mode Storage Adapter & Production Build Prep
- Tingkatkan `backend/src/services/storage.js` menjadi Dual-Mode Storage Adapter dengan `STORAGE_DRIVER=local` (default, perilaku `/app/uploads` 100% identik baseline) dan `STORAGE_DRIVER=supabase` (integrasi Supabase Storage private bucket melalui `@supabase/supabase-js` dengan signed URL / stream aman).
- Tambahkan konfigurasi SPA rewrite untuk deployment statis (mis. `frontend/vercel.json` atau konfigurasi setara) agar rute `/login`, `/register`, `/dashboard`, `/camera`, `/gallery`, `/admin` diarahkan ke `/index.html`.
- Verifikasi production build (`vite build` di `frontend/` dan syntax/boot check di `backend/`) serta jalankan ulang regresi penuh baseline lokal.
- **Strategi Rollback:** Set `STORAGE_DRIVER=local` (default) atau revert commit Batch 4-04 pada branch `phase-4/sec03-deploy-prep`.

### Batch 4-05 (`SB-P4-005`) — Closure Docs & Phase Gate Merge Lokal
- Audit akhir seluruh Acceptance Criteria FASE 04, perbarui `docs/PROJECT_STATE.md`, `docs/CHANGELOG.md`, `docs/phases/PHASE_04.md`, dan `docs/handoff/`, jalankan `SCAN_HITS=0`, lalu lakukan merge lokal `--no-ff` ke `master` setelah disetujui Owner.

## 8. File atau Komponen Terdampak
- `docs/phases/PHASE_04.md` (baru — dokumen resmi FASE 04)
- `docs/ROADMAP.md` (diperbarui — status FASE 03.5 `CLOSED` & FASE 04 `IN PROGRESS`)
- `docs/DEPLOYMENT_PLAN.md` (diperbarui — Active FASE 04, Opsi A dikunci Owner)
- `docs/handoff/CURRENT_TASK.md` & `docs/handoff/LAST_REPORT.md` (diperbarui per batch)
- `..\SnapBox-backups\phase-04-pre-sec03\` (di luar Git repo — artefak backup Batch 4-02)
- `.env` (di luar Git repo — rotasi secret & `CORS_ORIGINS` pada Batch 4-03)
- `backend/src/services/storage.js` & rute terkait di `backend/src/routes/photos.js` / `admin.js` (Batch 4-04, tetap default `local`)
- `frontend/vercel.json` atau file SPA rewrite statis & `.env.example` (Batch 4-04)

## 9. Dependency
- Kelulusan **FASE 03.5** (`master` @ `c55e51a`, `QC PASS`).
- Keputusan Owner mengunci **Opsi A: Hybrid Managed Cloud** sebagai target arsitektur publik.
- Hasil inspeksi read-only **Batch 4-00** dan **Batch 4-00B** (`PASS`).
- Persetujuan bertahap QC Mandor dan Owner pada setiap Gate Batch (`4-02` → `4-03` → `4-04` → `4-05`).

## 10. Acceptance Criteria
- [x] `SB-P4-000`: Inspeksi read-only config, 8 login roles, `roles.sql`, `jwt.sql`, `storage.js`, Dockerfiles, dan snapshot DB (`52/12/186/52/22/22/52`) selesai tanpa mengubah file.
- [x] `SB-P4-001` (`ae4820e`): `PHASE_04.md`, `ROADMAP.md`, `DEPLOYMENT_PLAN.md`, dan handoff docs tersinkronisasi di branch `phase-4/sec03-deploy-prep` dengan `SCAN_HITS=0`.
- [x] `SB-P4-002` (`f7e745c`): Backup konsisten (`pg_dump`, `pg_dumpall`, `uploads_data`, `n8n_data`) tersimpan di `..\SnapBox-backups\phase-04-pre-sec03_20261125_024558`, checksum `SHA256` valid (`5/5 OK`), dan restore test terisolasi lulus 100% (`52/12/186/52/22/22/52`).
- [x] `SB-P4-003` (`8bae2df`): `SEC-03` lokal tertutup — 6 secret sensitif `.env` berstatus `SET` & `matches_example=false`, `CORS_ORIGINS` eksplisit, 6 role DB + `app.settings.jwt_secret` tersinkronisasi, 4-layer auth (OLD ditolak / NEW diterima) lulus, `tests/e2e_phase2.mjs` `12/12 PASS`, dan Browser Smoke QA lulus.
- [x] `SB-P4-004` (`60e71f6`): Dual-Mode Storage Adapter (`STORAGE_DRIVER=local` default vs `supabase`), `TRUST_PROXY`, SPA rewrite configs (`frontend/vercel.json` & `frontend/public/_redirects`), mock test `6/6 PASS`, dan production build (`vite build`) lulus tanpa regresi pada baseline lokal.
- [x] `SB-P4-005`: Audit akhir, closure docs (`PROJECT_STATE.md`, `ROADMAP.md`, `CHANGELOG.md`, `PHASE_04.md`, handoff), `SCAN_HITS=0`, dan merge lokal `--no-ff` ke `master`.

## 11. Testing Checklist
- [x] Backup integrity: `sha256sum` (`5/5 OK`), `pg_restore --list` (`471` TOC), `tar -tzf` (`186` file), `PRAGMA integrity_check` (`ok`), dan restore test DB terisolasi (`52/12/186/52/22/22/52`).
- [x] Security & Auth check pasca rotasi: PostgreSQL `scram-sha-256` (`exit=2`/`0`), `JWT_DB_SETTING_MATCH=true`, Kong REST (`401`/`200`), Studio Basic Auth (`401`/`200`), n8n webhook (`401`/`200`).
- [x] Supabase storage mock test: `6/6` kasus lulus (`SUPABASE_STORAGE_MOCK_TEST=PASS`).
- [x] Regression test: `node tests/e2e_phase2.mjs` (`12/12 PASS` + `Cleanup: PASS`).
- [x] Production build check: `vite build` di `frontend/` (`exit 0`, `53` modules) dan `/health` backend (`storage_driver="local"`).
- [x] Automated Browser Smoke QA (`/` & `/login`, `1440x900`) dengan `CONSOLE_ERRORS=0`, `PAGE_EXCEPTIONS=0`, `HTTP_401_COUNT=0`.
- [x] Data integrity check: DB (`52/12/186/52/22/22/52`) dan `/app/uploads` (`186` file) tetap utuh.

## 12. Risiko dan Mitigasi

| Risiko | Dampak | Mitigasi |
| :--- | :--- | :--- |
| Ketidaksinkronan password 5 role PostgreSQL atau `app.settings.jwt_secret` saat rotasi `SEC-03` | `auth`, `rest`, `meta`, atau `studio` gagal konek ke DB / verifikasi JWT gagal | Lakukan backup konsisten + restore test di Batch 4-02 terlebih dahulu; update kelima role (`postgres`, `authenticator`, `pgbouncer`, `supabase_auth_admin`, `supabase_storage_admin`) dan parameter DB secara eksplisit lalu uji `12/12` E2E |
| Kong cache/template key tidak ter-reload setelah rotasi `ANON_KEY`/`SERVICE_ROLE_KEY` | Request ke `/rest/v1/` atau Studio mengembalikan `401` | Recreate container `kong` (`docker compose up -d --force-recreate kong`) dan verifikasi auth GoTrue + PostgREST + Studio |
| Perubahan `storage.js` merusak jalur penyimpanan lokal `/app/uploads` | Foto atau strip lokal gagal disimpan atau tidak bisa diunduh | Kunci default `STORAGE_DRIVER=local` dengan jalur kode `/app/uploads` tetap menjadi default aktif; jalankan regresi `tests/e2e_phase2.mjs` setelah perubahan |
| Kebocoran secret/JWT/path lokal ke dokumentasi atau Git | Pelanggaran keamanan dan penolakan QC | Jalankan skrip scan redaksi (`SCAN_HITS=0`) sebelum setiap commit dan larang keras memasukkan `.env` atau backup ke Git |
| Asumsi harga/kuota layanan cloud sebelum verifikasi live | Rencana deploy meleset atau muncul biaya tak terduga | Tandai seluruh kuota/harga cloud sebagai `[BELUM DIVERIFIKASI LIVE]` di FASE 04 dan tunda provisioning hingga verifikasi live + persetujuan Owner di FASE 05 |

## 13. Kriteria Kelulusan
- Seluruh task `P0` dan `P1` berstatus `VERIFIED` berdasarkan bukti aktual.
- Tidak ada regresi pada fitur sebelumnya maupun baseline local Docker (`52/12/186/52/22/22/52` dan `186` file `/app/uploads`).
- Dokumentasi (`PROJECT_STATE.md`, `CHANGELOG.md`, `PHASE_04.md`) telah diperbarui dan `SCAN_HITS=0`.
- Disetujui secara eksplisit oleh Owner pada Phase Gate sebelum berlanjut ke FASE 05.

## 14. Format Laporan
Antigravity melaporkan hasil per task melalui `docs/handoff/LAST_REPORT.md` sesuai standar 9 bagian pada `docs/MASTER_PROMPT_ANTIGRAVITY.md`.

## 15. Status Fase
`CLOSED (QC PASS — Merged locally into master via --no-ff)` *(Seluruh Batch `4-00` s.d. `4-05` selesai; branch `phase-4/sec03-deploy-prep` dipertahankan lokal sebagai referensi. Menunggu persetujuan Owner untuk kickoff **FASE 05**.)*
