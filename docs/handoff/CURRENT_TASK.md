# CURRENT TASK — Handoff Gemini → Antigravity

- **Task ID:** `SB-P3-004` (Batch 03-04 — Autentikasi Supabase Studio via Kong + Hardening & Runtime QA Webhook n8n `INT-01` / `FR-10`)
- **Fase:** `PHASE 03 — Feature Completion, Guest Mode & Infra Hardening`
- **Prioritas:** `P0`
- **Status:** `COMPLETED — READY FOR BATCH 03-05` *(Menunggu QC Mandor sebelum masuk Batch 03-05: Regresi E2E Akhir, Closure Docs & Phase Gate)*

## 1. Kondisi Saat Ini
- **Branch / Baseline:** `phase-03/guest-mode-and-hardening` (di atas `0a3009d` / `master` @ `40a057c`).
- **`SB-P3-001` (Batch 03-01):** `VERIFIED` (QC PASS).
- **`SB-P3-002` (Batch 03-02 — `BUG-10`):** `VERIFIED` (QC PASS).
- **`SB-P3-003` (Batch 03-03 — `FR-11` Guest Mode & Login Redirect Fix):** `VERIFIED` (QC PASS).
- **`SB-P3-004` (Batch 03-04 — Studio Auth & Hardening Webhook n8n `INT-01` / `FR-10`):** `VERIFIED`:
  - **Studio Auth via Kong (`supabase/volumes/api/kong.yml`, `docker-compose.yml`):** Mengaktifkan `_transform: true`, menambahkan service `dashboard` (`http://studio:3000/`) dengan plugin `basic-auth` (`hide_credentials: true`) dan consumer `DASHBOARD` berbasis `${DASHBOARD_USERNAME}` / `${DASHBOARD_PASSWORD}`, memetakan `127.0.0.1:3000:3000` melalui `snapbox-kong` (`KONG_PROXY_LISTEN: "0.0.0.0:8000, 0.0.0.0:3000"`), serta menghapus eksposur port langsung pada container `snapbox-studio`. Uji HTTP: tanpa auth -> `401`, salah auth -> `401`, auth sah -> `307 -> /project/default -> 200`; regresi `/auth/v1/health`, `/health`, `/health/supabase`, `/`, dan alur login API tetap `200`.
  - **Hardening Webhook n8n (`INT-01` / `FR-10`):** Menambahkan `N8N_WEBHOOK_SECRET` di `.env` (tidak ter-track Git), placeholder di `.env.example`, injeksi env di `docker-compose.yml` (`backend` & `n8n` dengan `N8N_BLOCK_ENV_ACCESS_IN_NODE: "false"`), pengiriman header `X-SnapBox-Webhook-Secret` pada `backend/src/services/n8nService.js`, serta workflow bersih tanpa secret literal di `n8n/workflows/snapbox-photo-saved.json` (`SnapBoxWhSaved01`, aktif di `snapbox-n8n`; workflow lama `YeU6pVdlo1ClITqp` dinonaktifkan tanpa dihapus).
  - **Runtime QA & Cleanup:** Webhook tanpa/salah secret -> `401`; secret valid -> `200` (`ok: true`); simpan sesi user login -> `201` + log backend `HTTP 200` dari n8n; simpan sesi saat `snapbox-n8n` dihentikan -> tetap `201` dalam `28ms` (non-blocking) + log warning backend + pemulihan `snapbox-n8n` (`healthz=200`). Seluruh data uji telah dibersihkan 100% (`auth.users=52`, `filters=12`, `photos=177`, `profiles=52`, `sessions=21`, `strips=21`, `user_roles=52`, `/app/uploads=177` file).

## 2. Langkah Berikutnya
- Menunggu QC Mandor atas Batch 03-04, lalu melanjutkan ke **Batch 03-05 (`SB-P3-005`: Regresi E2E Penuh, Cleanup, Closure Docs & Phase Gate FASE 03)**.
