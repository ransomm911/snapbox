# SnapBox — System Architecture & Technical Blueprint

> **Status Dokumen:** Active (Single Source of Truth — Arsitektur)  
> **Pemilik Proyek:** Edward Putra Wisnu — Kelas RJ23C, Mata Kuliah Digital Image Processing (DIP), Politeknik Negeri Media Kreatif Jakarta  
> **Terakhir Diperbarui:** 2026-11-23 (FASE 01 — Final Freeze)

## 1. Visi, Tujuan & Batasan Perangkat

SnapBox adalah aplikasi web photobooth tugas kuliah mata kuliah Digital Image Processing (DIP) dengan dua target lingkungan yang dipertahankan secara terpisah:
1. **Baseline Akademik (Local Docker Deployment):** Seluruh ekosistem wajib tetap dapat dijalankan secara penuh dan reproduksibel di laptop Owner via Docker Compose. Baseline lokal tidak boleh dirusak atau dikorbankan demi mempermudah deployment publik.
2. **Target Publikasi Terpisah (Public HTTPS URL):** Menyediakan URL publik HTTPS stabil untuk dicantumkan pada spreadsheet kelas `[DIP] Link Web Photobooth RJ23C` agar dosen dan teman sekelas dapat membuka photobooth dari browser masing-masing tanpa mengakses laptop Owner.
3. **Batasan Resource Pengembangan:** Laptop Owner menggunakan **RAM 16 GB**. Seluruh desain arsitektur lokal, pengujian, dan rencana deployment wajib menggunakan resource secara wajar dan tidak menambahkan komponen atau layanan berat yang tidak diperlukan.

## 2. Gambaran Besar Arsitektur (As-Is — Hasil Audit FASE 01)

```text
+-------------------------------------------------------------------+
|                         BROWSER PENGGUNA                          |
|  React 18 + Vite 5 + Custom CSS (frontend/src)                    |
|  - CameraPreview (getUserMedia + Canvas capture)                  |
|  - PhotoEditor (dipAlgorithms.js — client-side ImageData DIP)     |
|  - PhotoStripComposer (HTML5 Canvas 2D compositor)                |
|  - GalleryPage (AuthenticatedImage via Bearer token -> Blob URL)  |
|  - AdminDashboard (Users, Roles, Sessions, Stats)                 |
+----------------------+--------------------------+-----------------+
                       |                          |
         Auth HTTP     |                          | REST API HTTP
   (GoTrue /auth/v1)   |                          | (Bearer JWT)
                       v                          v
          +------------------------+   +-----------------------------+
          |  Kong API Gateway 2.8  |   |  Express 4 Backend API      |
          |  (:8000)               |<--|  (Node.js 20, :3001)        |
          |  - /auth/v1 -> GoTrue  |   |  - JWT HMAC-SHA256 verify   |
          |  - /rest/v1 -> PostgREST   |  - RBAC (requireAdmin)      |
          +------------+-----------+   |  - /api/auth, /admin, /photos
                       |               +------+---------------+------+
                       v                      |               |
          +------------------------+          |               | Async Webhook
          |  PostgreSQL 15         |          v               | (fire-and-forget)
          |  (Supabase Self-Hosted)|   +-------------+        v
          |  - auth.users          |   | Docker Vol  |  +------------+
          |  - public.profiles     |   | uploads_data|  | n8n 1.60.0 |
          |  - public.user_roles   |   | /app/uploads|  | (:5678)    |
          |  - public.sessions     |   +-------------+  | n8n_data   |
          |  - public.photos       |                    +------------+
          |  - public.strips       |
          |  - public.filters      |
          +------------------------+
```

## 3. Komponen Utama & Stack Aktual

| Komponen | Lokasi | Stack Aktual Terinspeksi | Tanggung Jawab |
| :--- | :--- | :--- | :--- |
| **Frontend SPA** | `frontend/` | React 18.3, Vite 5.4, Custom CSS (`theme.css`), SVG `Icon.jsx` *(tanpa Tailwind)* | Routing client-side (`pushState`), UI kamera, DIP client-side, komposisi strip, galeri terautentikasi, panel admin. |
| **Backend API** | `backend/` | Node.js 20, Express 4.19, `cors`, `dotenv` *(tanpa Sharp)* | Validasi JWT, otorisasi RBAC & kepemilikan, persistensi file & metadata foto, agregasi statistik admin, trigger webhook n8n. |
| **Authentication** | `docker-compose.yml` (`auth`) | Supabase GoTrue `v2.158.1` | Registrasi, login password grant, penerbitan JWT HS256 dengan `custom_access_token_hook` untuk claim `user_role`. |
| **Database & REST** | `supabase/volumes/db/` | PostgreSQL 15 (`supabase/postgres`) + PostgREST `v12.2.3` | Penyimpanan relasional, RLS, privilege kontrol, trigger auto-profile (`handle_new_user`) & sinkronisasi role (`sync_profile_role`). |
| **API Gateway** | `supabase/volumes/api/kong.yml` | Kong `2.8.1` (declarative) | Routing `/auth/v1`, `/rest/v1`, `/pg` dan validasi consumer `anon`/`service_role`. |
| **Storage (Lokal)** | `backend/src/services/storage.js` | Local filesystem pada Docker named volume `uploads_data` | Menyimpan/membaca/menghapus gambar di `/app/uploads/photos/` & `/app/uploads/strips/`. |
| **Automation** | `backend/src/services/n8nService.js` | n8n `1.60.0` (volume `n8n_data`) | Menerima event `photo_saved` (metadata non-sensitif) pasca simpan sesi tanpa memblokir response HTTP. |

## 4. Hubungan Data (Entity Relationship Ringkas)

- `auth.users (1)` — `(1) public.profiles` (otomatis dibuat oleh trigger `on_auth_user_created`)
- `auth.users (1)` — `(N) public.user_roles` (disinkronkan dari `profiles.role` oleh trigger `on_profile_role_updated`)
- `auth.users (1)` — `(N) public.sessions` (`created_by` / `user_id`)
- `public.sessions (1)` — `(N) public.photos` (`photo_type`: `original`, `edited`, `strip`; `ON DELETE CASCADE`)
- `public.sessions (1)` — `(0..1) public.strips` (`ON DELETE CASCADE`)
- `public.filters` — Tabel master 12 filter (7 `style`, 5 `dip`) — *catatan audit: belum dikonsumsi oleh frontend*.

## 5. Alur Pengguna (Keputusan Produk Owner — Final)

### A. Guest / Quick Booth Mode — Option 1 (Tanpa Login — Dijadwalkan FASE 03)
1. Pengunjung membuka photobooth langsung tanpa membuat akun.
2. Mengambil 4 foto dengan countdown 3 detik.
3. Mengedit menggunakan 6 algoritma DIP berbasis piksel.
4. Menyusun photo strip dengan 3 template & kustomisasi.
5. Melihat pratinjau akhir.
6. Mengunduh hasil PNG langsung ke perangkat.
7. Login/registrasi hanya diminta apabila pengunjung ingin **menyimpan sesi ke Galeri Pribadi**.

### B. Authenticated Member Flow (Wajib Akun — Kode Saat Ini `STATIC VERIFIED`)
1. Login/Register → GoTrue menerbitkan JWT (`user_role`) → sesi disimpan & profil diverifikasi via `GET /api/auth/me`.
2. Mendapatkan seluruh fitur Guest **ditambah** Dashboard (`/dashboard`), edit profil (`ProfileMenu`), **Simpan Sesi** (`POST /api/photos/sessions` + trigger webhook n8n `photo_saved`), dan **Galeri Pribadi** (`/gallery` via header `Authorization: Bearer`, filter asli/edit, unduh, hapus sesi permanen DB + disk).

## 6. Alur Administrasi (Admin Flow)

1. Admin login → diarahkan ke `/admin` (`ProtectedRoute requiredRole="admin"` + backend `requireAdmin`).
2. Melihat statistik agregat sistem (`GET /api/admin/stats`), mengelola peran pengguna (`PATCH /api/admin/users/:id/role`), dan mengaudit sesi (`GET /api/admin/sessions`, `GET /api/admin/sessions/:id`).

## 7. Target Arsitektur Evolusi (FASE 02–05)

- **Portabilitas Konfigurasi & Isolasi Jaringan Lokal (FASE 02):** Memindahkan URL API, URL Auth, public `ANON_KEY`, dan `CORS_ORIGINS` ke environment variables, serta membatasi published port Docker lokal ke loopback `127.0.0.1` sambil mempertahankan komunikasi antarkontainer via `snapbox-network` dan Docker DNS.
- **Database Privilege & RLS Hardening (FASE 02):** Audit katalog privilege dan pemanggil aktual secara bersyarat untuk fungsi `SECURITY DEFINER` (`set_user_role()`, `get_user_role()`, `custom_access_token_hook()`, `handle_new_user()`, `sync_profile_role()`) serta pembatasan RLS `public.strips` tanpa merusak jalur sah dari backend, GoTrue, trigger, dan RLS.
- **Guest / Quick Booth Separation (FASE 03):** Pemisahan tegas antara fitur booth client-side (guest-friendly) dan penyimpanan galeri pribadi (wajib akun).
- **Dual-Target Deployment (FASE 04–05):** Mempertahankan Local Docker Compose sebagai baseline akademik sambil menyiapkan jalur public deployment HTTPS terpisah beserta rotasi seluruh secret produksi (`SEC-03`).
