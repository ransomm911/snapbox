import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { savePhotoSession } from '../../services/auth';
import { resolveBackendTemplate } from '../../utils/stripTemplates';
import Icon from '../Icon';

export default function FinalStripPreview({
  stripDataUrl,
  originalPhotos = [],
  editedPhotos = [],
  templateName = 'classic_vertical',
  frameLabel = '',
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
  const [stripDims, setStripDims] = useState({ w: 0, h: 0 });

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
      const safeBackendTemplate = resolveBackendTemplate(templateName);
      const payload = {
        session_name: caption || 'Sesi Photobooth SnapBox',
        template_name: safeBackendTemplate,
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

  const displayFrameName = (frameLabel || templateName || 'classic_vertical').toUpperCase();
  const resText = stripDims.w && stripDims.h ? `${stripDims.w}×${stripDims.h} PX` : 'HIGH-DPI';

  return (
    <div className="sb-final-reveal-shell">
      <div className="sb-final-reveal-grid">
        {/* Left Column: Gallery Exhibition Artwork Mat */}
        <div className="sb-final-artwork-card">
          <div className="sb-final-artwork-mat">
            <img
              src={stripDataUrl}
              alt="SnapBox Photo Strip Final"
              className="sb-final-strip-img"
              onLoad={(e) => {
                const im = e.currentTarget;
                if (im.naturalWidth && im.naturalHeight) {
                  setStripDims({ w: im.naturalWidth, h: im.naturalHeight });
                }
              }}
            />
          </div>

          <div className="sb-final-artwork-meta">
            <span className="sb-mono-label">PNG · FULL-RES · {resText}</span>
            <span className="sb-mono-label sb-final-frame-tag">{displayFrameName}</span>
          </div>
        </div>

        {/* Right Column: Editorial Actions Panel */}
        <div className="sb-final-action-panel">
          <div className="sb-final-head">
            <span className="sb-mono-label sb-final-eyebrow">FOUR MOMENTS · ONE PRINT</span>
            <h2 className="sb-final-title">
              Hasil cetak <em className="sb-serif-italic">siap disimpan.</em>
            </h2>
            <p className="sb-final-desc">
              {isGuest
                ? 'Unduh berkas photo strip resolusi penuh langsung ke perangkat Anda. Masuk untuk menyimpan ke galeri akun.'
                : 'Simpan hasil cetak ke galeri akun SnapBox atau unduh file PNG beresolusi penuh.'}
            </p>
          </div>

          {/* Guest Mode Info Banner */}
          {isGuest && (
            <div className="sb-final-banner">
              <Icon name="alert" size={16} style={{ color: 'var(--accent)', flexShrink: 0 }} />
              <span>
                Mode Tamu aktif — photo strip hanya dapat diunduh langsung dan tidak tersimpan ke galeri akun.
              </span>
            </div>
          )}

          {/* Save Success Banner */}
          {saveSuccess && (
            <div className="sb-final-banner is-success">
              <Icon name="check" size={16} style={{ color: 'var(--accent)', flexShrink: 0 }} />
              <div className="sb-final-success-body">
                <span>
                  Sesi berhasil disimpan. Kode sesi: <strong>{saveSuccess.session_code}</strong>.
                </span>
                <button
                  type="button"
                  className="sb-btn-secondary sb-final-gallery-btn"
                  onClick={() => navigate('/gallery')}
                >
                  Buka galeri
                </button>
              </div>
            </div>
          )}

          {/* Error Banner */}
          {errorMsg && (
            <div className="sb-final-banner is-error">
              <Icon name="alert" size={16} style={{ flexShrink: 0 }} />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Primary Action CTAs */}
          <div className="sb-final-cta-stack">
            <button
              type="button"
              className="sb-btn-primary sb-btn-vermilion sb-final-btn-full"
              onClick={handleDownload}
            >
              <Icon name="download" size={16} />
              <span>Unduh file PNG</span>
            </button>

            {isGuest ? (
              <button
                type="button"
                className="sb-btn-secondary sb-final-btn-full"
                onClick={() => navigate('/login')}
              >
                <Icon name="lock" size={16} />
                <span>Masuk untuk simpan galeri</span>
              </button>
            ) : !saveSuccess ? (
              <button
                type="button"
                className="sb-btn-secondary sb-final-btn-full"
                onClick={handleSaveSession}
                disabled={saving}
              >
                <Icon name="save" size={16} />
                <span>{saving ? 'Menyimpan...' : 'Simpan ke galeri'}</span>
              </button>
            ) : (
              <div className="sb-btn-secondary sb-final-btn-full sb-final-saved-pill">
                <Icon name="check" size={16} style={{ color: 'var(--accent)' }} />
                <span>Sesi sudah tersimpan</span>
              </div>
            )}
          </div>

          {/* Secondary Studio Navigation */}
          <div className="sb-final-secondary-nav">
            <button type="button" className="sb-btn-secondary" onClick={onBackToComposer}>
              Ubah desain strip
            </button>

            <button type="button" className="sb-btn-secondary" onClick={onBackToEditor}>
              Edit filter foto
            </button>

            <button type="button" className="sb-btn-secondary sb-final-new-session" onClick={onNewSession}>
              Mulai sesi baru
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
