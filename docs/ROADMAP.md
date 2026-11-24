# SnapBox — Phase-Gated Development Roadmap

> **Status Dokumen:** Active (Single Source of Truth — Rencana Pengembangan)  
> **Metode:** Phase-Gated Development (Setiap fase wajib lulus Approval Gate Owner)

## Prinsip Utama Roadmap
1. **Baseline Lokal Terjaga:** Local Docker Deployment di laptop Owner (RAM 16 GB) adalah baseline akademik yang wajib tetap berjalan penuh di setiap fase.
2. **Lokal Dulu, Publik Kemudian:** FASE 02 dan FASE 03 berfokus 100% pada lingkungan lokal dan gratis tanpa menyentuh public deployment maupun layanan berbayar.
3. **Safety First pada Data & Volume:** Backup konsisten database dan volume Docker wajib dilakukan di luar Git repo sebelum migrasi (controlled stop, tanpa live raw archiving, dengan verifikasi integritas & restore test), migrasi diterapkan eksplisit pada DB existing + rollback, dan larangan keras `docker compose down -v`.

## Ringkasan Fase

| Fase | Nama Fase | Status | Fokus & Prioritas Utama | Dependency |
| :---: | :--- | :--- | :--- | :--- |
| **FASE 01** | Project Audit & Documentation | `VERIFIED` *(Selesai & di-merge ke `master`)* | Audit forensik read-only dan 15 dokumen resmi konsisten | Lampiran ZIP, PDF, Spreadsheet, Final Freeze |
| **FASE 02** | Local Stabilization, Security Hardening & Core Fixes | `VERIFIED` *(Selesai & di-merge ke `master` @ `40a057c`)* | **100% Lokal & Gratis:** Backup konsisten DB/volume + restore test, audit katalog & hardening privilege DB + RLS (`07_security_hardening.sql`), tutup P0 lokal (`SEC-01`, `SEC-02`, `SEC-04`, `CFG-01`) & P1 inti termasuk port binding loopback (`SEC-06`), lockfiles, automated test suite (`tests/e2e_phase2.mjs` `12/12 PASS`), runtime verification & manual UI Owner (`UI OK`) | Approval penutupan FASE 01 & Approval terpisah FASE 02 |
| **FASE 03** | Feature Completion, Guest Mode & Infra Hardening | `READY FOR PHASE GATE QC & MERGE APPROVAL` *(Selesai eksekusi di `phase-03/guest-mode-and-hardening`; menunggu QC Mandor & approval merge ke `master`)* | **100% Lokal & Gratis:** Perbaikan `BUG-10` (optimasi slider DIP & dekorasi `vintage_film`), implementasi **Guest / Quick Booth Mode (`FR-11` — Option 1)** + perbaikan login redirect, aktivasi **Basic Auth Supabase Studio via Kong** (`127.0.0.1:3000`), serta hardening & ekspor bersih workflow n8n **`INT-01` / `FR-10`** (`N8N_WEBHOOK_SECRET`, uji non-blocking, `n8n/workflows/snapbox-photo-saved.json`). *(Catatan: fitur hapus sesi Admin ditunda / di luar scope FASE 03 sesuai keputusan Owner.)* | Kelulusan FASE 02 (`40a057c`) |
| **FASE 04** | Deployment Preparation & Production Architecture | `PENDING` *(Fase Berikutnya)* | Verifikasi syarat tugas kuliah & harga hosting aktual (live), finalisasi arsitektur produksi terpisah (tanpa merusak local Docker), storage adapter jika perlu, production build/Dockerfiles, **penanganan `SEC-03` (rotasi penuh secret sensitif produksi)**, kesiapan keamanan & backup | Kelulusan FASE 03 + Verifikasi Ketentuan Tugas |
| **FASE 05** | Publication & Final E2E Testing | `PENDING` | Public HTTPS deployment, pengujian E2E menyeluruh dari jaringan eksternal (termasuk kamera HTTPS, Guest Mode, Member Gallery, Admin RBAC), verifikasi baseline lokal tetap utuh, final documentation & handover link RJ23C | Kelulusan FASE 04 + Approval Biaya/Deploy Owner |

## Detail Gate Per Fase

- **FASE 01 Gate (`SB-P1-003`):** Tepat 15 file dokumentasi resmi konsisten tersimpan di repo (`SB-P1-002`), `RAW_INSPECTION_DUMP.md` utuh, 0 perubahan kode/config, 0 secret bocor, `LAST_REPORT.md` diverifikasi Gemini dan disetujui Owner (`VERIFIED`).
- **FASE 02 Gate:** Backup konsisten & restore test terverifikasi, migrasi eksplisit & keputusan privilege bersyarat berbasis audit katalog berhasil tanpa merusak jalur sah backend/GoTrue/trigger/RLS, seluruh P0 lokal (`SEC-01`, `SEC-02`, `SEC-04`, `CFG-01`) dan P1 inti termasuk loopback port binding `VERIFIED` di runtime (`SEC-03` tetap tercatat sebagai target FASE 04), 0 sentuhan public deploy/biaya, automated tests hijau 100%, disetujui Owner (`VERIFIED` @ `40a057c`).
- **FASE 03 Gate:** `BUG-10`, Guest / Quick Booth Mode (`FR-11` Option 1) + Login-Required Gallery, Basic Auth Supabase Studio via Kong (`401`/`200`), dan hardening + ekspor aman workflow n8n `INT-01` seluruhnya `VERIFIED` via automated test (regresi `tests/e2e_phase2.mjs` `12/12 PASS` + automated browser CDP `consoleErrors=0`), baseline DB & `/app/uploads` utuh, siap QC Mandor & persetujuan merge Owner ke `master`.
- **FASE 04 Gate:** `SEC-03` tertutup melalui rotasi penuh secret produksi, arsitektur publik + estimasi biaya live + checklist keamanan disetujui Owner; baseline lokal tetap 100% jalan.
- **FASE 05 Gate:** URL publik HTTPS aktif & teruji E2E dari browser/jaringan eksternal, baseline lokal tetap `VERIFIED`, link siap dicantumkan pada spreadsheet RJ23C.
