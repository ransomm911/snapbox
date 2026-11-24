import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { savePhotoSession } from '../../services/auth';
import Icon from '../Icon';

export default function FinalStripPreview({
  stripDataUrl,
  originalPhotos = [],
  editedPhotos = [],
  templateName = 'classic_vertical',
  backgroundColor = '#FFFFFF',
  caption = 'SnapBox Studio',
  onBackToComposer,
  onBackToEditor,
  onNewSession,
  navigate,
}) {
  const { token, isAuthenticated } = useAuth();
  const isGuest = !isAuthenticated || !token;
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleDownload = () => {
    if (!stripDataUrl) return;
    const link = document.createElement('a');
    link.download = `SnapBox_PhotoStrip_${Date.now()}.png`;
    link.href = stripDataUrl;
    link.click();
  };

  const handleSaveSession = async () => {
    if (!token) {
      setErrorMsg('Sesi login telah kedaluwarsa. Silakan login kembali.');
      return;
    }
    if (saving || saveSuccess) return;

    setSaving(true);
    setErrorMsg('');

    try {
      const payload = {
        session_name: caption || 'Sesi Photobooth SnapBox',
        template_name: templateName,
        background_color: backgroundColor,
        original_photos: originalPhotos,
        edited_photos: editedPhotos.length > 0 ? editedPhotos : originalPhotos,
        strip_photo: stripDataUrl,
      };

      const result = await savePhotoSession(token, payload);
      setSaveSuccess(result);
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menyimpan sesi ke database.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ width: '100%', maxWidth: 740, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Title Header */}
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ fontSize: 26, fontWeight: 600, color: 'var(--ink)', margin: '0 0 6px', letterSpacing: '-0.02em' }}>
          Pratinjau akhir
        </h2>
        <p style={{ fontSize: 14, color: 'var(--muted)', margin: 0, lineHeight: 1.5 }}>
          {isGuest
            ? 'Unduh berkas photo strip langsung ke perangkat Anda. Masuk untuk menyimpan sesi ke galeri akun.'
            : 'Simpan sesi ke galeri akun atau unduh berkas photo strip.'}
        </p>
      </div>

      {/* Guest Mode Info Banner */}
      {isGuest && (
        <div className="sb-status-line" style={{ justifyContent: 'center' }}>
          <Icon name="alert" size={16} style={{ color: 'var(--accent)' }} />
          <span>
            Mode Tamu aktif — photo strip hanya dapat diunduh langsung dan tidak tersimpan ke galeri akun.
          </span>
        </div>
      )}

      {/* Status Line */}
      {saveSuccess && (
        <div className="sb-status-line" style={{ justifyContent: 'center' }}>
          <Icon name="check" size={16} style={{ color: 'var(--accent)' }} />
          <span>
            Sesi berhasil disimpan. Kode sesi: <strong>{saveSuccess.session_code}</strong>.
          </span>
          <button
            type="button"
            className="sb-btn-secondary"
            onClick={() => navigate('/gallery')}
            style={{ height: 32, padding: '0 14px', fontSize: 12, marginLeft: 8 }}
          >
            Buka galeri
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="sb-status-line error" style={{ justifyContent: 'center' }}>
          <Icon name="alert" size={16} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main Preview Card */}
      <div
        style={{
          width: '100%',
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--line)',
          borderRadius: 'var(--r-card)',
          padding: '28px 24px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 22,
        }}
      >
        <div
          style={{
            backgroundColor: 'var(--canvas)',
            border: '1px solid var(--line)',
            borderRadius: 'var(--r-img)',
            padding: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            maxWidth: '100%',
          }}
        >
          <img
            src={stripDataUrl}
            alt="SnapBox Photo Strip Final"
            style={{
              maxWidth: '100%',
              maxHeight: '60vh',
              objectFit: 'contain',
              borderRadius: 'var(--r-img)',
            }}
          />
        </div>

        {/* Primary Action Buttons: Save & Download */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          {isGuest ? (
            <>
              <button
                type="button"
                className="sb-btn-primary"
                onClick={handleDownload}
              >
                <Icon name="download" size={16} />
                <span>Unduh file PNG</span>
              </button>

              <button
                type="button"
                className="sb-btn-secondary"
                onClick={() => navigate('/login')}
              >
                <Icon name="lock" size={16} />
                <span>Masuk untuk simpan galeri</span>
              </button>
            </>
          ) : (
            <>
              {!saveSuccess ? (
                <button
                  type="button"
                  className="sb-btn-primary"
                  onClick={handleSaveSession}
                  disabled={saving}
                >
                  <Icon name="save" size={16} />
                  <span>{saving ? 'Menyimpan...' : 'Simpan sesi'}</span>
                </button>
              ) : (
                <div
                  className="sb-btn-secondary"
                  style={{ cursor: 'default', opacity: 0.9 }}
                >
                  <Icon name="check" size={16} style={{ color: 'var(--accent)' }} />
                  <span>Sesi sudah tersimpan</span>
                </div>
              )}

              <button
                type="button"
                className="sb-btn-secondary"
                onClick={handleDownload}
              >
                <Icon name="download" size={16} />
                <span>Unduh file PNG</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Bottom Navigation Options */}
      <div className="sb-actions-bar" style={{ justifyContent: 'center', gap: 12 }}>
        <button type="button" className="sb-btn-secondary" onClick={onBackToComposer}>
          Ubah desain strip
        </button>

        <button type="button" className="sb-btn-secondary" onClick={onBackToEditor}>
          Edit filter foto
        </button>

        <button type="button" className="sb-btn-secondary" onClick={onNewSession}>
          Mulai sesi baru
        </button>
      </div>
    </div>
  );
}
