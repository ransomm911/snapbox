import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Icon from './Icon';

export default function ProtectedRoute({ children, requiredRole, navigate }) {
  const { role, loading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate('/login');
    }
  }, [loading, isAuthenticated, navigate]);

  if (loading) {
    return (
      <div style={styles.centerPage}>
        <div style={styles.spinnerCard}>
          <Icon name="camera" size={28} style={{ color: 'var(--accent)' }} />
          <div className="sb-spinner" />
          <div style={styles.spinnerText}>Memeriksa Sesi SnapBox...</div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  if (requiredRole === 'admin' && role !== 'admin') {
    return (
      <div style={styles.centerPage}>
        <div style={styles.forbiddenCard}>
          <div style={styles.forbiddenIconWrap}>
            <Icon name="shield" size={28} style={{ color: 'var(--danger)' }} />
          </div>
          <h2 style={styles.forbiddenTitle}>Akses Khusus Administrator</h2>
          <p style={styles.forbiddenText}>
            Halaman ini hanya dapat diakses oleh akun dengan hak akses{' '}
            <strong>Administrator</strong>. Akun Anda saat ini memiliki role{' '}
            <strong>{role || 'user'}</strong>.
          </p>
          <div style={styles.forbiddenActions}>
            <button
              type="button"
              className="sb-btn-primary"
              onClick={() => navigate('/dashboard')}
            >
              <span>Kembali ke Dashboard Pengguna</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return children;
}

const styles = {
  centerPage: {
    minHeight: 'calc(100vh - 70px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'var(--canvas)',
    padding: '20px',
  },
  spinnerCard: {
    backgroundColor: 'var(--surface)',
    border: '1px solid var(--line)',
    borderRadius: 'var(--r-card)',
    padding: '40px',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 16,
  },
  spinnerText: {
    fontSize: 14,
    color: 'var(--muted)',
    fontWeight: 500,
  },
  forbiddenCard: {
    backgroundColor: 'var(--surface)',
    border: '1px solid var(--line)',
    borderRadius: 'var(--r-card)',
    padding: '36px 32px',
    maxWidth: 480,
    textAlign: 'center',
  },
  forbiddenIconWrap: {
    width: 56,
    height: 56,
    margin: '0 auto 16px',
    borderRadius: 'var(--r-pill)',
    backgroundColor: 'var(--danger-bg)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  forbiddenTitle: {
    fontSize: 20,
    fontWeight: 600,
    color: 'var(--danger)',
    margin: '0 0 10px',
  },
  forbiddenText: {
    fontSize: 14,
    color: 'var(--muted)',
    lineHeight: 1.6,
    margin: '0 0 24px',
  },
  forbiddenActions: {
    display: 'flex',
    justifyContent: 'center',
  },
};
