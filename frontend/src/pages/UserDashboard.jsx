import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';

export default function UserDashboard({ navigate }) {
  const { user } = useAuth();

  const firstName =
    user?.fullName?.trim()?.split(' ')[0] ||
    user?.email?.split('@')[0] ||
    'Pengguna';

  return (
    <div className="sb-dash-page">
      <div className="sb-dash-container">
        {/* Header: Greeting & Quick Action */}
        <div className="sb-dash-header">
          <div>
            <h1 className="sb-dash-greeting">Halo, {firstName}</h1>
            <p className="sb-dash-subgreeting">
              Mulai sesi foto baru atau lihat hasil sebelumnya.
            </p>
          </div>
          <button
            type="button"
            className="sb-btn-primary"
            onClick={() => navigate('/camera')}
          >
            <Icon name="camera" size={18} />
            <span>Mulai sesi foto</span>
          </button>
        </div>

        {/* Photobooth Panel (Full width, max 1040px) */}
        <div className="sb-booth-card">
          <div>
            <h2 className="sb-booth-title">Photobooth</h2>
            <p className="sb-booth-desc" style={{ marginTop: 4 }}>
              Ambil 4 foto, pilih filter, lalu simpan sebagai strip.
            </p>
          </div>

          {/* Two tilted CSS-only decorative photo strips */}
          <div className="sb-booth-strip-container" aria-hidden="true">
            <div className="sb-decor-strip tilt-left">
              <div className="sb-decor-frame" />
              <div className="sb-decor-frame" />
              <div className="sb-decor-frame" />
              <div className="sb-decor-frame" />
              <div className="sb-decor-strip-footer">snapbox</div>
            </div>

            <div className="sb-decor-strip tilt-right">
              <div className="sb-decor-frame" />
              <div className="sb-decor-frame" />
              <div className="sb-decor-frame" />
              <div className="sb-decor-frame" />
              <div className="sb-decor-strip-footer">snapbox</div>
            </div>
          </div>

          <div>
            <button
              type="button"
              className="sb-btn-secondary"
              onClick={() => navigate('/camera')}
            >
              <Icon name="camera" size={18} />
              <span>Buka photobooth</span>
            </button>
          </div>
        </div>

        {/* Gallery Section */}
        <div className="sb-gallery-section">
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: 'var(--ink)', margin: '0 0 4px' }}>
              Galeri foto
            </h3>
            <p className="sb-gallery-desc">
              Lihat dan unduh koleksi hasil cetak photo strip sesi terdahulu Anda.
            </p>
          </div>
          <button
            type="button"
            className="sb-btn-secondary"
            onClick={() => navigate('/gallery')}
          >
            <Icon name="image" size={18} />
            <span>Buka galeri</span>
          </button>
        </div>
      </div>
    </div>
  );
}
