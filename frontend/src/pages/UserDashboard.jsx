import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateMyProfile } from '../services/auth';
import Icon from '../components/Icon';

export default function UserDashboard({ navigate }) {
  const { user, token, refreshProfile } = useAuth();
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(user?.fullName || '');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const firstName =
    user?.fullName?.trim()?.split(' ')[0] ||
    user?.email?.split('@')[0] ||
    'Pengguna';

  const handleUpdateName = async (e) => {
    e.preventDefault();
    if (!nameInput.trim()) {
      setFeedback({ type: 'error', message: 'Nama tidak boleh kosong.' });
      return;
    }

    setSaving(true);
    setFeedback({ type: '', message: '' });

    try {
      await updateMyProfile(token, { fullName: nameInput.trim() });
      await refreshProfile();
      setEditingName(false);
      setFeedback({ type: 'success', message: 'Nama profil berhasil diperbarui.' });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Gagal memperbarui profil.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="sb-dash-page">
      <div className="sb-dash-container">
        {/* Header: Greeting & Quick Action */}
        <div className="sb-dash-header">
          <div>
            <h1 className="sb-dash-greeting">Halo, {firstName}</h1>
            <p className="sb-dash-subgreeting">
              Kelola sesi foto, sesuaikan profil, atau buka studio photobooth.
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

        {/* Feedback Alert Banner */}
        {feedback.message && (
          <div
            className="sb-error-banner"
            style={{
              backgroundColor: feedback.type === 'success' ? 'var(--surface)' : 'var(--danger-bg)',
              borderColor: feedback.type === 'success' ? 'var(--line)' : 'var(--line)',
              color: feedback.type === 'success' ? 'var(--ink)' : 'var(--danger)',
            }}
            role="alert"
          >
            <Icon name={feedback.type === 'success' ? 'check' : 'alert'} size={18} />
            <span>{feedback.message}</span>
          </div>
        )}

        {/* Main Content Layout: Photobooth Card (Left) & Account (Right) */}
        <div className="sb-dash-main-grid">
          {/* Photobooth Panel (The only card) */}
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
                className="sb-btn-primary"
                onClick={() => navigate('/camera')}
              >
                <Icon name="camera" size={18} />
                <span>Buka photobooth</span>
              </button>
            </div>
          </div>

          {/* Account Details (Flat list, no nested cards) */}
          <div className="sb-account-panel">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 className="sb-account-title">Akun</h2>
              {!editingName && (
                <button
                  type="button"
                  className="sb-link"
                  style={{ fontSize: 13 }}
                  onClick={() => {
                    setNameInput(user?.fullName || '');
                    setEditingName(true);
                  }}
                >
                  Ubah nama
                </button>
              )}
            </div>

            {editingName ? (
              <form onSubmit={handleUpdateName} className="sb-form" style={{ marginTop: 8 }}>
                <div className="sb-field">
                  <label className="sb-label" htmlFor="edit-name-input">
                    Nama lengkap
                  </label>
                  <input
                    id="edit-name-input"
                    type="text"
                    className="sb-input"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    disabled={saving}
                    autoFocus
                  />
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                  <button
                    type="button"
                    className="sb-btn-secondary"
                    style={{ height: 36, padding: '0 16px', fontSize: 13 }}
                    onClick={() => setEditingName(false)}
                    disabled={saving}
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="sb-btn-primary"
                    style={{ height: 36, padding: '0 16px', fontSize: 13 }}
                    disabled={saving}
                  >
                    {saving ? 'Menyimpan…' : 'Simpan'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="sb-account-list">
                <div className="sb-account-row">
                  <span className="sb-account-label">Nama lengkap</span>
                  <span className="sb-account-val">{user?.fullName || '-'}</span>
                </div>
                <div className="sb-account-row">
                  <span className="sb-account-label">Email</span>
                  <span className="sb-account-val">{user?.email || '-'}</span>
                </div>
                <div className="sb-account-row">
                  <span className="sb-account-label">Peran</span>
                  <span className="sb-account-val">
                    {user?.role === 'admin' ? 'Administrator' : 'Pengguna'}
                  </span>
                </div>
                <div className="sb-account-row" style={{ borderBottom: 'none' }}>
                  <span className="sb-account-label">ID pengguna</span>
                  <span className="sb-account-val mono">{user?.id || '-'}</span>
                </div>
              </div>
            )}

            <div className="sb-account-note">
              Peran dan akses akun dikelola melalui kebijakan Row Level Security.
            </div>
          </div>
        </div>

        {/* Gallery Section: 1 line explanation + secondary button */}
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
