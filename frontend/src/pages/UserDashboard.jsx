import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';
import DecorPhotoStrip from '../components/DecorPhotoStrip';

export default function UserDashboard({ navigate }) {
  const { user } = useAuth();

  const firstName =
    user?.fullName?.trim()?.split(' ')[0] ||
    user?.email?.split('@')[0] ||
    'Pengguna';

  return (
    <div className="sb-dash-page">
      <div className="sb-dash-container">
        {/* Header: Greeting */}
        <div className="sb-dash-header">
          <div>
            <h1 className="sb-dash-greeting">Halo, {firstName}</h1>
            <p className="sb-dash-subgreeting">
              Selamat datang kembali di studio photobooth pribadi Anda.
            </p>
          </div>
        </div>

        {/* Main Studio Photobooth Hero Card (2-Column Desktop, 1-Column Mobile, Single CTA) */}
        <div className="sb-booth-card">
          <div className="sb-booth-copy">
            <span className="sb-booth-eyebrow">
              <Icon name="sparkle" size={13} />
              <span>Studio Digital Image Processing</span>
            </span>

            <h2 className="sb-booth-title">Studio Photobooth</h2>
            <p className="sb-booth-desc">
              Abadikan momen dalam rangkaian 4 pose otomatis, olah piksel secara langsung dengan algoritma citra digital, lalu cetak photo strip beresolusi penuh.
            </p>

            <ol className="sb-booth-steps">
              <li className="sb-booth-step">
                <span className="sb-booth-step-num">1</span>
                <span>
                  <strong>Ambil 4 pose</strong> dengan countdown otomatis 3 detik
                </span>
              </li>
              <li className="sb-booth-step">
                <span className="sb-booth-step-num">2</span>
                <span>
                  <strong>Edit 6 filter DIP</strong> serta atur kecerahan &amp; kontras
                </span>
              </li>
              <li className="sb-booth-step">
                <span className="sb-booth-step-num">3</span>
                <span>
                  <strong>Unduh &amp; simpan strip</strong> ke koleksi galeri pribadi Anda
                </span>
              </li>
            </ol>

            <div className="sb-booth-cta-row">
              <button
                type="button"
                className="sb-btn-primary"
                onClick={() => navigate('/camera')}
              >
                <Icon name="camera" size={18} />
                <span>Mulai sesi foto</span>
              </button>
            </div>
          </div>

          <div className="sb-booth-visual">
            <DecorPhotoStrip variant="dashboard" />
          </div>
        </div>

        {/* Gallery Section */}
        <div className="sb-gallery-section">
          <div>
            <h3 className="sb-gallery-section-title">Galeri foto</h3>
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
