import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, requiredRole, navigate }) {
  const { user, role, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div style={styles.centerPage}>
        <div style={styles.spinnerCard}>
          <div style={styles.cameraIcon}>📸</div>
          <div style={styles.spinner}></div>
          <div style={styles.spinnerText}>Memeriksa Sesi SnapBox...</div>
        </div>
      </div>
    );
  }

  // Not logged in -> redirect to login
  if (!isAuthenticated) {
    navigate('/login');
    return null;
  }

  // Role check: Admin-only route accessed by a regular user
  if (requiredRole === 'admin' && role !== 'admin') {
    return (
      <div style={styles.centerPage}>
        <div style={styles.forbiddenCard}>
          <div style={styles.forbiddenIcon}>🚫</div>
          <h2 style={styles.forbiddenTitle}>Akses Khusus Administrator</h2>
          <p style={styles.forbiddenText}>
            Halaman ini hanya dapat diakses oleh akun dengan hak akses <strong>Administrator</strong>. Akun Anda saat ini memiliki role <strong>{role || 'User'}</strong>.
          </p>
          <div style={styles.forbiddenActions}>
            <button style={styles.backBtn} onClick={() => navigate('/dashboard')}>
              ← Kembali ke Dashboard Pengguna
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
    backgroundColor: '#FAFAFC',
    padding: '20px',
  },
  spinnerCard: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #EDE9FE',
    borderRadius: 20,
    padding: '40px',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 16,
    boxShadow: '0 10px 30px rgba(124, 58, 237, 0.08)',
  },
  cameraIcon: {
    fontSize: 36,
  },
  spinner: {
    width: 32,
    height: 32,
    border: '3px solid #EDE9FE',
    borderTopColor: '#7C3AED',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  spinnerText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: 600,
  },
  forbiddenCard: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #FEE2E2',
    borderRadius: 20,
    padding: '36px 32px',
    maxWidth: 480,
    textAlign: 'center',
    boxShadow: '0 10px 30px rgba(239, 68, 68, 0.08)',
  },
  forbiddenIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  forbiddenTitle: {
    fontSize: 22,
    fontWeight: 800,
    color: '#991B1B',
    margin: '0 0 10px',
  },
  forbiddenText: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 1.6,
    margin: '0 0 24px',
  },
  forbiddenActions: {
    display: 'flex',
    justifyContent: 'center',
  },
  backBtn: {
    backgroundColor: '#7C3AED',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: 10,
    padding: '12px 24px',
    fontSize: 14,
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 4px 14px rgba(124, 58, 237, 0.25)',
  },
};

