# CURRENT TASK — Handoff Gemini → Antigravity

- **Task ID Terakhir:** `SB-P4-002` (Batch 4-02 — Backup Konsisten Pra-`SEC-03` + Verifikasi Integritas + Restore Test Terisolasi)
- **Fase Aktif:** `PHASE 04 — Hardening Pra-Publik (SEC-03) & Persiapan Public HTTPS Deployment` → **IN PROGRESS**
- **Status:** `COMPLETED` *(Batch 4-02 selesai pada branch `phase-4/sec03-deploy-prep` — menunggu QC Mandor & persetujuan Owner untuk lanjut ke Batch 4-03 `SEC-03`)*

## 1. Kondisi Saat Ini
- **Branch Aktif:** `phase-4/sec03-deploy-prep` (commit lokal pasca Batch 4-02, tanpa `git push` dan tanpa merge).
- **Status FASE 04:** `IN PROGRESS` — `SB-P4-000` (`VERIFIED`), `SB-P4-001` (`COMPLETED`), dan `SB-P4-002` (`COMPLETED`: backup konsisten tersimpan di `..\SnapBox-backups\phase-04-pre-sec03_20261125_024558`, seluruh 5 artefak lolos `SHA256SUMS.txt`, `pg_restore --list` `471` baris TOC, `uploads_data.tar.gz` `186` file, SQLite n8n `PRAGMA integrity_check = ok`, dan restore test terisolasi mengembalikan angka eksak `52/12/186/52/22/22/52`).
- **Status Proyek:** **`16 / 17 VERIFIED`**, **`0 / 17 STATIC VERIFIED`**, **`0 / 17 UNVERIFIED`**, **`1 / 17 NOT IMPLEMENTED`** (`SEC-03` & Public HTTPS Deployment — siap masuk Batch 4-03 setelah QC Mandor).
- **Baseline Lokal:** 9 container Docker SnapBox (`127.0.0.1`), DB (`auth.users=52`, `public.filters=12`, `public.photos=186`, `public.profiles=52`, `public.sessions=22`, `public.strips=22`, `public.user_roles=52`), dan `/app/uploads` (`186` file) 100% utuh; 0 container `snapbox-restore-test` tersisa.

## 2. Langkah Berikutnya
- Menunggu hasil QC Mandor dan persetujuan Owner untuk menjalankan **Batch 4-03 (`SB-P4-003`)**: Eksekusi `SEC-03` (rotasi penuh secret & key lokal, update 5 role DB & `app.settings.jwt_secret`, isi `CORS_ORIGINS` eksplisit, recreate container terkait, dan regresi penuh).
