# SnapBox — Changelog

Seluruh perubahan penting pada proyek SnapBox dicatat secara kronologis.

## [Unreleased — FASE 01] — 2026-11-23

### Added (Paket Final Freeze FASE 01 — `SB-P1-002`)
- `docs/audit/RAW_INSPECTION_DUMP.md` *(Sudah tertulis di disk lokal pada `SB-P1-001` — `VERIFIED`)*
- `README.md`
- `docs/BLUEPRINT.md` (konteks institusi, batasan RAM 16 GB, keputusan Owner Guest/Quick Booth Option 1, baseline lokal)
- `docs/PRD.md`
- `docs/RULES.md` (hierarki kebenaran, klasifikasi `NOT IMPLEMENTED`, pemisahan `ANON_KEY` vs secret sensitif, backup konsisten + restore test, migrasi eksplisit existing volume, audit privilege bersyarat, local Docker port binding hygiene, larangan `docker compose down -v`)
- `docs/PROJECT_STATE.md` (status 16 kriteria tanpa skor bobot buatan, status Git akurat 1 file audit untracked, sinkronisasi `SEC-03` ke FASE 04, temuan port binding `SEC-06`)
- `docs/ROADMAP.md`
- `docs/CHANGELOG.md`
- `docs/MASTER_PROMPT_ANTIGRAVITY.md`
- `docs/DEPLOYMENT_PLAN.md`
- `docs/audit/PROJECT_AUDIT_REPORT.md` (termasuk audit port binding `docker-compose.yml` untuk 6 layanan)
- `docs/phases/PHASE_TEMPLATE.md`
- `docs/phases/PHASE_01.md` (`SB-P1-002` berstatus `PENDING — APPROVED FOR EXECUTION — DOCUMENTATION ONLY`)
- `docs/phases/PHASE_02.md` (`PROPOSED — BELUM DISETUJUI OWNER`, 100% lokal & gratis, `SB-P2-001` s.d. `SB-P2-013` termasuk mitigasi port binding di `SB-P2-010`, keputusan privilege bersyarat, acceptance test RLS/RPC fleksibel)
- `docs/handoff/CURRENT_TASK.md`
- `docs/handoff/LAST_REPORT.md`

### Changed
- Tidak ada perubahan pada source code aplikasi, database, Docker, maupun `.env` selama FASE 01 (strict read-only audit).

### Historical Baseline (Dari `git log` sebelum FASE 01)
- `994b32b` — Abaikan `scratch/` (rewrite history via `git filter-branch`)
- `5a77e3d` / `21a1a6c` — Header template vintage film netral
- `04b1240` / `0b7d58b` — Fase E: profil dipindah ke popup navbar (`ProfileMenu.jsx`)
- `5003533` / `8740d2b` — Footer strip netral (template 1 dan 2)
- `43917fe` / `dfd7aea` — Mount `frontend/public` agar font persisten
- `34c2357` / `cab27b5` — Fase D: redesign `GalleryPage` dan `AdminDashboard` ke sistem desain minimalis
- `7d13f2f` — Fase C dan perbaikan kecil
- `0e383e7` / `f6015da` — Baseline: implementasi fase 1–5 awal & redesign fase A–B
