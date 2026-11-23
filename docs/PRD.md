# SnapBox — Product Requirements Document (PRD)

> **Status Dokumen:** Active (Single Source of Truth — Kebutuhan Produk)  
> **Owner:** Edward Putra Wisnu — Kelas RJ23C, Mata Kuliah Digital Image Processing (DIP), Politeknik Negeri Media Kreatif Jakarta  
> **Terakhir Diperbarui:** 2026-11-23 (FASE 01 — Final Freeze)

## 1. Tujuan Produk

Menyelesaikan dan menstabilkan aplikasi web photobooth **SnapBox** dengan dua target lingkungan yang terjaga secara terpisah:
1. **Baseline Akademik (Local Docker Deployment):** Berjalan penuh secara lokal via Docker Compose di laptop Owner (RAM 16 GB) tanpa dirusak atau diubah kebutuhannya oleh target publikasi.
2. **Publikasi Kelas (Public HTTPS URL):** Tersedia melalui URL HTTPS publik yang aman untuk dicantumkan pada spreadsheet kelas `[DIP] Link Web Photobooth RJ23C` (baris 11 — Edward Putra Wisnu / SnapBox) agar dapat dicoba langsung oleh dosen dan teman sekelas tanpa mengakses laptop Owner.

## 2. Target Pengguna & Kebijakan Akses (Keputusan Owner — Final)

1. **Pengunjung / Guest (Guest / Quick Booth Mode — Option 1, Tanpa Login):** Dapat langsung membuka photobooth, mengambil 4 foto, mengedit menggunakan 6 algoritma DIP, menyusun photo strip, melihat preview, dan mengunduh hasil PNG langsung tanpa login. *(Dijadwalkan pada FASE 03, bukan FASE 02).*
2. **Pengguna Terdaftar / Member (Login Required):** Mendapatkan seluruh fitur Guest **ditambah** kemampuan menyimpan sesi foto ke server, membuka Galeri Pribadi, mengunduh ulang, dan menghapus sesi miliknya.
3. **Administrator (Admin RBAC):** Memiliki dashboard khusus yang terlindungi autentikasi dan RBAC untuk memantau statistik sistem, mengelola peran akun, dan mengaudit sesi photobooth.

## 3. Functional Requirements (FR)

| ID | Fitur | Spesifikasi Kebutuhan | Status Audit FASE 01 |
| :--- | :--- | :--- | :--- |
| **FR-01** | Autentikasi & Profil | Register, login, logout, lihat & ubah nama profil. Role tidak dapat diubah sendiri oleh user. | `STATIC VERIFIED` |
| **FR-02** | Role-Based Access Control | Pemisahan rute & API `user` vs `admin` pada frontend, backend middleware, serta privilege & RLS database yang aman. | `STATIC VERIFIED` *(ada risiko statis P0)* |
| **FR-03** | Akses Kamera Browser | Akses webcam via `getUserMedia` (HTTPS/localhost), toggle cermin, nyala/mati kamera, pesan error jelas. | `STATIC VERIFIED` |
| **FR-04** | Pengambilan 4 Foto + Countdown | Pengambilan otomatis 4 foto berurutan dengan countdown 3 detik, flash visual, jeda pose, review & retake. | `STATIC VERIFIED` |
| **FR-05** | Image Processing (DIP) | 6 algoritma DIP piksel: Grayscale, Thresholding (slider 0–255), Brightness (-100..100), Contrast (-100..100), Histogram Equalization, Sobel Edge Detection + alat batch. | `STATIC VERIFIED` |
| **FR-06** | Photo Strip Composer | 3 template (`classic_vertical`, `modern_grid`, `vintage_film`), 6 warna latar, caption, tanggal, dekorasi, live preview Canvas. | `STATIC VERIFIED` |
| **FR-07** | Final Preview, Download & Save | Pratinjau strip final, unduh PNG langsung, dan simpan sesi ke backend (khusus pengguna login). | `STATIC VERIFIED` |
| **FR-08** | Galeri Pribadi | Hanya menampilkan sesi milik user login, preview terautentikasi (Bearer header), filter asli/edit, unduh, dan hapus sesi (DB + disk). | `STATIC VERIFIED` |
| **FR-09** | Dashboard Admin | Statistik akurat, pencarian & ubah role akun, daftar & inspeksi sesi tanpa token di URL. | `STATIC VERIFIED` *(ada bug UI & keamanan)* |
| **FR-10** | Integrasi n8n | Trigger webhook `photo_saved` non-blocking dengan metadata aman; workflow aktual diverifikasi dan diekspor ke repo. | `UNVERIFIED` *(sender `STATIC VERIFIED`, workflow `UNVERIFIED`)* |
| **FR-11** | Guest / Quick Booth Mode (Option 1) | Pengunjung tanpa login dapat membuka photobooth langsung, mengambil 4 foto, edit DIP, susun strip, preview, dan unduh PNG; penyimpanan ke galeri pribadi tetap mewajibkan login. | `NOT IMPLEMENTED` *(target FASE 03)* |
| **FR-12** | Local Baseline & Public Deployment | Local Docker Compose tetap menjadi baseline penuh; Public HTTPS URL aktif sebagai target terpisah untuk spreadsheet RJ23C. | Lokal: `STATIC VERIFIED` / Publik: `NOT IMPLEMENTED` |

## 4. Non-Functional Requirements (NFR)

- **Keamanan & Privasi (NFR-01):** Secret sensitif (`POSTGRES_PASSWORD`, `JWT_SECRET`, `SERVICE_ROLE_KEY`, `DASHBOARD_PASSWORD`, webhook secret, user JWT) tidak pernah terekspos dan seluruh secret produksi dirotasi pada FASE 04 (`SEC-03`); karena `ANON_KEY` adalah public client key untuk frontend, keamanan database ditegakkan penuh oleh RLS ketat dan privilege database berbasis audit aktual; foto pengguna privat by default; database, Supabase Studio, dan editor n8n tidak terbuka bebas ke internet (serta port host lokal dibatasi ke loopback pada FASE 02).
- **Baseline Lokal vs Portabilitas Publik (NFR-02):** Seluruh konfigurasi berbasis environment variables sehingga local Docker tetap utuh dan public deployment dapat berjalan terpisah.
- **Keselamatan Data, Backup & Migrasi (NFR-03):** Backup konsisten DB & volume Docker wajib dilakukan di luar Git repo sebelum migrasi (controlled stop, tanpa live raw archiving saat aktif menulis, dengan verifikasi integritas & restore test); migrasi bersifat idempotent, diterapkan eksplisit pada DB existing, punya rollback, dan diuji lokal terlebih dahulu; `docker compose down -v` dilarang keras.
- **Stabilitas, Integritas & Efisiensi Resource (NFR-04):** Gagal simpan sesi melakukan rollback penuh (file + DB); gagal webhook n8n tidak boleh menggagalkan simpan sesi; stack lokal tetap proporsional untuk perangkat RAM 16 GB.
- **Verifikasi Berbasis Bukti (NFR-05):** Seluruh kriteria wajib lulus pengujian runtime sebelum dinyatakan `VERIFIED`.

## 5. Acceptance Criteria Global (Definition of Done Project)

1. Seluruh 12 FR berstatus `VERIFIED` berdasarkan bukti pengujian runtime aktual.
2. Nol temuan keamanan kritis (`P0`) dan bug inti (`P1`) yang terbuka, termasuk penanganan `SEC-03` (rotasi penuh secret produksi) sebelum publikasi.
3. Baseline local Docker Compose berjalan sehat dengan port binding aman dan seluruh automated test suite lulus 100%.
4. Guest / Quick Booth Mode (Option 1) berfungsi penuh tanpa login, sementara simpan galeri & panel admin tetap terlindungi autentikasi + RBAC.
5. URL publik HTTPS aktif, kamera berfungsi melalui HTTPS dari jaringan eksternal, dan link siap dimasukkan ke spreadsheet kelas RJ23C.
