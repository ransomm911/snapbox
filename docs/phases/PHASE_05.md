# PHASE 05 — Public HTTPS Deployment & Final E2E Testing (Opsi A: Hybrid Managed Cloud)

## 1. Nama Fase
`PHASE 05 — Public HTTPS Deployment & Final E2E Testing (Opsi A: Hybrid Managed Cloud)`

## 2. Tujuan
Memublikasikan SnapBox sebagai web photobooth publik mandiri ber-HTTPS melalui arsitektur **Opsi A: Hybrid Managed Cloud** (Vercel Hobby + Render Free + Supabase Cloud Free) tanpa mengganggu baseline Docker lokal 9 container, serta membuktikan seluruh alur end-to-end (kamera HTTPS, 12 efek pixel lab, 9 frame kurasi strip, Guest Mode download PNG, registrasi/login member, simpan/hapus galeri privat, dan Admin RBAC) berjalan stabil dari browser desktop maupun mobile pada jaringan publik.

## 3. Kondisi Awal
Berdasarkan kondisi `master` @ `1907355` (FASE 04 `CLOSED`, `QC PASS`) dan hasil inspeksi read-only **Batch 5-00 / 5-00B / 5-00C**:
- **Status Proyek:** `16 / 17 VERIFIED`, `0 / 17 STATIC VERIFIED`, `0 / 17 UNVERIFIED`, `1 / 17 NOT IMPLEMENTED` (Public HTTPS Deployment live & uji E2E eksternal).
- **Kesiapan Kode & Keamanan Pra-Publik:**
  - `SEC-03` lokal selesai (`8bae2df`), Dual-Mode Storage Adapter (`STORAGE_DRIVER=local` default vs `supabase` private bucket), `TRUST_PROXY`, dan konfigurasi SPA rewrite (`frontend/vercel.json`, `frontend/public/_redirects`) telah tersedia (`60e71f6`).
  - Hasil audit read-only Batch `5-00`–`5-00C`: `NO_GIT_REMOTE`, `0` referensi `localhost`/`127.0.0.1` hardcoded di `frontend/src/`, panggilan GoTrue (`/auth/v1/signup`, `/auth/v1/token?grant_type=password`) di `frontend/src/services/auth.js` portabel berbasis `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY`, dan ke-7 file SQL lokal (`01_schema.sql` s.d. `07_security_hardening.sql`) kompatibel dengan Supabase Cloud setelah digabung idempoten bersama `Private Bucket` dan Auth Hook.
  - `backend/src/middleware/auth.js` sebelumnya hanya mendukung verifikasi sinkron `HS256`; untuk mendukung JWT asymmetric (`ES256`/`RS256`) pada Supabase Cloud modern sekaligus menjaga perilaku default lokal (`HS256`-only saat `AUTH_ALLOW_JWKS` tidak aktif), diperlukan dukungan opsional JWKS.
- **Baseline Lokal Wajib Utuh:** 9 container Docker (`127.0.0.1`) berstatus `Up`/`healthy`, DB (`auth.users=52`, `public.filters=12`, `public.photos=186`, `public.profiles=52`, `public.sessions=22`, `public.strips=22`, `public.user_roles=52`), dan `/app/uploads` (`186` file).
- **Verifikasi Kuota & Harga Cloud Live (25 Nov 2026):**
  - **Kombinasi Rekomendasi Rp 0 (tanpa kartu kredit):**
    - **Vercel Hobby (`$0`):** `100 GB/bln` bandwidth, auto-HTTPS, SPA rewrite via `frontend/vercel.json`.
    - **Render Free (`$0`):** `750 jam/bln`, `512 MB` RAM, auto-HTTPS, spin down `15 menit` idle / wake `~1 menit`.
    - **Supabase Cloud Free (`$0`):** `500 MB` DB, `1 GB` File Storage, `5 GB` egress + `5 GB` cached egress, `50.000` MAU, auto-pause `7 hari` idle.
  - **Alternatif Rp 0:** **Netlify Free (`$0` — `300 kredit/bln`)** untuk frontend (`frontend/public/_redirects`); **Railway Free (`$0` — trial 30 hari `$5` kredit lalu `$1/bln`)** untuk backend.

## 4. Target Akhir
- Paket migrasi idempoten `supabase/cloud_init.sql` dan dukungan opsional JWKS (`AUTH_ALLOW_JWKS=true`) di `backend/src/middleware/auth.js` terverifikasi aman tanpa merusak regresi lokal.
- Layanan cloud (Supabase Cloud + Render + Vercel) ter-provision setelah persetujuan eksplisit Owner, skema/RLS/RBAC/seed/bucket privat aktif di Supabase Cloud, Custom Access Token Hook `public.custom_access_token_hook` & pengaturan Confirm Email terkonfigurasi, dan URL HTTPS publik live.
- Pengujian E2E HTTPS eksternal pada browser Desktop & Mobile lulus penuh (kamera HTTPS, Guest Mode, Member Login/Gallery, Private Bucket download, Admin RBAC, CORS ketat).
- Baseline Docker lokal tetap 100% utuh (`9` container `Up`, DB `52/12/186/52/22/22/52`, `/app/uploads` `186` file).
- Seluruh kebutuhan proyek berstatus **`17 / 17 VERIFIED`**, dokumentasi penutupan lengkap, dan `phase-5/public-https-deploy` di-merge lokal ke `master` setelah approval Owner.

## 5. Task Breakdown

| Task ID | Deskripsi Pekerjaan | Prioritas | Status | Dependency |
| :--- | :--- | :---: | :---: | :--- |
| `SB-P5-000` | **Batch 5-00 / 5-00B / 5-00C:** Audit Read-Only Git Remote, `auth.js` Backend/Frontend, `import.meta.env` & `localhost` Scan, dan SQL `01`–`07` | `P0` | `VERIFIED` | Kelulusan FASE 04 (`1907355`) |
| `SB-P5-001` | **Batch 5-01:** Penyusunan `PHASE_05.md`, sinkronisasi `ROADMAP.md` & `DEPLOYMENT_PLAN.md`, `supabase/cloud_init.sql` idempoten, dukungan opsional JWKS (`ES256`/`RS256`) di `backend/src/middleware/auth.js`, mock unit test, & regresi lokal | `P0` | `VERIFIED` | `SB-P5-000` |
| `SB-P5-002` | **Batch 5-02 (`0340634`):** Provisioning & Deploy HTTPS Publik Full Vercel Hobby (`$0`, Frontend `snapbox-eight.vercel.app` + Backend Serverless `snapbox-backend.vercel.app`, chunked upload anti-4,5 MB) + Supabase Cloud Free (`$0` `snapbox-prod`, `cloud_init.sql`, Auth Hook `public.custom_access_token_hook`, Private Bucket `snapbox-media`) | `P0` | `VERIFIED` | `SB-P5-001` & Persetujuan Eksplisit Owner |
| `SB-P5-003` | **Batch 5-03 & 5-04:** Automated E2E HTTPS Eksternal (`LIVE_HTTPS_E2E=PASS`), verifikasi baseline lokal tetap utuh, closure `17/17 VERIFIED`, & Phase Gate Merge `--no-ff` ke `master` + Push GitHub | `P0` | `VERIFIED` | `SB-P5-002` |

*Status task valid:* `PENDING` | `IN PROGRESS` | `BLOCKED` | `FAILED` | `COMPLETED` | `VERIFIED`  
*Prioritas valid:* `P0` (Critical) | `P1` (Penting) | `P2` (Penyempurnaan) | `P3` (Opsional)

## 6. Prioritas Pekerjaan
- **P0 (Critical — Wajib Lulus):** `SB-P5-000`, `SB-P5-001` (kesiapan kode/SQL cloud dengan nol regresi lokal), `SB-P5-002` (provisioning & deploy HTTPS Opsi A setelah approval Owner), dan `SB-P5-003` (uji E2E HTTPS eksternal & penutupan `17/17 VERIFIED`).
- **Di Luar Ruang Lingkup FASE 05:**
  - Pembelian domain berbayar atau upgrade paket berbayar di luar tier gratis `$0` tanpa persetujuan Owner.
  - Perubahan alur fitur inti aplikasi di luar konfigurasi kompatibilitas cloud (`cloud_init.sql`, optional JWKS auth, env deployment).
  - Penghapusan atau reset volume Docker lokal (`docker compose down -v`).

## 7. Instruksi Teknis untuk Antigravity

### Batch 5-01 (`SB-P5-001`) — Kesiapan Cloud Tanpa Mengubah Baseline Lokal
- Buat branch `phase-5/public-https-deploy` dari `master` @ `1907355`.
- Susun `docs/phases/PHASE_05.md` dan perbarui `docs/ROADMAP.md` + `docs/DEPLOYMENT_PLAN.md` dengan angka kuota gratis terverifikasi live 25 Nov 2026.
- Buat `supabase/cloud_init.sql` yang menggabungkan `01_schema.sql` s.d. `07_security_hardening.sql` secara idempoten (`DO $$ ... EXCEPTION WHEN duplicate_object` untuk enum, `DROP POLICY IF EXISTS` sebelum tiap `CREATE POLICY`, `ON CONFLICT (name) DO NOTHING` pada seed filter, serta pembuatan `Private Bucket` `snapbox-media` bila `storage.buckets` tersedia) tanpa menyentuh file `01`–`07` lokal.
- Tambahkan dukungan opsional JWKS (`ES256`/`RS256` via native Node `crypto` + `fetch`, tanpa dependency baru) di `backend/src/middleware/auth.js`: aktif hanya saat `AUTH_ALLOW_JWKS=true`, menggunakan `SUPABASE_JWKS_URL` atau `${SUPABASE_URL}/auth/v1/.well-known/jwks.json`, cache 10 menit + 1x force refresh saat `kid` tidak ditemukan, `dsaEncoding: 'ieee-p1363'` untuk `ES256`, serta tetap menolak tegas `ES256`/`RS256`/`HS512`/`none` saat mode default lokal (`AUTH_ALLOW_JWKS` tidak diset/`false`).
- Verifikasi dengan unit test mock JWKS (9 kasus), `docker compose restart backend` (tanpa `-v`), `node tests/e2e_phase2.mjs` (`12/12 PASS`), Automated Browser Smoke QA, dan baseline (`9` container, `52/12/186/52/22/22/52`, `186` file).

### Batch 5-02 (`SB-P5-002`) — Provisioning & Deploy HTTPS Publik (Menunggu Persetujuan Owner)
- Setelah persetujuan eksplisit Owner, siapkan proyek Supabase Cloud Free, jalankan `supabase/cloud_init.sql` di SQL Editor, aktifkan Custom Access Token Hook (`public.custom_access_token_hook`) pada menu Auth Hooks, dan verifikasi pengaturan Confirm Email sesuai alur registrasi/login SnapBox.
- Deploy backend ke Render Free (`STORAGE_DRIVER=supabase`, `AUTH_ALLOW_JWKS=true`, `TRUST_PROXY=true`, `CORS_ORIGINS` origin Vercel eksplisit, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_JWT_SECRET`/`JWT_SECRET`) dan frontend ke Vercel Hobby (`VITE_API_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).

### Batch 5-03 (`SB-P5-003`) — E2E HTTPS Eksternal & Closure
- Uji seluruh alur publik dari jaringan eksternal pada viewport Desktop (`1440x900`) dan Mobile (`390x844`): halaman awal/Guest Mode, izin kamera HTTPS, 12 efek pixel lab, strip 9 frame, registrasi/login, simpan & hapus galeri via Supabase Storage Private Bucket, dan Admin RBAC.
- Pastikan baseline lokal tetap 100% utuh, perbarui dokumen closure (`17/17 VERIFIED`), dan lakukan merge lokal `--no-ff` ke `master` setelah approval Owner.

## 8. File atau Komponen Terdampak
- `docs/phases/PHASE_05.md` (baru — dokumen resmi FASE 05)
- `docs/ROADMAP.md` (diperbarui — status FASE 05 `IN PROGRESS`)
- `docs/DEPLOYMENT_PLAN.md` (diperbarui — angka kuota live 25 Nov 2026 & checklist FASE 04/05)
- `supabase/cloud_init.sql` (baru — paket SQL idempoten khusus Supabase Cloud + Private Bucket `snapbox-media`)
- `backend/src/middleware/auth.js` (diperbarui — dukungan opsional JWKS `ES256`/`RS256` saat `AUTH_ALLOW_JWKS=true`)
- `docs/handoff/CURRENT_TASK.md` & `docs/handoff/LAST_REPORT.md` (diperbarui per batch)
- Konfigurasi platform cloud Vercel Hobby, Render Free, dan Supabase Cloud Free (Batch 5-02 — di luar file `.env` lokal)

## 9. Dependency
- Kelulusan **FASE 04** (`master` @ `1907355`, `QC PASS`, `SEC-03` lokal & Dual-Mode Storage Adapter `VERIFIED`).
- Audit Read-Only **Batch 5-00 / 5-00B / 5-00C** (`PASS`).
- Persetujuan eksplisit Owner sebelum **Batch 5-02** (provisioning akun/layanan cloud dan deploy publik).

## 10. Acceptance Criteria
- [x] `SB-P5-000`: Audit read-only Git remote, `auth.js` backend/frontend, scan `import.meta.env`/`localhost`, dan SQL `01`–`07` selesai tanpa perubahan file.
- [x] `SB-P5-001`: `PHASE_05.md`, `ROADMAP.md`, `DEPLOYMENT_PLAN.md`, `supabase/cloud_init.sql`, dan optional JWKS di `backend/src/middleware/auth.js` selesai, lulus 9 kasus unit test mock JWKS, `node tests/e2e_phase2.mjs` (`12/12 PASS`), Smoke QA (`CONSOLE_ERRORS=0`), dan `SCAN_HITS=0`.
- [x] `SB-P5-002`: Proyek Supabase Cloud (`snapbox-prod`), Vercel Hobby Backend (`https://snapbox-backend.vercel.app`), dan Vercel Hobby Frontend (`https://snapbox-eight.vercel.app`) aktif ber-HTTPS (`$0` tanpa kartu kredit — beralih dari Render ke Vercel Serverless Functions karena Render mewajibkan kartu kredit), `cloud_init.sql` & Auth Hook `public.custom_access_token_hook` berjalan, chunked upload (`0340634`) aktif, dan `/health` publik mengembalikan `storage_driver="supabase"`.
- [x] `SB-P5-003`: Automated E2E HTTPS eksternal (`LIVE_HTTPS_E2E=PASS`: Landing, ProtectedRoute, Guest Mode + Grayscale, Authenticated Cloud + Thresholding + Chunked Upload max `146.722` bytes `< 4,5 MB` + Gallery + Download + Delete cleanup `0` sesi, `CONSOLE_ERRORS=0`), baseline Docker lokal (`52/12/186/52/22/22/52` & `186` file) tetap utuh, `17/17 VERIFIED`, dan merge `--no-ff` ke `master` + push GitHub disetujui Owner.

## 11. Testing Checklist
- [x] Unit test terisolasi `backend/src/middleware/auth.js` (mode lokal default `AUTH_ALLOW_JWKS` unset + mode cloud `AUTH_ALLOW_JWKS=true` dengan mock JWKS EC P-256 — 9 kasus `JWKS_AUTH_MOCK_TEST=PASS`).
- [x] Regression suite lokal: `node tests/e2e_phase2.mjs` (`12/12 PASS` + `Cleanup: PASS`, termasuk `T04`).
- [x] Automated Browser Smoke QA (`/` & `/login` lokal, `1440x900`) dengan `CONSOLE_ERRORS=0`, `PAGE_EXCEPTIONS=0`, `HTTP_401_COUNT=0`.
- [x] Integritas baseline lokal: `9` container `Up`, DB `52/12/186/52/22/22/52`, `/app/uploads` `186` file.
- [x] Automated E2E HTTPS publik pada URL produksi (`LIVE_HTTPS_E2E=PASS` — Batch 5-03).

## 12. Risiko dan Mitigasi

| Risiko | Dampak | Mitigasi |
| :--- | :--- | :--- |
| Aktivasi JWKS melemahkan verifikasi lokal `HS256`-only (`T04`) | Token `ES256`/`HS512`/`none` diterima saat mode lokal | Kunci JWKS di balik flag eksplisit `AUTH_ALLOW_JWKS=true`; jika unset/false, hanya `HS256` yang diterima dan seluruh algoritma lain ditolak |
| Supabase Cloud memindahkan proyek baru ke JWT signing asymmetric (`ES256`) | Backend hanya dengan `JWT_SECRET` HS256 akan mengembalikan `401` | Sediakan dukungan opsional JWKS (`ES256`/`RS256`) dengan cache 10 menit + refresh saat `kid` baru dan `dsaEncoding='ieee-p1363'` |
| Render Free mengalami cold start ~1 menit setelah 15 menit idle | Permintaan API pertama setelah idle terasa lambat atau timeout singkat | Dokumentasikan perilaku cold start Render Free dan pastikan frontend menangani retry/pesan error dengan ramah |
| Auth Hook `public.custom_access_token_hook` lupa diaktifkan di dashboard Supabase Cloud | Klaim `user_role` tidak masuk JWT saat login | Cantumkan checklist eksplisit di akhir `supabase/cloud_init.sql` dan wajib verifikasi pada Batch 5-02 |
| Kebocoran secret/JWT/email/path lokal ke dokumentasi atau Git | Pelanggaran keamanan dan penolakan QC | Jalankan redaction scan (`SCAN_HITS=0`) sebelum setiap commit dan larang keras memasukkan `.env` ke Git |

## 13. Kriteria Kelulusan
- Seluruh task `P0` (`SB-P5-000` s.d. `SB-P5-003`) berstatus `VERIFIED` berdasarkan bukti aktual.
- Tidak ada regresi pada fitur sebelumnya maupun baseline local Docker (`52/12/186/52/22/22/52` dan `186` file `/app/uploads`).
- URL HTTPS publik aktif, teruji E2E dari jaringan eksternal (Desktop & Mobile), dan seluruh kebutuhan berstatus `17/17 VERIFIED`.
- Dokumentasi penutupan (`PROJECT_STATE.md`, `CHANGELOG.md`, `ROADMAP.md`, `PHASE_05.md`) diperbarui dan disetujui Owner pada Phase Gate.

## 14. Format Laporan
Antigravity melaporkan hasil per batch melalui `docs/handoff/LAST_REPORT.md` sesuai standar 9 bagian pada `docs/MASTER_PROMPT_ANTIGRAVITY.md` tanpa secret, email, maupun path absolut lokal.

## 15. Status Fase
`VERIFIED (CLOSED — Merged into master via --no-ff & Pushed to GitHub)` *(Seluruh Batch `5-00` s.d. `5-04` selesai; `17/17 VERIFIED`; URL publik aktif pada `https://snapbox-eight.vercel.app` & `https://snapbox-backend.vercel.app`; branch `phase-5/public-https-deploy` dipertahankan untuk Vercel Production Branch.)*
