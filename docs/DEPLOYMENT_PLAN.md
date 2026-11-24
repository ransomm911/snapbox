# SnapBox — Local & Public Deployment Plan

> **Status Dokumen:** Active (FASE 04 — **Opsi A: Hybrid Managed Cloud Dikunci Owner**; verifikasi harga/kuota live dan provisioning dilakukan pada FASE 05)  
> **Terakhir Diperbarui:** 2026-11-25 (FASE 04 — Batch 4-01)

## 1. Pemisahan Tegas Dua Target Lingkungan

SnapBox dikelola dengan **dua target lingkungan terpisah** yang tidak boleh saling merusak:
1. **Baseline Lokal — Local Deployment (Docker Compose 9 Container):**
   - Wajib tetap 100% utuh dan berjalan penuh di mesin lokal (`frontend`, `backend`, `db`, `auth`, `rest`, `meta`, `kong`, `studio`, `n8n`, `uploads_data`, `postgres_data`, `n8n_data`).
   - Pada FASE 02 (`SB-P2-010`), published port host yang memang dibutuhkan dibatasi ke loopback `127.0.0.1` dan port tidak perlu dihilangkan agar tidak memaparkan layanan dev ke jaringan lokal (LAN/Wi-Fi), sementara komunikasi antarkontainer tetap memakai `snapbox-network` dan Docker DNS.
   - Seluruh perubahan untuk public deployment di FASE 04–05 tidak boleh merusak atau mengubah kebutuhan baseline lokal ini.
2. **Target Publikasi Terpisah — Public Deployment (HTTPS Web Photobooth Publik):**
   - Menghasilkan URL publik HTTPS stabil bagi SnapBox sebagai web photobooth publik mandiri yang dapat diakses dari browser desktop maupun mobile tanpa bergantung pada mesin lokal.
   - Mendukung **Guest / Quick Booth Mode (`FR-11` — Option 1)** (buka langsung, ambil 4 foto, edit 12 efek pixel lab, susun strip dengan 9 frame kurasi, preview, unduh PNG tanpa login) sambil tetap mewajibkan login untuk simpan galeri pribadi dan RBAC untuk Admin Dashboard.

## 2. Persyaratan Teknis, Prasyarat Terverifikasi & Keamanan

- **Prasyarat yang Sudah `VERIFIED` (FASE 02 – FASE 03.5):**
  - Status proyek berada pada **`16 / 17 VERIFIED`**, **`1 / 17 NOT IMPLEMENTED`** (`SEC-03` & Public HTTPS Deployment).
  - **Guest Mode (`FR-11` Option 1)**, **Supabase Studio Basic Auth via Kong (`127.0.0.1:3000`)**, dan **n8n webhook hardening (`INT-01`, shared secret + non-blocking `201`)** seluruhnya telah `VERIFIED`.
  - **Pemetaan `SEC-03` (Batch 4-00 & 4-00B):** 5 role PostgreSQL (`postgres`, `authenticator`, `pgbouncer`, `supabase_auth_admin`, `supabase_storage_admin`) dan parameter `app.settings.jwt_secret` / `app.settings.jwt_exp` telah dipetakan untuk rotasi penuh secret lokal di FASE 04.
  - **Kesiapan Storage Adapter:** `backend/src/services/storage.js` telah terisolasi rapi sehingga siap ditingkatkan menjadi Dual-Mode Storage Adapter (`STORAGE_DRIVER=local` default `/app/uploads` vs `supabase` private bucket) pada Batch 4-04.
- **HTTPS Wajib:** Diperlukan browser agar `navigator.mediaDevices.getUserMedia` dapat mengakses kamera pada domain non-localhost.
- **End-to-End Fungsional:** Tidak hanya frontend statis; login/register, simpan galeri, unduh privat, dan admin dashboard wajib tersambung ke backend & database publik yang benar.
- **SPA Routing Rewrite:** Mengarahkan rute SPA (`/login`, `/register`, `/dashboard`, `/camera`, `/gallery`, `/admin`) ke `/index.html`.
- **Konfigurasi Portabel & Keamanan:**
  - Frontend membaca `VITE_API_URL`, `VITE_SUPABASE_URL`, dan `VITE_SUPABASE_ANON_KEY` (public client key) dari env.
  - Karena `ANON_KEY` memang berada di browser, **RLS ketat dan penguncian privilege database (`07_security_hardening.sql`) sudah `VERIFIED` sejak FASE 02**.
  - **Penanganan `SEC-03` (`P0 — PRODUCTION READINESS BLOCKER`, Eksekusi Batch 4-03 FASE 04):** Seluruh secret sensitif lokal & produksi (`POSTGRES_PASSWORD`, `JWT_SECRET`, `ANON_KEY`, `SERVICE_ROLE_KEY`, `DASHBOARD_PASSWORD`, `N8N_WEBHOOK_SECRET`) wajib digenerate/rotasi baru dan tidak pernah menggunakan nilai default `.env.example`, disertai `CORS_ORIGINS` eksplisit.
  - Database, API sensitif, Supabase Studio, dan editor n8n tidak terbuka bebas ke internet.

## 3. Arsitektur Terpilih (Opsi A Dikunci Owner) vs Local Baseline

| Komponen | Local Baseline (Docker Compose) | Public — **Opsi A: Hybrid Managed Cloud (PILIHAN FINAL OWNER)** | Catatan Opsi B (Tidak Dipilih) |
| :--- | :--- | :--- | :--- |
| **Frontend SPA** | Vite container (`127.0.0.1:5173:5173`) | **Vercel** / **Netlify** (static `vite build`, auto-HTTPS, SPA rewrite) | Nginx/Caddy static build di VPS |
| **Backend API** | Express container (`127.0.0.1:3001:3001`) | **Render** / **Railway** (Node.js service, auto-HTTPS, `CORS_ORIGINS` eksplisit) | Express container di VPS |
| **Database & Auth** | Supabase self-hosted (5 container di `snapbox-network`) | **Supabase Cloud** (Managed PostgreSQL + GoTrue + RLS + Hook) | Supabase self-hosted di VPS |
| **Photo Storage** | Docker volume `/app/uploads` (`STORAGE_DRIVER=local` default) | **Supabase Storage** (Private Bucket — bebas *ephemeral disk* PaaS) via Dual-Mode Storage Adapter | Disk persisten VPS |
| **n8n Automation** | Container `snapbox-n8n` (`127.0.0.1:5678:5678`) | Opsional: non-blocking webhook tetap aman; n8n Cloud / Railway / VPS kecil (editor terlindungi, shared secret) atau dinonaktifkan di demo publik bila tidak diperlukan | Container n8n di VPS |
| **Domain & HTTPS** | `http://localhost:*` | Subdomain platform (`*.vercel.app`, dll.) + Auto-HTTPS | Subdomain/domain + Let's Encrypt |

## 4. Catatan Evaluasi Biaya & Hosting (Menunggu Verifikasi Live FASE 05)

- Sesuai `RULES.md`, **tidak ada asumsi atau karangan harga/kuota free tier** (`[BELUM DIVERIFIKASI LIVE]`) pada FASE 04.
- Verifikasi harga terkini dan kuota free tier aktual dari **Vercel/Netlify**, **Render/Railway**, dan **Supabase Cloud** dilakukan secara live pada **FASE 05**, dan setiap pengeluaran biaya atau provisioning layanan wajib disetujui Owner terlebih dahulu.
- Opsi **Local Tunnel (ngrok / Cloudflare Tunnel)** tidak digunakan sebagai URL publik final karena bergantung pada mesin lokal dan tidak stabil 24/7.

## 5. Backup, Recovery & Pre-Deployment Checklist (FASE 04–05)

- **Lokal:** Backup konsisten PostgreSQL (`pg_dump`), `pg_dumpall --globals-only`, `uploads_data`, dan `n8n_data` dengan controlled stop di luar Git repo (`..\SnapBox-backups\`) + verifikasi integritas (`SHA256`, `pg_restore --list`, `tar -tzf`, `PRAGMA integrity_check`) & restore test terisolasi; larangan keras `docker compose down -v`.
- **Publik:** Backup database terjadwal, kebijakan retensi/hapus foto mandiri & admin, serta ekspor workflow n8n (`n8n/workflows/*.json`).
- **Checklist Gate Publikasi:**
  - [x] Baseline local Docker 100% `VERIFIED` (termasuk loopback port binding & FASE 3.5).
  - [x] Seluruh temuan P0 lokal, P1 inti, dan Guest / Quick Booth Mode (`FR-11` Option 1) `VERIFIED`.
  - [ ] Backup konsisten + restore test lulus sebelum rotasi secret (`SB-P4-002`).
  - [ ] `SEC-03` selesai: seluruh secret sensitif dirotasi & `CORS_ORIGINS` eksplisit (`SB-P4-03`).
  - [ ] Dual-Mode Storage Adapter (`local` default vs `supabase`), SPA rewrite, & production build `VERIFIED` (`SB-P4-004`).
  - [ ] Verifikasi live kuota/harga cloud & provisioning disetujui Owner (FASE 05).
  - [ ] Uji E2E HTTPS (kamera, pixel lab, strip, Guest download, Login save gallery, Admin RBAC) berhasil di desktop & mobile jaringan eksternal (FASE 05).
