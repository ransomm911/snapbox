import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateMyProfile } from '../services/auth';
import Icon from './Icon';

export default function ProfileMenu({ isOpen, onClose, triggerRef }) {
  const { user, token, refreshProfile } = useAuth();
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(user?.fullName || '');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });
  const menuRef = useRef(null);

  useEffect(() => {
    setNameInput(user?.fullName || '');
  }, [user?.fullName]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
        triggerRef?.current?.focus();
      }
    };

    const handleClickOutside = (e) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target) &&
        !triggerRef?.current?.contains(e.target)
      ) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose, triggerRef]);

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

  if (!isOpen) return null;

  const roleLabel = user?.role === 'admin' ? 'Administrator' : 'Pengguna';
  const initial = (user?.fullName || user?.email || 'U')[0].toUpperCase();

  return (
    <div className="sb-profile-menu" ref={menuRef} role="dialog" aria-label="Profil Pengguna">
      {/* Avatar, Full Name & Email */}
      <div className="sb-profile-header">
        <div className="sb-profile-avatar">{initial}</div>
        <div className="sb-profile-identity">
          <div className="sb-profile-fullname">{user?.fullName || 'Tanpa Nama'}</div>
          <div className="sb-profile-email">{user?.email || '-'}</div>
        </div>
      </div>

      {/* Label-value rows: Peran, ID pengguna */}
      <div className="sb-profile-details">
        <div className="sb-profile-row">
          <span className="sb-profile-label">Peran</span>
          <span className="sb-profile-val">{roleLabel}</span>
        </div>
        <div className="sb-profile-row">
          <span className="sb-profile-label">ID pengguna</span>
          <span className="sb-profile-val mono">{user?.id || '-'}</span>
        </div>
      </div>

      {/* Note */}
      <div className="sb-profile-note">
        Peran akun hanya bisa diubah oleh admin.
      </div>

      {/* Feedback banner */}
      {feedback.message && (
        <div className={`sb-profile-feedback ${feedback.type}`} role="alert">
          <Icon name={feedback.type === 'success' ? 'check' : 'alert'} size={14} />
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Edit Name Button or Form */}
      {editingName ? (
        <form onSubmit={handleUpdateName} className="sb-profile-edit-form">
          <div className="sb-field" style={{ gap: 4 }}>
            <label className="sb-label" htmlFor="popup-edit-name" style={{ fontSize: 11 }}>
              Nama lengkap
            </label>
            <input
              id="popup-edit-name"
              type="text"
              className="sb-input"
              style={{ height: 36, fontSize: 13, padding: '0 10px' }}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              disabled={saving}
              autoFocus
            />
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
            <button
              type="button"
              className="sb-btn-secondary"
              style={{ height: 32, padding: '0 12px', fontSize: 12, flex: 1 }}
              onClick={() => {
                setEditingName(false);
                setFeedback({ type: '', message: '' });
              }}
              disabled={saving}
            >
              Batal
            </button>
            <button
              type="submit"
              className="sb-btn-primary"
              style={{ height: 32, padding: '0 12px', fontSize: 12, flex: 1 }}
              disabled={saving}
            >
              {saving ? 'Menyimpan…' : 'Simpan'}
            </button>
          </div>
        </form>
      ) : (
        <button
          type="button"
          className="sb-profile-edit-btn"
          onClick={() => {
            setNameInput(user?.fullName || '');
            setFeedback({ type: '', message: '' });
            setEditingName(true);
          }}
        >
          Ubah nama
        </button>
      )}
    </div>
  );
}

