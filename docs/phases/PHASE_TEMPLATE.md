# PHASE XX — Standard Phase Document Template

> Gunakan struktur 15 bagian di bawah ini secara konsisten untuk setiap dokumen fase baru di `docs/phases/PHASE_XX.md`.

## 1. Nama Fase
Tuliskan kode dan nama fase secara resmi (contoh: `PHASE 03 — Feature Completion & Guest Mode`).

## 2. Tujuan
Jelaskan tujuan utama dan nilai tambah terukur yang ingin dicapai pada fase ini.

## 3. Kondisi Awal
Ringkas kondisi aktual proyek berbasis bukti (merujuk `docs/PROJECT_STATE.md` dan `LAST_REPORT.md` fase sebelumnya) sebelum fase dimulai.

## 4. Target Akhir
Definisikan kondisi terukur yang harus tercapai agar fase dinyatakan selesai.

## 5. Task Breakdown

| Task ID | Deskripsi Pekerjaan | Prioritas | Status | Dependency |
| :--- | :--- | :---: | :---: | :--- |
| `SB-PX-001` | Deskripsi tugas spesifik dan terukur | `P0` | `PENDING` | Persetujuan fase sebelumnya |

*Status task valid:* `PENDING` | `IN PROGRESS` | `BLOCKED` | `FAILED` | `COMPLETED` | `VERIFIED`  
*Prioritas valid:* `P0` (Critical) | `P1` (Penting) | `P2` (Penyempurnaan) | `P3` (Opsional)

## 6. Prioritas Pekerjaan
Kelompokkan daftar Task ID ke dalam tingkat prioritas `P0`, `P1`, `P2`, `P3`, serta tuliskan batasan ruang lingkup yang secara eksplisit berada di luar fase ini.

## 7. Instruksi Teknis untuk Antigravity
Jabarkan langkah implementasi terukur per Task ID, prosedur keselamatan (backup/migrasi/rollback jika terkait DB/volume), serta batasan perubahan yang tidak boleh dilanggar.

## 8. File atau Komponen Terdampak
Daftarkan seluruh path file atau service yang akan dibuat, diubah, atau diuji pada fase ini beserta alasan singkatnya.

## 9. Dependency
Cantumkan seluruh prasyarat teknis, keputusan Owner, atau fase sebelumnya yang wajib terpenuhi sebelum fase dijalankan.

## 10. Acceptance Criteria
- [ ] Daftar kriteria objektif, terukur, dan berbasis bukti yang seluruhnya wajib lulus.

## 11. Testing Checklist
- [ ] Daftar perintah build, automated test, security check, dan regression test yang wajib dijalankan sesuai komponen terdampak.

## 12. Risiko dan Mitigasi

| Risiko | Dampak | Mitigasi |
| :--- | :--- | :--- |
| Deskripsi risiko teknis/keamanan/data | Dampak jika terjadi | Langkah pencegahan & pemulihan konkret |

## 13. Kriteria Kelulusan
- Seluruh task `P0` dan `P1` berstatus `VERIFIED` berdasarkan bukti aktual.
- Tidak ada regresi pada fitur sebelumnya maupun baseline local Docker.
- Dokumentasi (`PROJECT_STATE.md`, `CHANGELOG.md`, `PHASE_XX.md`) telah diperbarui.
- Disetujui secara eksplisit oleh Owner pada Phase Gate sebelum berlanjut ke fase berikutnya.

## 14. Format Laporan
Antigravity melaporkan hasil per task melalui `docs/handoff/LAST_REPORT.md` sesuai standar `docs/MASTER_PROMPT_ANTIGRAVITY.md`.

## 15. Status Fase
Isi dengan salah satu status resmi: `PROPOSED` | `IN PROGRESS` | `COMPLETED` | `VERIFIED`.
