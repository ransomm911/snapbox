import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';

export default function RegisterPage({ navigate }) {
  const { register } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validations
    if (!fullName.trim()) {
      setError('Nama lengkap tidak boleh kosong.');
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      setError('Masukkan alamat email yang valid.');
      return;
    }

    if (password.length < 6) {
      setError('Kata sandi minimal harus terdiri dari 6 karakter.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok dengan kata sandi.');
      return;
    }

    setLoading(true);
    try {
      await register(email, password, fullName);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Registrasi akun gagal. Silakan coba kembali.');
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
            <h1 className="sb-auth-title">Buat akun</h1>
            <p className="sb-auth-subtitle">
              Daftar untuk mulai membuat dan menyimpan sesi photobooth Anda.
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
              {/* Full Name */}
              <div className="sb-field">
                <label className="sb-label" htmlFor="register-name">
                  Nama lengkap
                </label>
                <div className="sb-input-wrap">
                  <span className="sb-input-icon">
                    <Icon name="user" size={18} />
                  </span>
                  <input
                    id="register-name"
                    type="text"
                    required
                    placeholder="Budi Santoso"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="sb-input"
                    disabled={loading}
                    autoComplete="name"
                  />
                </div>
              </div>

              {/* Email */}
              <div className="sb-field">
                <label className="sb-label" htmlFor="register-email">
                  Alamat email
                </label>
                <div className="sb-input-wrap">
                  <span className="sb-input-icon">
                    <Icon name="mail" size={18} />
                  </span>
                  <input
                    id="register-email"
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
                <label className="sb-label" htmlFor="register-password">
                  Kata sandi (minimal 6 karakter)
                </label>
                <div className="sb-input-wrap">
                  <span className="sb-input-icon">
                    <Icon name="lock" size={18} />
                  </span>
                  <input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Minimal 6 karakter"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="sb-input"
                    disabled={loading}
                    autoComplete="new-password"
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

              {/* Confirm Password */}
              <div className="sb-field">
                <label className="sb-label" htmlFor="register-confirm-password">
                  Konfirmasi kata sandi
                </label>
                <div className="sb-input-wrap">
                  <span className="sb-input-icon">
                    <Icon name="lock" size={18} />
                  </span>
                  <input
                    id="register-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Ulangi kata sandi"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="sb-input"
                    disabled={loading}
                    autoComplete="new-password"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="sb-btn-primary"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="sb-spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                    <span>Mendaftarkan akun…</span>
                  </>
                ) : (
                  <span>Buat akun</span>
                )}
              </button>
            </form>

            {/* Switch to Login */}
            <div className="sb-auth-switch">
              <span>Sudah memiliki akun? </span>
              <button
                type="button"
                className="sb-link"
                onClick={() => navigate('/login')}
              >
                Masuk di sini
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
