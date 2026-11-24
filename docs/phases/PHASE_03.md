# PHASE 03 — Feature Completion, Guest Mode & Infra Hardening

> **STATUS FASE:** `CLOSED (QC PASS — Merged locally into master via --no-ff; FASE 04 BELUM DISETUJUI)` — **Phase Gate FASE 03 telah disetujui oleh Owner pada branch `phase-03/guest-mode-and-hardening` (di atas `master` @ `40a057c`)**  
> **BATASAN RUANG LINGKUP MUTLAK:** 100% fokus pada **lingkungan lokal (Docker Compose baseline di laptop Owner RAM 16 GB)**. **DILARANG menyentuh `SEC-03` (rotasi secret produksi), Public HTTPS Deployment, maupun fitur hapus sesi Admin.**

## 1. Nama Fase
`PHASE 03 — Feature Completion, Guest Mode & Infra Hardening`

## 2. Tujuan
Menyelesaikan 4 target inti FASE 03 pada baseline lokal SnapBox:
1. Memperbaiki **`BUG-10`** (optimasi performa slider DIP di `PhotoEditor.jsx` tanpa menurunkan resolusi unduhan, serta menambahkan dekorasi `sparkles` & `hearts` pada template `vintage_film` di `PhotoStripComposer.jsx`).
2. Mengimplementasikan **`FR-11` (Guest / Quick Booth Mode — Option 1)**: pengunjung tanpa login dapat membuka `/camera` melalui CTA yang jelas, mengambil 4 pose, mengedit dengan 6 filter DIP, menyusun photo strip, melihat pratinjau, dan mengunduh PNG client-side tanpa login; tombol simpan galeri terkunci khusus user login dan endpoint API tetap menolak `401` tanpa token; data tamu tidak menyentuh DB maupun `/app/uploads`.
3. Mengaktifkan **Autentikasi Supabase Studio**: mengunci akses `127.0.0.1:3000` menggunakan kredensial `DASHBOARD_USERNAME` / `DASHBOARD_PASSWORD` dari `.env` sehingga akses tanpa kredensial mengembalikan HTTP `401` dan akses sah mengembalikan HTTP `200` tanpa mengganggu `auth`, `rest`, `frontend`, maupun `backend`.
4. Memverifikasi dan melakukan hardening **Webhook n8n (`INT-01` / `FR-10`)**: menambahkan header shared secret `N8N_WEBHOOK_SECRET`, menolak request tanpa/salah secret, memverifikasi trigger sukses saat simpan sesi, menguji perilaku non-blocking saat `n8n` dihentikan, dan mengekspor workflow bersih tanpa secret literal ke `n8n/workflows/`.

## 3. Kondisi Awal
- Baseline `master` @ `40a057c` (hasil penutupan FASE 02): **`12/16 VERIFIED`**, **`2/16 STATIC VERIFIED`** (DIP Editor #4 & Photo Strip Composer #5 karena `BUG-10`), **`1/16 UNVERIFIED`** (`INT-01` n8n hanya terkonfirmasi aktif & `Started` secara read-only), **`1/16 NOT IMPLEMENTED`** (`FR-11` Guest Mode & Public Deploy HTTPS), `0/16 FAILED`, `0/16 BLOCKED`.
- Baseline data & penyimpanan lokal: `filters=12`, `photos=177`, `profiles=52`, `sessions=21`, `strips=21`, `user_roles=52`, `/app/uploads=177` file.
- Automated E2E API/DB (`tests/e2e_phase2.mjs`) lulus `12/12 PASS`; Playwright / browser test runner belum terpasang di `package.json`.

## 4. Target Akhir
- `BUG-10` selesai dan terverifikasi via automated browser UI test (`console error = 0`).
- `FR-11` (Guest / Quick Booth Mode) berfungsi penuh tanpa login dan terverifikasi via automated browser test (fake camera) + regresi auth API tetap `401` tanpa token dan DB/uploads tidak tersentuh oleh sesi guest.
- Akses Supabase Studio (`127.0.0.1:3000`) terlindungi autentikasi `DASHBOARD_USERNAME`/`DASHBOARD_PASSWORD` (`401` tanpa kredensial, `200` dengan kredensial sah).
- Integrasi n8n (`INT-01` / `FR-10`) terverifikasi end-to-end dengan `N8N_WEBHOOK_SECRET`, uji non-blocking saat `n8n` berhenti, dan workflow bersih terekspor ke `n8n/workflows/`.
- Seluruh automated regression (API + UI browser) lulus 100% dan baseline DB/uploads tetap terjaga bersih.

## 5. Task Breakdown

| Task ID | Deskripsi Pekerjaan | Prioritas | Status | Dependency |
| :--- | :--- | :---: | :---: | :--- |
| `SB-P3-001` | **Batch 03-01 (`c1c2a0a`) — Branch Kickoff, `PHASE_03.md` & Raw Evidence Pull:** Buat branch `phase-03/guest-mode-and-hardening` dari `master` @ `40a057c`, susun `docs/phases/PHASE_03.md`, update handoff docs, commit lokal docs, dan tarik bukti mentah kode/konfigurasi target. | `P0` | `VERIFIED` | Penutupan FASE 02 (`40a057c`) |
| `SB-P3-002` | **Batch 03-02 (`e2014d5`) — Perbaikan `BUG-10` & Automated UI QA:** Optimasi performa slider DIP di `PhotoEditor.jsx` (preview responsif tanpa menurunkan resolusi unduhan/simpan) + tambahkan render dekorasi `sparkles` & `hearts` pada template `vintage_film` di `PhotoStripComposer.jsx`, lalu uji via automated browser UI test (`console error = 0`). | `P1` | `VERIFIED` | `SB-P3-001` |
| `SB-P3-003` | **Batch 03-03 (`0a3009d`) — Implementasi `FR-11` (Guest / Quick Booth Mode) & Automated UI QA:** Buka akses `/camera` untuk guest tanpa login lewat CTA jelas (landing/login & navbar), izinkan alur 4 pose + 6 filter DIP + susun strip + unduh PNG client-side tanpa login, kunci tombol `Simpan sesi` khusus user login (arahkan/edukasi login tanpa menghapus state atau data server), pastikan API backend tetap `401` tanpa token dan 0 tulisan DB/`/app/uploads` untuk guest, lalu uji via automated browser test (fake camera). | `P0` | `VERIFIED` | `SB-P3-002` |
| `SB-P3-004` | **Batch 03-04 (`7c248df`) — Studio Auth & Hardening Webhook n8n (`INT-01` / `FR-10`) + Runtime QA:** Konfigurasi autentikasi Supabase Studio (`127.0.0.1:3000`) memakai `DASHBOARD_USERNAME`/`DASHBOARD_PASSWORD` dari `.env` (`401` tanpa kredensial, `200` dengan kredensial sah, layanan lain tidak terganggu); tambahkan header `N8N_WEBHOOK_SECRET` pada `n8nService.js` dan validasi pada workflow n8n (tolak tanpa/salah secret, sukses saat simpan sesi), uji non-blocking saat `snapbox-n8n` dihentikan, dan ekspor workflow bersih tanpa secret literal ke `n8n/workflows/`. | `P0` | `VERIFIED` | `SB-P3-001` |
| `SB-P3-005` | **Batch 03-05 (Closure Commit) — Regresi E2E Penuh, Cleanup, Closure Docs & Phase Gate:** Jalankan seluruh regresi API (`tests/e2e_phase2.mjs`) + automated browser UI smoke suite + verifikasi Studio Auth & n8n `INT-01`, verifikasi baseline DB (`12/177/52/21/21/52`) & `/app/uploads` (`177`), mutakhirkan `PROJECT_STATE.md`, `ROADMAP.md`, `CHANGELOG.md`, `PHASE_03.md`, `LAST_REPORT.md`, `CURRENT_TASK.md`, dan siapkan gate approval Owner. | `P0` | `VERIFIED` | `SB-P3-002`, `SB-P3-003`, `SB-P3-004` |

## 6. Prioritas Pekerjaan
- **P0 (Critical):** `SB-P3-001`, `SB-P3-003` (`FR-11`), `SB-P3-004` (Studio Auth + `INT-01`/`FR-10`), `SB-P3-005` (Regresi & Closure).
- **P1 (Penting):** `SB-P3-002` (`BUG-10`).
- **Di Luar Ruang Lingkup FASE 03 (OUT — Eksplisit):**
  - `SEC-03` (rotasi penuh secret sensitif produksi pada `.env`) → **Ditunda ke FASE 04**.
  - Segala bentuk Public HTTPS Deployment, domain, atau layanan berbayar → **Ditunda ke FASE 04–05**.
  - Fitur hapus sesi Admin (penghapusan sesi lintas user dari dashboard Admin) → **Di luar scope FASE 03 sesuai keputusan Owner**.

## 7. Instruksi Teknis untuk Antigravity
1. **Peta 5 Batch Kerja:**
   - **Batch 03-01:** Kickoff branch `phase-03/guest-mode-and-hardening`, dokumentasi awal `PHASE_03.md`, dan penarikan bukti mentah kode/konfigurasi (read-only).
   - **Batch 03-02:** Perbaikan `BUG-10` + verifikasi automated browser UI test (`console error = 0`).
   - **Batch 03-03:** Implementasi `FR-11` Guest Mode + verifikasi automated browser test dengan fake camera + cek isolasi DB/`/app/uploads`.
   - **Batch 03-04:** Aktivasi autentikasi Studio + hardening webhook n8n (`N8N_WEBHOOK_SECRET`, ekspor ke `n8n/workflows/`, uji non-blocking).
   - **Batch 03-05:** Regresi penuh (API + UI), verifikasi cleanup & baseline, dan penutupan dokumentasi FASE 03.
2. **Metode Verifikasi UI (Mode Investor):**
   - Seluruh verifikasi UI pada Batch 03-02, 03-03, dan 03-05 wajib menggunakan **automated browser test oleh Antigravity** (`/browser` atau Playwright headless) dengan syarat **`console error = 0`**, tanpa membebankan QA manual wajib ke Owner.
3. **Keselamatan Data, Infra & Strategi Rollback:**
   - **DILARANG KERAS** menjalankan `docker compose down -v` atau menghapus volume (`postgres_data`, `uploads_data`, `n8n_data`).
   - Pekerjaan terisolasi di branch `phase-03/guest-mode-and-hardening`.
   - Sebelum mengedit file infra (`docker-compose.yml`, `kong.yml`) atau workflow n8n, simpan salinan/backup aman di luar repo (`..\SnapBox-backups\`) atau commit checkpoint lokal sehingga rollback dapat dilakukan cepat per file/commit tanpa menyentuh volume data.

## 8. File atau Komponen Terdampak
- **Dokumentasi:** `docs/phases/PHASE_03.md` (baru), `docs/PROJECT_STATE.md`, `docs/CHANGELOG.md`, `docs/handoff/CURRENT_TASK.md`, `docs/handoff/LAST_REPORT.md`
- **Frontend (`BUG-10` & `FR-11`):** `frontend/src/App.jsx`, `frontend/src/components/Navbar.jsx`, `frontend/src/components/ProtectedRoute.jsx`, `frontend/src/pages/LoginPage.jsx`, `frontend/src/pages/PhotoboothPage.jsx`, `frontend/src/components/editor/PhotoEditor.jsx`, `frontend/src/components/strip/PhotoStripComposer.jsx`, `frontend/src/components/strip/FinalStripPreview.jsx`, `frontend/src/utils/dipAlgorithms.js`
- **Backend & Infra (Studio Auth & `INT-01`):** `backend/src/services/n8nService.js`, `backend/src/server.js`, `docker-compose.yml`, `supabase/volumes/api/kong.yml`, `.env.example`, `n8n/workflows/` (baru, tanpa secret literal)
- **Pengujian:** `tests/e2e_phase2.mjs` (regresi) & skrip/suite automated UI browser FASE 03 di `tests/`

## 9. Dependency
- FASE 02 berstatus `VERIFIED` dan telah di-merge ke `master` @ `40a057c`.
- 9 container Docker lokal SnapBox aktif dan sehat (`127.0.0.1` loopback binding).
- Keputusan Owner menyetujui ruang lingkup 4 item inti FASE 03.

## 10. Acceptance Criteria
- [x] `BUG-10` (`SB-P3-002`): Slider DIP di `PhotoEditor.jsx` responsif tanpa mengorbankan resolusi hasil unduhan/simpan; dekorasi `sparkles` & `hearts` ter-render pada `vintage_film` di `PhotoStripComposer.jsx`; automated browser test lulus dengan `console error = 0`.
- [x] `FR-11` (`SB-P3-003`): Pengunjung tanpa login dapat mengakses `/camera` via CTA jelas, mengambil 4 foto (fake camera), memakai 6 filter DIP, menyusun strip, dan mengunduh PNG tanpa login.
- [x] `FR-11` Isolasi Keamanan: Tombol `Simpan sesi` terkunci bagi guest; endpoint API privat (`/api/photos/*`, `/api/auth/me`) tetap mengembalikan `401` tanpa Bearer token; sesi guest menghasilkan `0` baris baru di DB dan `0` file baru di `/app/uploads`.
- [x] Studio Auth (`SB-P3-004`): Akses ke `http://127.0.0.1:3000` tanpa kredensial mengembalikan `401`, dan dengan `DASHBOARD_USERNAME`/`DASHBOARD_PASSWORD` dari `.env` mengembalikan `200`, tanpa mengganggu `auth`, `rest`, `frontend`, atau `backend`.
- [x] Webhook n8n `INT-01` / `FR-10` (`SB-P3-004`): `n8nService.js` mengirim header `N8N_WEBHOOK_SECRET`; request tanpa/salah secret ditolak; simpan sesi valid memicu eksekusi workflow sukses; saat `snapbox-n8n` berhenti, simpan sesi tetap sukses (non-blocking); definisi workflow bersih (0 secret literal) terekspor ke `n8n/workflows/`.
- [x] Regresi & Baseline (`SB-P3-005`): `tests/e2e_phase2.mjs` (`12/12 PASS`) + automated UI suite FASE 03 lulus 100%, baseline DB & `/app/uploads` bersih setelah cleanup, `0` sentuhan pada `SEC-03` maupun Public Deploy.

## 11. Testing Checklist
- [x] Automated browser UI test `BUG-10` (slider DIP + dekorasi `vintage_film`, `console error = 0`).
- [x] Automated browser UI test `FR-11` (alur Guest Mode dengan fake camera + unduh PNG + guard `Simpan sesi` + cek API `401`).
- [x] Uji HTTP autentikasi Supabase Studio (`401` tanpa kredensial vs `200` dengan kredensial `.env`).
- [x] Uji webhook n8n: tolak tanpa/salah secret, sukses dengan `N8N_WEBHOOK_SECRET`, uji non-blocking saat `snapbox-n8n` stop, verifikasi ekspor `n8n/workflows/` bebas secret.
- [x] Regresi penuh `node tests/e2e_phase2.mjs`, `frontend npm run build`, dan verifikasi baseline DB (`12/177/52/21/21/52`) + `/app/uploads` (`177`).

## 12. Risiko dan Mitigasi
| Risiko | Dampak | Mitigasi |
| :--- | :--- | :--- |
| Penurunan kualitas resolusi saat optimasi slider DIP | Hasil cetak strip buram | Gunakan resolusi preview ringan hanya saat interaksi slider, lalu proses/ekspor ulang pada resolusi penuh asli saat commit/lanjut strip |
| Guest Mode membuka celah akses API/DB tanpa login | Data privat atau storage bocor/disalahgunakan | Jangan melonggarkan `requireAuth` di backend maupun RLS; guest bekerja 100% client-side |
| Salah konfigurasi basic auth / proxy di Studio | `auth`, `rest`, atau Studio gagal terhubung ke `meta` | Isolasi auth hanya pada endpoint/proxy Studio eksternal tanpa mengubah jalur internal `snapbox-network`; backup config sebelum edit |
| Secret webhook bocor saat ekspor workflow n8n | Kebocoran credential ke Git | Simpan secret di env/header atau credential terpisah dan lakukan scan zero-secret pada `n8n/workflows/` sebelum commit |

## 13. Kriteria Kelulusan
- Seluruh task `P0` dan `P1` (`SB-P3-001` s.d. `SB-P3-005`) berstatus `VERIFIED` berdasarkan bukti automated test aktual.
- Tidak ada regresi pada fitur FASE 02 maupun baseline local Docker (`0` penggunaan `docker compose down -v`).
- Dokumentasi (`PROJECT_STATE.md`, `CHANGELOG.md`, `PHASE_03.md`) mutakhir dan disetujui Owner pada FASE 03 Gate.

## 14. Format Laporan
Antigravity melaporkan hasil setiap batch task pada `docs/handoff/LAST_REPORT.md` sesuai standar 9 bagian di `docs/MASTER_PROMPT_ANTIGRAVITY.md`.

## 15. Status Fase
`CLOSED (QC PASS — Merged locally into master via --no-ff; FASE 04 BELUM DISETUJUI)` — **Seluruh 5 batch FASE 03 (`SB-P3-001` @ `c1c2a0a`, `SB-P3-002` @ `e2014d5`, `SB-P3-003` @ `0a3009d`, `SB-P3-004` @ `7c248df`, dan `SB-P3-005` @ `5613252`) telah lulus QC PASS dan Phase Gate FASE 03 telah disetujui oleh Owner; branch `phase-03/guest-mode-and-hardening` di-merge lokal (`--no-ff`, tanpa `git push`) ke `master`.**
