import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { savePhotoSession } from '../../services/auth';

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
  const { token } = useAuth();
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
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.badgeRow}>
          <span style={styles.badge}>🎉 Selesai & Siap Diunduh</span>
          <span style={styles.subBadge}>High-Resolution PNG</span>
        </div>
        <h2 style={styles.title}>Photo Strip Siap Dicetak & Disimpan!</h2>
        <p style={styles.subtitle}>
          Hasil karya photobooth digital Anda telah berhasil dikomposisikan dan siap disimpan ke Galeri Akun Anda.
        </p>
      </div>

      {/* Save Success Banner */}
      {saveSuccess && (
        <div style={styles.successCard}>
          <div style={styles.successIcon}>✅</div>
          <div>
            <div style={styles.successTitle}>Sesi Berhasil Disimpan Secara Permanen!</div>
            <div style={styles.successText}>
              4 foto asli, foto hasil edit, dan photo strip telah tersimpan di penyimpanan Docker lokal dan database. Kode sesi Anda: <strong>{saveSuccess.session_code}</strong>.
            </div>
          </div>
          <button
            style={styles.viewGalleryBtn}
            onClick={() => navigate('/gallery')}
          >
            Buka Galeri Saya →
          </button>
        </div>
      )}

      {/* Error Alert */}
      {errorMsg && (
        <div style={styles.errorAlert}>
          <span>⚠️</span>
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main Preview Card */}
      <div style={styles.previewCard}>
        <div style={styles.imageWrap}>
          <img
            src={stripDataUrl}
            alt="SnapBox Photo Strip Final"
            style={styles.stripImage}
          />
        </div>

        {/* Primary Action Buttons: Save & Download */}
        <div style={styles.actionButtonGroup}>
          {/* Save to DB Button */}
          {!saveSuccess ? (
            <button
              style={{
                ...styles.saveBtn,
                opacity: saving ? 0.75 : 1,
                cursor: saving ? 'not-allowed' : 'pointer',
              }}
              onClick={handleSaveSession}
              disabled={saving}
            >
              {saving ? (
                <>
                  <div style={styles.miniSpinner} />
                  <span>Menyimpan ke Database...</span>
                </>
              ) : (
                <>
                  <span style={{ fontSize: 18 }}>☁️</span>
                  <span>Simpan Sesi ke Galeri Akun</span>
                </>
              )}
            </button>
          ) : (
            <div style={styles.alreadySavedBadge}>
              <span>✓ Sesi Ini Sudah Tersimpan di Galeri</span>
            </div>
          )}

          {/* Direct Download Button */}
          <button style={styles.downloadBtn} onClick={handleDownload}>
            <span style={{ fontSize: 18 }}>💾</span>
            <span>Unduh File PNG</span>
          </button>
        </div>

        <div style={styles.downloadNote}>
          Gambar beresolusi tinggi siap dicetak fisik maupun disimpan sebagai koleksi pribadi.
        </div>
      </div>

      {/* Navigation & Action Options */}
      <div style={styles.actionsBar}>
        <button style={styles.secondaryBtn} onClick={onBackToComposer}>
          <span>🎨 Ubah Desain Strip</span>
        </button>

        <button style={styles.secondaryBtn} onClick={onBackToEditor}>
          <span>🖌️ Edit Efek Foto (DIP)</span>
        </button>

        <button style={styles.newSessionBtn} onClick={onNewSession}>
          <span>📸 Mulai Sesi Baru</span>
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    width: '100%',
    maxWidth: 780,
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 20,
    animation: 'fadeIn 0.35s ease',
  },
  header: {
    textAlign: 'center',
  },
  badgeRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 8,
  },
  badge: {
    fontSize: 12,
    fontWeight: 700,
    color: '#059669',
    backgroundColor: '#D1FAE5',
    padding: '4px 14px',
    borderRadius: 20,
  },
  subBadge: {
    fontSize: 12,
    fontWeight: 700,
    color: '#7C3AED',
    backgroundColor: '#F3E8FF',
    padding: '4px 12px',
    borderRadius: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 800,
    color: '#111827',
    margin: '0 0 6px',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    margin: 0,
    maxWidth: 540,
    lineHeight: 1.5,
  },
  successCard: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F0FDF4',
    border: '1.5px solid #BBF7D0',
    borderRadius: 16,
    padding: '16px 20px',
    gap: 16,
    boxShadow: '0 4px 14px rgba(16, 185, 129, 0.1)',
  },
  successIcon: {
    fontSize: 28,
  },
  successTitle: {
    fontSize: 15,
    fontWeight: 800,
    color: '#166534',
    marginBottom: 2,
  },
  successText: {
    fontSize: 13,
    color: '#15803D',
    lineHeight: 1.4,
  },
  viewGalleryBtn: {
    backgroundColor: '#166534',
    color: '#FFFFFF',
    border: 'none',
    padding: '10px 18px',
    borderRadius: 10,
    fontSize: 13,
    fontWeight: 700,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    boxShadow: '0 2px 8px rgba(22, 101, 52, 0.25)',
  },
  errorAlert: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FEF2F2',
    border: '1px solid #FEE2E2',
    color: '#991B1B',
    padding: '12px 18px',
    borderRadius: 12,
    fontSize: 13,
    fontWeight: 600,
  },
  previewCard: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #EDE9FE',
    borderRadius: 24,
    padding: '30px 28px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 22,
    boxShadow: '0 12px 35px -8px rgba(124, 58, 237, 0.12)',
    width: '100%',
  },
  imageWrap: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 16,
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: '100%',
  },
  stripImage: {
    maxWidth: '100%',
    maxHeight: '60vh',
    objectFit: 'contain',
    borderRadius: 8,
    boxShadow: '0 4px 14px rgba(0,0,0,0.25)',
  },
  actionButtonGroup: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    width: '100%',
    flexWrap: 'wrap',
  },
  saveBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    background: 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
    color: '#FFFFFF',
    border: 'none',
    padding: '13px 28px',
    borderRadius: 12,
    fontSize: 15,
    fontWeight: 800,
    boxShadow: '0 4px 16px rgba(124, 58, 237, 0.35)',
    transition: 'all 0.15s ease',
  },
  alreadySavedBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F0FDF4',
    color: '#166534',
    border: '1.5px solid #BBF7D0',
    padding: '12px 22px',
    borderRadius: 12,
    fontSize: 14,
    fontWeight: 700,
  },
  downloadBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#F9FAFB',
    color: '#1F2937',
    border: '1.5px solid #E5E7EB',
    padding: '12px 24px',
    borderRadius: 12,
    fontSize: 14,
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  miniSpinner: {
    width: 16,
    height: 16,
    border: '2px solid rgba(255, 255, 255, 0.4)',
    borderTopColor: '#FFFFFF',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  downloadNote: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  actionsBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    flexWrap: 'wrap',
    width: '100%',
  },
  secondaryBtn: {
    backgroundColor: '#FFFFFF',
    border: '1.5px solid #E5E7EB',
    color: '#374151',
    padding: '10px 18px',
    borderRadius: 10,
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
  },
  newSessionBtn: {
    backgroundColor: '#F3E8FF',
    border: '1.5px solid #DDD6FE',
    color: '#7C3AED',
    padding: '10px 18px',
    borderRadius: 10,
    fontSize: 13,
    fontWeight: 700,
    cursor: 'pointer',
  },
};
