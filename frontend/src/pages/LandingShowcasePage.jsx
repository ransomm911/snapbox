import Icon from '../components/Icon';
import DecorPhotoStrip from '../components/DecorPhotoStrip';

const FRAME_COLLECTIONS = [
  {
    id: 'classic_vertical',
    code: 'FMT-01 · STRIP 1×4',
    title: 'Klasik Vertikal',
    desc: 'Empat pose tersusun vertikal dengan margin kertas arsip hangat, cap tanggal, dan judul studio.',
    previewType: 'classic',
  },
  {
    id: 'modern_grid',
    code: 'FMT-02 · MATRIX 2×2',
    title: 'Grid 2x2 Editorial',
    desc: 'Komposisi contact sheet 2×2 berbingkai tegas untuk hasil cetak persegi panjang yang seimbang.',
    previewType: 'grid',
  },
  {
    id: 'vintage_film',
    code: 'FMT-03 · NEGATIVE 35MM',
    title: '35mm Vintage Film',
    desc: 'Tampilan seluloid kamar gelap lengkap dengan lubang sprocket 35mm dan kode bingkai analog.',
    previewType: 'vintage',
  },
];

const WORKFLOW_STEPS = [
  {
    num: '01',
    title: 'Pose di Kamera',
    desc: 'Aktifkan kamera, atur mode cermin, dan ambil 4 pose beruntun dengan hitung mundur otomatis 3 detik.',
  },
  {
    num: '02',
    title: 'Pilih Efek & Warna',
    desc: 'Eksplorasi 12 efek foto studio serta atur kecerahan dan kontras langsung di browser—dari film analog, Duotone, Halftone, hingga sketsa tinta.',
  },
  {
    num: '03',
    title: 'Susun & Unduh PNG',
    desc: 'Pilih format frame arsip, sesuaikan palet warna, lalu unduh strip resolusi penuh atau simpan ke galeri.',
  },
];

function FrameMiniPreview({ type }) {
  if (type === 'grid') {
    return (
      <div className="sb-frame-mini sb-frame-mini-grid" aria-hidden="true">
        <div className="sb-frame-mini-grid-cells">
          <span className="sb-frame-mini-cell is-warm" />
          <span className="sb-frame-mini-cell is-bw" />
          <span className="sb-frame-mini-cell is-vivid" />
          <span className="sb-frame-mini-cell is-retro" />
        </div>
        <div className="sb-frame-mini-cap">2×2 · CONTACT</div>
      </div>
    );
  }

  if (type === 'vintage') {
    return (
      <div className="sb-frame-mini sb-frame-mini-vintage" aria-hidden="true">
        <div className="sb-frame-mini-sprockets">
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} />
          ))}
        </div>
        <div className="sb-frame-mini-strip-cells">
          <span className="sb-frame-mini-cell is-film-1" />
          <span className="sb-frame-mini-cell is-film-2" />
          <span className="sb-frame-mini-cell is-film-3" />
          <span className="sb-frame-mini-cell is-film-4" />
        </div>
        <div className="sb-frame-mini-sprockets">
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="sb-frame-mini sb-frame-mini-classic" aria-hidden="true">
      <div className="sb-frame-mini-strip-cells">
        <span className="sb-frame-mini-cell is-warm" />
        <span className="sb-frame-mini-cell is-bw" />
        <span className="sb-frame-mini-cell is-vivid" />
        <span className="sb-frame-mini-cell is-retro" />
      </div>
      <div className="sb-frame-mini-cap">SNAPBOX · 1×4</div>
    </div>
  );
}

export default function LandingShowcasePage({ navigate }) {
  return (
    <main className="sb-landing-page">
      <div className="sb-landing-container">
        {/* Hero Editorial (2-Column Desktop, 1-Column Mobile) */}
        <section className="sb-landing-hero" aria-label="Pengenalan Studio SnapBox">
          <div className="sb-landing-hero-copy">
            <span className="sb-mono-label sb-landing-eyebrow">
              ANALOG FILM LAB · PHOTO STUDIO
            </span>

            <h1 className="sb-landing-headline">
              Abadikan momen,{' '}
              <em className="sb-serif-italic">bentuk karyamu.</em>
            </h1>

            <p className="sb-landing-lead">
              Ambil 4 pose otomatis dari kamera Anda, kreasikan 12 efek foto dan 9 frame artistik langsung di browser, lalu unduh photo strip PNG resolusi penuh atau simpan ke galeri.
            </p>

            <div className="sb-landing-cta-row">
              <button
                type="button"
                className="sb-btn-primary sb-btn-vermilion sb-landing-cta-main"
                onClick={() => navigate('/camera')}
              >
                <Icon name="camera" size={18} />
                <span>Mulai Photobooth</span>
              </button>

              <button
                type="button"
                className="sb-btn-secondary sb-landing-cta-sec"
                onClick={() => navigate('/login')}
              >
                <span>Masuk / Simpan Galeri</span>
                <Icon name="arrow-right" size={16} />
              </button>
            </div>

            <div className="sb-landing-specs" aria-label="Spesifikasi Teknis Studio">
              <span>01 · 4 POSE AUTO</span>
              <span className="sb-landing-spec-sep" aria-hidden="true">|</span>
              <span>02 · 12 EFEK &amp; 9 FRAME</span>
              <span className="sb-landing-spec-sep" aria-hidden="true">|</span>
              <span>03 · FULL-RES PNG</span>
            </div>
          </div>

          <div className="sb-landing-hero-stage">
            <div className="sb-landing-stage-meta">
              <span className="sb-mono-label">PLATE 01 · ARCHIVAL STRIPS</span>
              <span className="sb-landing-stage-status">READY</span>
            </div>
            <DecorPhotoStrip variant="landing" />
          </div>
        </section>

        {/* Section 2: Koleksi Frame Studio */}
        <section className="sb-landing-section" aria-labelledby="landing-frames-heading">
          <div className="sb-landing-section-head">
            <div>
              <span className="sb-mono-label sb-landing-section-kicker">KATALOG CETAK STUDIO</span>
              <h2 id="landing-frames-heading" className="sb-landing-section-title">
                Koleksi Frame Studio
              </h2>
            </div>
            <p className="sb-landing-section-sub">
              Sembilan frame artistik kurasi siap pakai yang dirancang untuk cetak jernih dan proporsional.
            </p>
          </div>

          <div className="sb-frame-catalog-grid">
            {FRAME_COLLECTIONS.map((item) => (
              <article key={item.id} className="sb-frame-card">
                <div className="sb-frame-card-stage">
                  <FrameMiniPreview type={item.previewType} />
                </div>

                <div className="sb-frame-card-body">
                  <span className="sb-mono-label sb-frame-card-tag">{item.code}</span>
                  <h3 className="sb-frame-card-title">{item.title}</h3>
                  <p className="sb-frame-card-desc">{item.desc}</p>

                  <button
                    type="button"
                    className="sb-btn-secondary sb-frame-card-btn"
                    onClick={() => navigate('/camera')}
                  >
                    <Icon name="camera" size={15} />
                    <span>Coba di Kamera</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Section 3: Cara Kerja */}
        <section className="sb-landing-section" aria-labelledby="landing-how-heading">
          <div className="sb-landing-section-head">
            <div>
              <span className="sb-mono-label sb-landing-section-kicker">ALUR KERJA LAB</span>
              <h2 id="landing-how-heading" className="sb-landing-section-title">
                Cara Kerja
              </h2>
            </div>
            <p className="sb-landing-section-sub">
              Tanpa instalasi, tanpa watermark, langsung dari kamera ke strip cetak.
            </p>
          </div>

          <div className="sb-how-grid">
            {WORKFLOW_STEPS.map((step) => (
              <div key={step.num} className="sb-how-card">
                <div className="sb-how-card-top">
                  <span className="sb-mono-label sb-how-num">{step.num}</span>
                  <span className="sb-how-rule" aria-hidden="true" />
                </div>
                <h3 className="sb-how-title">{step.title}</h3>
                <p className="sb-how-desc">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA Bar */}
        <section className="sb-landing-bottom-bar" aria-label="Mulai Sesi Sekarang">
          <div className="sb-landing-bottom-copy">
            <span className="sb-mono-label sb-landing-bottom-kicker">QUICK BOOTH · TANPA LOGIN</span>
            <h2 className="sb-landing-bottom-title">
              Siap mencetak strip pertama Anda?
            </h2>
          </div>
          <div className="sb-landing-bottom-actions">
            <button
              type="button"
              className="sb-btn-primary sb-btn-vermilion"
              onClick={() => navigate('/camera')}
            >
              <Icon name="camera" size={17} />
              <span>Mulai Photobooth</span>
            </button>
            <button
              type="button"
              className="sb-btn-secondary"
              onClick={() => navigate('/register')}
            >
              <span>Daftar Akun</span>
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
