import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';

export default function LoginPage({ navigate }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Silakan masukkan email dan password Anda.');
      return;
    }

    setLoading(true);
    try {
      const result = await login(email, password);
      if (result.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Login gagal. Periksa kembali email dan password Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sb-auth-page">
      <div className="sb-auth-shell">
        {/* Left Pane: Form */}
        <div className="sb-auth-form-pane">
          <div className="sb-auth-form-wrap">
            {/* Wordmark */}
            <div
              className="sb-auth-brand"
              onClick={() => navigate('/login')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && navigate('/login')}
            >
              snapbox
            </div>

            {/* Title & Subtitle */}
            <h1 className="sb-auth-title">Masuk</h1>
            <p className="sb-auth-subtitle">
              Masuk ke akun Anda untuk mengelola sesi dan koleksi foto.
            </p>

            {/* Error Banner */}
            {error && (
              <div className="sb-error-banner" role="alert">
                <Icon name="alert" size={18} />
                <span>{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="sb-form">
              {/* Email */}
              <div className="sb-field">
                <label className="sb-label" htmlFor="login-email">
                  Alamat email
                </label>
                <div className="sb-input-wrap">
                  <span className="sb-input-icon">
                    <Icon name="mail" size={18} />
                  </span>
                  <input
                    id="login-email"
                    type="email"
                    required
                    placeholder="nama@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="sb-input"
                    disabled={loading}
                    autoComplete="email"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="sb-field">
                <label className="sb-label" htmlFor="login-password">
                  Kata sandi
                </label>
                <div className="sb-input-wrap">
                  <span className="sb-input-icon">
                    <Icon name="lock" size={18} />
                  </span>
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="sb-input"
                    disabled={loading}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="sb-eye-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  >
                    <Icon name={showPassword ? 'eye-off' : 'eye'} size={18} />
                  </button>
                </div>
              </div>

              {/* Primary Submit Button */}
              <button
                type="submit"
                className="sb-btn-primary"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="sb-spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                    <span>Memverifikasi…</span>
                  </>
                ) : (
                  <span>Masuk</span>
                )}
              </button>
            </form>

            {/* Switch to Register */}
            <div className="sb-auth-switch">
              <span>Belum memiliki akun? </span>
              <button
                type="button"
                className="sb-link"
                onClick={() => navigate('/register')}
              >
                Daftar akun baru
              </button>
            </div>
          </div>
        </div>

        {/* Right Pane: Decorative Photo Strip (Pure CSS) */}
        <div className="sb-auth-strip-pane" aria-hidden="true">
          <div className="sb-decor-strip">
            <div className="sb-decor-frame" />
            <div className="sb-decor-frame" />
            <div className="sb-decor-frame" />
            <div className="sb-decor-frame" />
            <div className="sb-decor-strip-footer">snapbox</div>
          </div>
        </div>
      </div>
    </div>
  );
}
