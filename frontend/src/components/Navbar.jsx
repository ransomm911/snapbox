import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Icon from './Icon';
import ProfileMenu from './ProfileMenu';

export default function Navbar({ currentPath, navigate }) {
  const { user, isAdmin, isAuthenticated, logout } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const pillRef = useRef(null);

  useEffect(() => {
    setIsProfileOpen(false);
  }, [currentPath]);

  const handleLogout = async () => {
    setIsProfileOpen(false);
    await logout();
    navigate('/login');
  };

  const handleBrandClick = () => {
    navigate(isAuthenticated ? (isAdmin ? '/admin' : '/dashboard') : '/login');
  };

  return (
    <header className="sb-navbar">
      <div className="sb-navbar-container">
        {/* Brand Wordmark (lowercase, no tagline, no icon box) */}
        <div
          className="sb-brand-wordmark"
          onClick={handleBrandClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && handleBrandClick()}
        >
          snapbox
        </div>

        {/* Navigation Items */}
        <nav className="sb-nav" aria-label="Navigasi Utama">
          {isAuthenticated ? (
            <>
              <div className="sb-nav-links">
                {/* Dashboard Link */}
                <button
                  className={`sb-nav-link ${currentPath === '/dashboard' ? 'active' : ''}`}
                  onClick={() => navigate('/dashboard')}
                  type="button"
                >
                  <Icon name="home" size={18} />
                  <span>Dashboard</span>
                </button>

                {/* Photobooth Link */}
                <button
                  className={`sb-nav-link ${currentPath === '/camera' ? 'active' : ''}`}
                  onClick={() => navigate('/camera')}
                  type="button"
                >
                  <Icon name="camera" size={18} />
                  <span>Photobooth</span>
                </button>

                {/* Galeri Link */}
                <button
                  className={`sb-nav-link ${currentPath === '/gallery' ? 'active' : ''}`}
                  onClick={() => navigate('/gallery')}
                  type="button"
                >
                  <Icon name="image" size={18} />
                  <span>Galeri</span>
                </button>

                {/* Admin Link (Only for Admin, distinguished purely by shield icon) */}
                {isAdmin && (
                  <button
                    className={`sb-nav-link ${currentPath === '/admin' ? 'active' : ''}`}
                    onClick={() => navigate('/admin')}
                    type="button"
                  >
                    <Icon name="shield" size={18} />
                    <span>Panel Admin</span>
                  </button>
                )}
              </div>

              {/* Actions: User Profile Pill & Logout (outside sb-nav-links) */}
              <div className="sb-nav-actions">
                <div className="sb-profile-menu-container">
                  <button
                    ref={pillRef}
                    className="sb-user-pill"
                    onClick={() => setIsProfileOpen((prev) => !prev)}
                    type="button"
                    aria-haspopup="true"
                    aria-expanded={isProfileOpen}
                    title="Profil pengguna"
                  >
                    <div className="sb-user-avatar">
                      {(user?.fullName || user?.email || 'U')[0].toUpperCase()}
                    </div>
                    <span className="sb-user-name">
                      {user?.fullName || user?.email?.split('@')[0] || 'Pengguna'}
                    </span>
                    <Icon name="chevron-down" size={12} className="sb-user-pill-chevron" />
                  </button>

                  <ProfileMenu
                    isOpen={isProfileOpen}
                    onClose={() => setIsProfileOpen(false)}
                    triggerRef={pillRef}
                  />
                </div>

                <button
                  className="sb-logout-btn"
                  onClick={handleLogout}
                  title="Keluar dari akun"
                  type="button"
                >
                  <Icon name="logout" size={16} />
                  <span>Keluar</span>
                </button>
              </div>
            </>
          ) : (
            <div className="sb-nav-links sb-nav-guest-links">
              <span className="sb-chip sb-nav-guest-chip" aria-label="Status mode tamu">
                <Icon name="user" size={13} />
                <span>Mode Tamu</span>
              </span>
              <button
                className="sb-guest-btn sb-guest-btn-outline"
                onClick={() => navigate('/login')}
                type="button"
              >
                Masuk
              </button>
              <button
                className="sb-guest-btn sb-guest-btn-solid"
                onClick={() => navigate('/register')}
                type="button"
              >
                Daftar
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
