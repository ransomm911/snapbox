/**
 * SnapBox — App.jsx
 * Phase 2: Client-side router with Authentication & RBAC
 *
 * Routes (no external router lib — uses window.location + history API):
 *   /            → redirect based on auth state
 *   /login       → LoginPage
 *   /register    → RegisterPage
 *   /dashboard   → ProtectedRoute → UserDashboard
 *   /admin       → ProtectedRoute(admin) → AdminDashboard
 *   /camera      → ProtectedRoute → PhotoboothPage
 *   /gallery     → ProtectedRoute → GalleryPage
 */

import { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import PhotoboothPage from './pages/PhotoboothPage';
import GalleryPage from './pages/GalleryPage';

// ─── Simple client-side router ────────────────────────────────────────────────

function getPath() {
  return window.location.pathname || '/';
}

function navigate(path) {
  window.history.pushState(null, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

// ─── Root redirect based on auth state ───────────────────────────────────────

function RootRedirect() {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated) {
      navigate('/login');
    } else if (isAdmin) {
      navigate('/admin');
    } else {
      navigate('/dashboard');
    }
  }, [isAuthenticated, isAdmin, loading]);

  return (
    <div className="sb-loading-screen">
      <div className="sb-spinner" />
      <div className="sb-loading-text">Memuat…</div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [path, setPath] = useState(getPath);

  // Listen for browser back/forward and programmatic navigate()
  useEffect(() => {
    const onPop = () => setPath(getPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Determine whether to show the Navbar (hide on login/register)
  const hideNavbar = path === '/login' || path === '/register';

  return (
    <div
      className={path === '/camera' ? 'theme-dark' : ''}
      style={{ minHeight: '100vh', backgroundColor: 'var(--canvas)' }}
    >
      {!hideNavbar && <Navbar navigate={navigate} currentPath={path} />}

      {path === '/' && <RootRedirect />}

      {path === '/login' && (
        <LoginPage navigate={navigate} />
      )}

      {path === '/register' && (
        <RegisterPage navigate={navigate} />
      )}

      {path === '/dashboard' && (
        <ProtectedRoute navigate={navigate}>
          <UserDashboard navigate={navigate} />
        </ProtectedRoute>
      )}

      {path === '/admin' && (
        <ProtectedRoute navigate={navigate} requiredRole="admin">
          <AdminDashboard navigate={navigate} />
        </ProtectedRoute>
      )}

      {path === '/camera' && (
        <ProtectedRoute navigate={navigate}>
          <PhotoboothPage navigate={navigate} />
        </ProtectedRoute>
      )}

      {path === '/gallery' && (
        <ProtectedRoute navigate={navigate}>
          <GalleryPage navigate={navigate} />
        </ProtectedRoute>
      )}

      {/* 404 — unknown routes */}
      {!['/', '/login', '/register', '/dashboard', '/admin', '/camera', '/gallery'].includes(path) && (
        <NotFound navigate={navigate} />
      )}
    </div>
  );
}

// ─── 404 Page ─────────────────────────────────────────────────────────────────

function NotFound({ navigate }) {
  return (
    <div className="sb-not-found-screen">
      <div className="sb-not-found-card">
        <h1 className="sb-not-found-title">Halaman tidak ditemukan</h1>
        <p className="sb-not-found-desc">
          Halaman yang Anda tuju tidak tersedia atau telah dipindahkan.
        </p>
        <button
          type="button"
          className="sb-not-found-btn"
          onClick={() => navigate('/dashboard')}
        >
          Kembali ke dashboard
        </button>
      </div>
    </div>
  );
}
