# PHASE 03.5 — UI/UX Polish & Mobile Fix

> **STATUS FASE:** `IN PROGRESS` — **Dibuka pada branch `phase-3.5/ui-ux-polish` dari baseline `master` @ `1d80577` (baseline `16/17 VERIFIED`, `1/17 NOT IMPLEMENTED`; hasil audit visual 11/11 layar `UI-AUDIT-01` PASS DENGAN CATATAN)**  
> **BATASAN RUANG LINGKUP MUTLAK:** 100% fokus pada **polesan UI/UX & responsivitas mobile (`390px`) di `frontend/src/theme.css` dan komponen React eksisting (TANPA Tailwind, TANPA dependency baru)**. **DILARANG menyentuh `backend/`, `docker-compose.yml`, `kong.yml`, `.env`, `n8n/`, skema SQL DB, logika DIP, `SEC-03`, maupun Public HTTPS Deployment.**

## 1. Nama Fase
`PHASE 03.5 — UI/UX Polish & Mobile Fix`

## 2. Tujuan
Memoles kualitas visual, hierarki halaman, dan kenyamanan tampilan mobile (`390px`) berbasis hasil audit visual 11/11 layar (`UI-AUDIT-01`) tanpa mengubah backend, DB, logika DIP, maupun keamanan FASE 02–03:
1. **First-Impression & Dashboard Polish** (`LoginPage.jsx`, `RegisterPage.jsx`, `UserDashboard.jsx`): Mengganti strip dekoratif abu-abu kosong ala wireframe menjadi visual photo strip estetik yang hidup (pure CSS/SVG ringan, dua strip miring bergaya Classic & Vintage Film dengan variasi tone filter dan tagline singkat), serta mengubah `UserDashboard` menjadi layout 2 kolom proporsional dengan 1 tombol CTA utama photobooth (menghapus duplikasi tombol "Buka photobooth" vs "Mulai sesi foto").
2. **Studio Header, Stepper & Mobile Fix** (`Navbar.jsx`, `PhotoboothPage.jsx`, `theme.css`): Menghapus duplikasi badge "Mode Tamu" atas-bawah (cukup 1 chip anti-wrap di `Navbar`), mengubah indikator "Langkah X dari 4" menjadi visual stepper progress 4 tahap (`1 Kamera` - `2 Edit` - `3 Strip` - `4 Unduh`, kompak di mobile `390px` tanpa teks patah 2 baris), dan merapikan tombol kontrol kamera mobile menjadi CTA "Mulai sesi foto" full-width di atas + 2 tombol sekunder (Cermin & Matikan kamera) sejajar 2 kolom di bawahnya.
3. **Studio Controls & Gallery Card Polish** (`PhotoEditor.jsx`, `PhotoStripComposer.jsx`, `GalleryPage.jsx`, `theme.css`): Menjadikan 6 preset filter `PhotoEditor` simetris (grid 3 kolom x 2 baris di desktop, 2x3 di mobile), menjadikan 3 opsi Hiasan strip di `PhotoStripComposer` sejajar 1 baris 3 kolom, serta menambah kontras latar preview & bayangan halus cetakan strip pada kartu `GalleryPage` agar strip putih tidak menyatu dengan latar.
4. **Admin Dashboard Polish** (`AdminDashboard.jsx`, `theme.css`): Meratakan 6 metrik KPI menjadi grid 6 kolom proporsional (responsif 2–3 kolom di layar sempit), memberi aksen warna pembeda pada badge peran Admin vs User, dan menambahkan pagination client-side (10–15 baris per halaman) pada tabel daftar akun agar tidak memanjang ekstrem.

## 3. Kondisi Awal
- Baseline `master` @ `1d80577` (hasil penutupan FASE 03): **`16/17 VERIFIED`**, **`0/17 STATIC VERIFIED`**, **`0/17 UNVERIFIED`**, **`1/17 NOT IMPLEMENTED`** (Public Deployment HTTPS & `SEC-03` tetap ditunda ke FASE 04–05), `0/17 FAILED`, `0/17 BLOCKED`.
- Audit visual 11/11 layar (`UI-AUDIT-01`) dinyatakan **PASS DENGAN CATATAN** dengan temuan utama pada wireframe strip dekoratif kosong di halaman auth, duplikasi CTA di `UserDashboard`, duplikasi badge "Mode Tamu" atas-bawah, teks stepper yang patah 2 baris dan kontrol kamera mobile di `390px`, grid filter/hiasan yang belum simetris, kontras kartu galeri putih di atas latar terang, serta tabel akun `AdminDashboard` yang memanjang tanpa pagination.
- Baseline data & penyimpanan lokal: `filters=12`, `photos=177`, `profiles=52`, `sessions=21`, `strips=21`, `user_roles=52`, `/app/uploads=177` file.

## 4. Target Akhir
- Keempat area polesan UI/UX & Mobile Fix (`SB-P35-002`) terimplementasi bersih menggunakan Custom CSS (`frontend/src/theme.css`) dan komponen React eksisting tanpa Tailwind atau dependency baru.
- `vite build` sukses (`exit 0`), automated UI QA Desktop & Mobile (`390x844`) lulus dengan `consoleErrors=0`, `pageExceptions=0`, `scrollWidth <= clientWidth`, `0` duplikasi badge Mode Tamu, grid filter/hiasan/KPI simetris, dan pagination Admin bekerja.
- Tersedia 11 screenshot After di `..\SnapBox-ui-audit-after\` untuk perbandingan Before vs After Owner.
- Regresi penuh (`tests/e2e_phase2.mjs` + suite FASE 03) lulus 100% tanpa perubahan pada backend, DB, infra, maupun baseline data lokal.

## 5. Task Breakdown

| Task ID | Deskripsi Pekerjaan | Prioritas | Status | Dependency |
| :--- | :--- | :---: | :---: | :--- |
| `SB-P35-001` | **Batch 3.5-01 (`f14a8c2`) — Branch Kickoff, `PHASE_03_5.md` & Raw UI Evidence Pull:** Buat branch `phase-3.5/ui-ux-polish` dari `master` @ `1d80577`, susun `docs/phases/PHASE_03_5.md`, perbarui handoff docs, commit lokal docs-only, dan tarik bukti mentah read-only file frontend/CSS target. | `P0` | `VERIFIED` | Penutupan FASE 03 (`1d80577`) & `UI-AUDIT-01` |
| `SB-P35-002` | **Batch 3.5-02 (`47e3cf3`) — Eksekusi Polesan UI/UX + Mobile Fix & Screenshot After:** Implementasi 4 area polesan UI/UX (`DecorPhotoStrip`, `LoginPage`, `RegisterPage`, `UserDashboard`, `Navbar`, `PhotoboothPage`, `PhotoEditor`, `PhotoStripComposer`, `GalleryPage`, `AdminDashboard`, `Icon`, `theme.css`), jalankan `vite build`, Automated UI QA Desktop+Mobile (`390x844`), dan capture 11 screenshot After ke `..\SnapBox-ui-audit-after\`. | `P0` | `VERIFIED` | `SB-P35-001` |
| `SB-P35-003A` | **Batch 3.5-03A (`95461c6`) — Visual System Analog Film Lab & Guest-First Landing Showcase:** Terapkan Visual System "Analog Film Lab & Editorial Studio" (`#F4F0E8` / `#141312` / `#E04826`, darkroom `#141311`, Instrument Serif Italic + JetBrains Mono) pada `frontend/index.html`, `frontend/src/theme.css`, dan `DecorPhotoStrip.jsx`, bangun `LandingShowcasePage.jsx` pada route `/` untuk tamu, perbarui brand link guest di `Navbar.jsx`, serta verifikasi `vite build` + Automated UI QA Desktop & Mobile (`390x844`). | `P0` | `VERIFIED` | `SB-P35-002` |
| `SB-P35-003B` | **Batch 3.5-03B (`4d8e9d2`) — 2-Column Live Contact Sheet Camera & Pre-Pull `dipAlgorithms.js`:** Rombak tata letak kamera menjadi 2-Column Live Contact Sheet (`PhotoboothPage.jsx`, `CameraPreview.jsx`, `theme.css`) dengan Analog Viewfinder HUD + 4 slot horizontal mini mobile `390px`, verifikasi `vite build` + Automated 4-Pose UI QA Desktop & Mobile (`390x844`), dan tarik bukti read-only `dipAlgorithms.js` / Editor / Composer untuk persiapan Batch 3.5-04A. | `P0` | `VERIFIED` | `SB-P35-003A` |
| `SB-P35-004A` | **Batch 3.5-04A (`2f53661`) — DIP Pixel Lab (12 Pure-Pixel DIP Effects, Live Photo Thumbnails & Hold-to-Compare):** Tambah 6 algoritma piksel DIP murni (`Sepia Film`, `Duotone`, `Halftone`, `Pixelate`, `Ink Sketch`, `Film Grain`) di `dipAlgorithms.js`, rombak `PhotoEditor.jsx` + `theme.css` menjadi DIP Pixel Lab dengan grid 12 Live Photo Thumbnails ter-cache (`<= 144px`), tombol interaktif Hold-to-Compare (`Tahan untuk lihat asli` + badge `ASLI · ORIGINAL`), serta verifikasi `vite build` + Automated DIP Lab QA Desktop/Mobile (`390x844`) & ekspor full-res `1280x720` (`BUG-10`). | `P0` | `VERIFIED` | `SB-P35-003B` |
| `SB-P35-004B` | **Batch 3.5-04B — 9 Frame Artistik Kurasi & Final Reveal 2 Kolom:** Buat `stripTemplates.js` berisi 9 frame artistik kurasi (custom Canvas clip shapes oval/arch/polaroid/zine/player/CRT + pemetaan aman `backendTemplate`), upgrade `PhotoStripComposer.jsx` dengan filter kategori & mini-preview SVG, rombak `FinalStripPreview.jsx` menjadi 2 kolom Exhibition Reveal, serta verifikasi `vite build`, Automated 9-Frame QA Desktop/Mobile (`390x844`), dan Save-Session API round-trip + cleanup. | `P0` | `COMPLETED` | `SB-P35-004A` |
| `SB-P35-005` | **Batch 3.5-05 — Capture Screenshot After v2, Penyesuaian Minor, Regresi Penuh, Closure Docs & Phase Gate Merge:** Ambil 11+ screenshot After v2 di luar repo untuk review Owner, terapkan penyesuaian minor opsional, jalankan regresi penuh `tests/e2e_phase2.mjs` + FASE 03, mutakhirkan dokumen penutupan fase, dan lakukan merge lokal (`--no-ff`) ke `master` setelah disetujui Owner. | `P0` | `PENDING` | `SB-P35-004B` |

*Status task valid:* `PENDING` | `IN PROGRESS` | `BLOCKED` | `FAILED` | `COMPLETED` | `VERIFIED`  
*Prioritas valid:* `P0` (Critical) | `P1` (Penting) | `P2` (Penyempurnaan) | `P3` (Opsional)

## 6. Prioritas Pekerjaan
- **P0 (Critical):** `SB-P35-001`, `SB-P35-002`, `SB-P35-003A`, `SB-P35-003B`, `SB-P35-004A`, `SB-P35-004B`, `SB-P35-005`.
- **Di Luar Ruang Lingkup FASE 3.5 (OUT — Eksplisit):**
  - `0` perubahan pada `backend/`, `docker-compose.yml`, `supabase/volumes/api/kong.yml`, `.env`, `n8n/`, dan skema SQL database.
  - `0` regresi pada 6 algoritma wajib DIP lama, perilaku ekspor full-res `BUG-10` (`1280x720`), serta aturan autentikasi/keamanan FASE 02–03 (ekspansi 6 efek piksel baru di `dipAlgorithms.js` pada Batch 3.5-04A bersifat 100% backward-compatible).
  - `0` penambahan library CSS/UI eksternal (tanpa Tailwind, tanpa npm package baru).
  - `SEC-03` (rotasi secret produksi) & Public HTTPS Deployment → **Tetap ditunda ke FASE 04**.

## 7. Instruksi Teknis untuk Antigravity
1. **Peta Batch Kerja:**
   - **Batch 3.5-01 (`f14a8c2`):** Kickoff branch `phase-3.5/ui-ux-polish`, penyusunan `PHASE_03_5.md`, pembaruan handoff docs, dan penarikan bukti mentah read-only file frontend/CSS target.
   - **Batch 3.5-02 (`47e3cf3`):** Eksekusi 4 area polesan UI/UX + Mobile Fix (`theme.css` + komponen React eksisting), `vite build`, Automated UI QA Desktop + Mobile (`390x844`), serta pengambilan 11 screenshot After ke `..\SnapBox-ui-audit-after\`.
   - **Batch 3.5-03A (`95461c6`):** Visual System "Analog Film Lab & Editorial Studio" (`frontend/index.html`, `theme.css`, `DecorPhotoStrip.jsx`) + Guest-First Studio Showcase (`LandingShowcasePage.jsx`, `App.jsx`, `Navbar.jsx`) + `vite build` & Automated UI QA Desktop + Mobile (`390x844`).
   - **Batch 3.5-03B (`4d8e9d2`):** 2-Column Live Contact Sheet Camera (`PhotoboothPage.jsx`, `CameraPreview.jsx`, `theme.css`) + Automated 4-Pose UI QA Desktop/Mobile + pre-pull `dipAlgorithms.js` / Editor / Composer.
   - **Batch 3.5-04A (`2f53661`):** DIP Pixel Lab (`dipAlgorithms.js`, `PhotoEditor.jsx`, `theme.css`) — 12 efek piksel DIP murni (`6 Dasar DIP + 6 Kreatif DIP`), 12 Live Photo Thumbnails ter-cache (`<= 144px`), dan tombol Hold-to-Compare (`Tahan untuk lihat asli` + badge `ASLI · ORIGINAL`).
   - **Batch 3.5-04B:** Rombak Strip Composer & Final Reveal (`stripTemplates.js`, `PhotoStripComposer.jsx`, `FinalStripPreview.jsx`, `PhotoboothPage.jsx`, `theme.css`) — 9 Frame Artistik Kurasi + Final Reveal 2 Kolom.
   - **Batch 3.5-05:** Capture 11+ screenshot After v2 untuk review Owner, penyesuaian minor opsional, regresi penuh `tests/e2e_phase2.mjs` + FASE 03, pembaruan closure docs, dan Phase Gate merge lokal (`--no-ff`, tanpa `git push`) ke `master`.
2. **Standar Implementasi UI/CSS:**
   - Gunakan token desain di `frontend/src/theme.css` dan ikon dari `frontend/src/components/Icon.jsx`.
   - Pastikan seluruh layout mobile diuji pada viewport `390x844` tanpa horizontal overflow (`scrollWidth <= clientWidth`).
3. **Keselamatan Data & Git:**
   - DILARANG menjalankan `docker compose down -v`, menyentuh persistent volumes (`postgres_data`, `uploads_data`, `n8n_data`), atau melakukan `git push`.

## 8. File atau Komponen Terdampak
- **Dokumentasi:** `docs/phases/PHASE_03_5.md` (baru), `docs/handoff/CURRENT_TASK.md`, `docs/handoff/LAST_REPORT.md` (serta `PROJECT_STATE.md`, `ROADMAP.md`, `CHANGELOG.md` pada penutupan fase).
- **Frontend & CSS (Batch 3.5-02 s.d. 3.5-04B):** `frontend/index.html`, `frontend/src/App.jsx`, `frontend/src/theme.css`, `frontend/src/utils/dipAlgorithms.js`, `frontend/src/utils/stripTemplates.js` (baru), `frontend/src/pages/LandingShowcasePage.jsx` (baru), `frontend/src/components/DecorPhotoStrip.jsx`, `frontend/src/components/Icon.jsx`, `frontend/src/components/Navbar.jsx`, `frontend/src/pages/LoginPage.jsx`, `frontend/src/pages/RegisterPage.jsx`, `frontend/src/pages/UserDashboard.jsx`, `frontend/src/pages/PhotoboothPage.jsx`, `frontend/src/components/camera/CameraPreview.jsx`, `frontend/src/components/editor/PhotoEditor.jsx`, `frontend/src/components/strip/PhotoStripComposer.jsx`, `frontend/src/components/strip/FinalStripPreview.jsx`, `frontend/src/pages/GalleryPage.jsx`, `frontend/src/pages/AdminDashboard.jsx`.
- **Artefak Uji Visual (di luar repo):** `..\SnapBox-ui-audit-after\` (11 screenshot After).

## 9. Dependency
- FASE 03 berstatus `CLOSED` dan telah di-merge lokal ke `master` @ `1d80577`.
- Laporan audit visual `UI-AUDIT-01` (11/11 layar) telah selesai dan menjadi acuan target polesan.
- Layanan Docker lokal SnapBox tersedia saat menjalankan verifikasi runtime, build, dan regresi E2E.

## 10. Acceptance Criteria
- [x] `vite build` di `frontend/` selesai dengan exit code `0` tanpa warning/error fatal.
- [x] Automated UI QA Desktop & Mobile (`390x844`) lulus dengan `consoleErrors=0` dan `pageExceptions=0`.
- [x] Viewport mobile `390x844` bebas horizontal overflow (`scrollWidth <= clientWidth`) pada seluruh halaman target.
- [x] `0` duplikasi badge "Mode Tamu" di `Navbar` / `PhotoboothPage` dan `0` duplikasi CTA photobooth di `UserDashboard`.
- [x] Visual stepper 4 tahap (`1 Kamera` - `2 Edit` - `3 Strip` - `4 Unduh`) dan kontrol kamera mobile tampil rapi tanpa teks patah 2 baris.
- [x] Grid 6 preset filter `PhotoEditor` simetris (`3x2` desktop, `2x3` mobile), 3 opsi Hiasan strip `PhotoStripComposer` sejajar 1 baris 3 kolom, dan kartu `GalleryPage` memiliki kontras preview + bayangan halus cetakan strip.
- [x] `AdminDashboard` menampilkan 6 metrik KPI dalam grid proporsional, badge peran Admin vs User dengan aksen warna pembeda, serta pagination client-side (10–15 baris/halaman) yang berfungsi.
- [x] **Batch 3.5-03A:** Visual System "Analog Film Lab & Editorial Studio" (`#F4F0E8` / `#141312` / `#E04826`, darkroom `#141311`, Instrument Serif Italic + JetBrains Mono) aktif di `frontend/index.html`, `frontend/src/theme.css`, dan `DecorPhotoStrip.jsx`; route `/` menampilkan `LandingShowcasePage.jsx` untuk tamu tanpa redirect ke `/login`, klik brand `snapbox` saat guest mengarah ke `/`, dan `ProtectedRoute` (`/dashboard`, `/gallery`, `/admin`) tetap redirect ke `/login`.
- [x] **Batch 3.5-03A:** `vite build` exit `0` dan Automated Browser UI QA Desktop (`1440x900`) & Mobile (`390x844`) lulus pada `/`, `/login`, `/register`, `/camera` (`CONSOLE_ERRORS=0`, `PAGE_EXCEPTIONS=0`, `0` horizontal overflow).
- [x] **Batch 3.5-03B (`4d8e9d2`):** Stage 1 kamera menampilkan layout 2 kolom Live Contact Sheet + Analog Viewfinder HUD (`READY · 16:9` / `REC ●` & `FRAME 0X / 04`) di desktop, 4 slot terisi real-time selama sesi countdown (`midFilled >= 1`), serta 1 kolom + 4 slot horizontal sejajar 1 baris di mobile `390px` dengan `navSingleRow=true`, `0` overflow, alur 4 pose hingga `FinalStripPreview` lulus, `CONSOLE_ERRORS=0`, dan `PAGE_EXCEPTIONS=0`.
- [x] **Batch 3.5-04A (`2f53661`):** `dipAlgorithms.js` menambah 6 efek piksel `ImageData` murni (`Sepia Film`, `Duotone`, `Halftone`, `Pixelate`, `Ink Sketch`, `Film Grain`) dengan normalisasi proporsional & backward compatibility `processImageToDataUrl`; `PhotoEditor.jsx` + `theme.css` menampilkan DIP Pixel Lab 12 Live Photo Thumbnails (`144x81`, `12/12` distinct), preview debounced `480x270`, Hold-to-Compare (`Tahan untuk lihat asli` pointer & keyboard + badge `ASLI · ORIGINAL` pada `1280x720`), ekspor full-res `BUG-10` (`4 x 1280x720`), Mobile `390x844` `0` overflow (`390/390`), `CONSOLE_ERRORS=0`, dan `PAGE_EXCEPTIONS=0`.
- [x] **Batch 3.5-04B (`SB-P35-004B`):** `stripTemplates.js` menyediakan 9 frame artistik kurasi dengan Canvas clip shapes (`ellipse`, `arch`, `polaroid`, `zine`, `now_playing`, `pocket_crt`, `35mm film`, `grid 2x2`, `klasik editorial`) dan pemetaan aman ke enum resmi backend (`classic_vertical`, `modern_grid`, `vintage_film`); `PhotoStripComposer.jsx` menampilkan filter kategori (`9/3/3/3`), mini-preview SVG 9 frame, dan 3 tombol hiasan sejajar 1 baris; `FinalStripPreview.jsx` tampil 2 kolom Exhibition Reveal di desktop & 1 kolom di mobile (`390/390` `0` overflow), Save-Session API round-trip pakai frame baru `oval_archive` (`classic_vertical`) lulus HTTP `201` dan terhapus bersih (`HTTP 200`), `CONSOLE_ERRORS=0`, serta `PAGE_EXCEPTIONS=0`.
- [ ] Tersedia 11+ screenshot After v2 di `..\SnapBox-ui-audit-after\` untuk perbandingan Before vs After Owner serta `0` regresi pada suite E2E FASE 02 (`tests/e2e_phase2.mjs`) + FASE 03 (Batch 3.5-05).

## 11. Testing Checklist
- [x] `npm run build` (`vite build`) di `frontend/` (Batch 3.5-02, 3.5-03A, 3.5-03B, 3.5-04A & 3.5-04B).
- [x] Automated UI QA Desktop & Mobile (`390x844`) untuk verifikasi layout, visual system Analog Film Lab, guest-first landing `/`, 2-Column Live Contact Sheet Camera + 4-pose full flow, DIP Pixel Lab 12 Live Thumbnails + Hold-to-Compare + `BUG-10` `1280x720` export, 9-Frame Strip Composer + Save-Session API + Exhibition Reveal 2 Kolom, stepper, grid, badge, pagination, `ProtectedRoute`, `navSingleRow=true`, `consoleErrors=0`, `pageExceptions=0`, dan `scrollWidth <= clientWidth`.
- [x] Capture 11 screenshot After ke `..\SnapBox-ui-audit-after\` (Batch 3.5-02; pembaruan After v2 pada Batch 3.5-05).
- [ ] Regresi penuh `node tests/e2e_phase2.mjs` dan automated UI smoke suite FASE 03 (pada Batch 3.5-05).

## 12. Risiko dan Mitigasi
| Risiko | Dampak | Mitigasi |
| :--- | :--- | :--- |
| Perubahan CSS memecahkan tata letak di viewport sempit (`390px`) | Horizontal overflow atau tombol terpotong | Uji otomatis `scrollWidth <= clientWidth` dan inspect screenshot Before vs After di `390x844` |
| Refactor JSX pada `PhotoboothPage` / `PhotoEditor` / `AdminDashboard` mengganggu state atau selector E2E | Regresi alur Guest Mode atau filter DIP | Pertahankan kontrak state, handler, dan `aria-label`/teks aksi utama; jalankan regresi penuh E2E di Batch 3.5-05 |
| Penambahan pagination di `AdminDashboard` memengaruhi pencarian/filter akun | Data tersembunyi saat search aktif | Reset halaman aktif ke halaman 1 setiap kali query filter/search berubah |

## 13. Kriteria Kelulusan
- Seluruh task `P0` (`SB-P35-001` s.d. `SB-P35-005`) berstatus `VERIFIED` berdasarkan bukti aktual.
- Tidak ada regresi pada fitur FASE 02–03 maupun baseline local Docker (`0` sentuhan backend/DB/infra).
- Dokumentasi (`PHASE_03_5.md`, `PROJECT_STATE.md`, `ROADMAP.md`, `CHANGELOG.md`, `LAST_REPORT.md`, `CURRENT_TASK.md`) mutakhir dan disetujui Owner pada Phase Gate sebelum merge lokal ke `master`.

## 14. Format Laporan
Antigravity melaporkan hasil per batch task melalui `docs/handoff/LAST_REPORT.md` sesuai standar 9 bagian pada `docs/MASTER_PROMPT_ANTIGRAVITY.md`.

## 15. Status Fase
`IN PROGRESS` — **Batch 3.5-01 (`f14a8c2`), Batch 3.5-02 (`47e3cf3`), Batch 3.5-03A (`95461c6`), Batch 3.5-03B (`4d8e9d2`), dan Batch 3.5-04A (`2f53661`) berstatus `VERIFIED`, dan Batch 3.5-04B (`SB-P35-004B`) berstatus `COMPLETED` pada branch `phase-3.5/ui-ux-polish`; menunggu QC Mandor sebelum masuk ke Batch 3.5-05 (`SB-P35-005`: Capture Screenshot After v2, Regresi Penuh `e2e_phase2.mjs` + FASE 03, & Phase Gate Merge lokal ke `master`).**
