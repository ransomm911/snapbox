# SnapBox — Local & Public Deployment Plan

> **Status Dokumen:** Active Draft (Finalisasi & verifikasi harga live dilakukan pada FASE 04; FASE 02 berfokus 100% lokal dan tidak menyentuh public deployment maupun layanan berbayar)  
> **Terakhir Diperbarui:** 2026-11-23 (FASE 01 — Final Freeze)

## 1. Pemisahan Tegas Dua Target Lingkungan

SnapBox dikelola dengan **dua target lingkungan terpisah** yang tidak boleh saling merusak:
1. **Baseline Akademik — Local Deployment (Docker Compose di Laptop Owner, RAM 16 GB):**
   - Wajib tetap 100% utuh dan berjalan penuh di mesin lokal (`frontend`, `backend`, `db`, `auth`, `rest`, `meta`, `kong`, `studio`, `n8n`, `uploads_data`, `postgres_data`, `n8n_data`).
   - Pada FASE 02 (`SB-P2-010`), published port host yang memang dibutuhkan dibatasi ke loopback `127.0.0.1` dan port tidak perlu dihilangkan agar tidak memaparkan layanan dev ke jaringan lokal (LAN/Wi-Fi), sementara komunikasi antarkontainer tetap memakai `snapbox-network` dan Docker DNS.
   - Seluruh perubahan untuk public deployment di FASE 04–05 tidak boleh merusak atau mengubah kebutuhan baseline lokal ini.
2. **Target Publikasi Terpisah — Public Deployment (HTTPS URL Demo Kelas):**
   - Menghasilkan URL publik HTTPS stabil untuk spreadsheet kelas `[DIP] Link Web Photobooth RJ23C` (baris 11 — Edward Putra Wisnu / SnapBox) yang dapat diakses dosen dan teman sekelas tanpa mengakses laptop Owner.
   - Mendukung **Guest / Quick Booth Mode (Option 1)** (buka langsung, ambil 4 foto, edit DIP, susun strip, preview, unduh PNG tanpa login) sambil tetap mewajibkan login untuk simpan galeri pribadi dan RBAC untuk Admin Dashboard.

## 2. Persyaratan Teknis & Keamanan Public Deployment

- **HTTPS Wajib:** Diperlukan browser agar `navigator.mediaDevices.getUserMedia` dapat mengakses kamera pada domain non-localhost.
- **End-to-End Fungsional:** Tidak hanya frontend statis; login/register, simpan galeri, unduh privat, dan admin dashboard wajib tersambung ke backend & database publik yang benar.
- **SPA Routing Rewrite:** Mengarahkan rute SPA (`/login`, `/register`, `/dashboard`, `/camera`, `/gallery`, `/admin`) ke `/index.html`.
- **Konfigurasi Portabel & Keamanan:**
  - Frontend membaca `VITE_API_URL`, `VITE_SUPABASE_URL`, dan `VITE_SUPABASE_ANON_KEY` (public client key) dari env.
  - Karena `ANON_KEY` memang berada di browser, **RLS ketat dan penguncian privilege database (hasil audit katalog & pemanggil aktual pada FASE 02) wajib 100% terverifikasi sebelum publikasi**.
  - **Penanganan `SEC-03` (`P0 — PRODUCTION READINESS BLOCKER`, Target FASE 04):** Seluruh secret sensitif produksi (`POSTGRES_PASSWORD`, `JWT_SECRET`, `SERVICE_ROLE_KEY`, `DASHBOARD_PASSWORD`, webhook secret) wajib digenerate/rotasi baru pada FASE 04 dan tidak pernah menggunakan nilai default `.env.example`.
  - Database, API sensitif, Supabase Studio, dan editor n8n tidak terbuka bebas ke internet.

## 3. Evaluasi Awal Arsitektur Per Komponen (Local vs Public)

| Komponen | Local Baseline (Docker Compose) | Public — Opsi A: Hybrid Managed (Kandidat Utama) | Public — Opsi B: Single VPS Docker |
| :--- | :--- | :--- | :--- |
| **Frontend SPA** | Vite container (`127.0.0.1:5173:5173` pasca FASE 02) | **Vercel** / **Netlify** (static `vite build`, auto-HTTPS, pola dominan RJ23C) | Nginx/Caddy static build di VPS + Let's Encrypt HTTPS |
| **Backend API** | Express container (`127.0.0.1:3001:3001` pasca FASE 02) | **Render** / **Railway** (Node.js service, auto-HTTPS) | Express production container di balik Caddy/Nginx |
| **Database & Auth** | Supabase self-hosted (5 container di `snapbox-network`) | **Supabase Cloud** (Managed PostgreSQL + GoTrue + RLS + Hook) | Supabase self-hosted di VPS (RAM min. 4 GB) |
| **Photo Storage** | Docker volume `/app/uploads` | **Supabase Storage** (Private Bucket — bebas *ephemeral disk* PaaS) via Storage Adapter agar mode lokal tetap `/app/uploads` | Disk persisten VPS (`/app/uploads`) + backup rutin |
| **n8n Automation** | Container `snapbox-n8n` (`127.0.0.1:5678:5678` pasca FASE 02) | Opsional: Railway / VPS kecil / n8n Cloud (editor terlindungi, webhook pakai shared secret), atau dinonaktifkan khusus demo publik bila tidak diwajibkan dosen | Container n8n di VPS (editor terproteksi, webhook internal) |
| **Domain & HTTPS** | `http://localhost:*` | Subdomain gratis platform (`*.vercel.app`, dll.) + Auto-HTTPS | Subdomain/domain + Auto-HTTPS Caddy |

## 4. Catatan Evaluasi Biaya & Hosting (Untuk FASE 04)

- Sesuai `RULES.md`, **tidak ada asumsi atau karangan harga/kuota free tier** pada FASE 01.
- Verifikasi harga terkini, kuota free tier, dan ketentuan tugas kuliah dilakukan secara live pada **FASE 04**, dan setiap pengeluaran biaya atau provisioning layanan wajib disetujui Owner terlebih dahulu.
- Opsi **Local Tunnel (ngrok / Cloudflare Tunnel dari laptop)** tidak direkomendasikan sebagai link final karena bergantung pada laptop Owner dan tidak stabil 24/7.

## 5. Backup, Recovery & Pre-Deployment Checklist (FASE 04–05)

- **Lokal:** Backup konsisten PostgreSQL (`pg_dump`), `uploads_data`, dan `n8n_data` dengan controlled stop di luar Git repo + verifikasi integritas & restore test; larangan keras `docker compose down -v`.
- **Publik:** Backup database terjadwal, kebijakan retensi/hapus foto mandiri & admin, serta ekspor workflow n8n (`n8n/workflows/*.json`).
- **Checklist Gate Publikasi:**
  - [ ] Baseline local Docker tetap 100% `VERIFIED` (termasuk loopback port binding).
  - [ ] Seluruh temuan P0 lokal, P1 inti, dan Guest / Quick Booth Mode (Option 1) `VERIFIED`.
  - [ ] `SEC-03` selesai: seluruh secret sensitif produksi telah dirotasi.
  - [ ] Verifikasi biaya & ketentuan tugas kuliah disetujui Owner.
  - [ ] Uji E2E HTTPS (kamera, DIP, strip, Guest download, Login save gallery, Admin RBAC) berhasil di desktop & mobile jaringan eksternal.
