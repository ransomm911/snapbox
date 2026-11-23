import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  getStoredSession,
  clearSession,
  loginUser,
  registerUser,
  logoutUser,
  fetchMyProfile,
} from '../services/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on app load / refresh
  const initAuth = useCallback(async () => {
    setLoading(true);
    const session = getStoredSession();

    if (session?.access_token) {
      setToken(session.access_token);
      setRole(session.role || 'user');

      try {
        // Verify with backend and fetch freshest profile
        const profile = await fetchMyProfile(session.access_token);
        setUser({
          id: profile.id,
          email: profile.email,
          fullName: profile.full_name || '',
          role: profile.role,
        });
        setRole(profile.role);
      } catch (err) {
        if (err?.status === 401) {
          console.warn('Stored session rejected (401), clearing local session.');
          clearSession();
          setUser(null);
          setRole(null);
          setToken(null);
        } else {
          console.warn('Session verification fallback to stored session:', err.message);
          // Fallback to stored token info if backend is briefly slow
          setUser({
            id: session.user?.id || session.decoded?.sub,
            email: session.user?.email || session.decoded?.email,
            fullName: session.user?.user_metadata?.full_name || '',
            role: session.role || 'user',
          });
        }
      }
    } else {
      setUser(null);
      setRole(null);
      setToken(null);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  // Login handler
  const login = async (email, password) => {
    const session = await loginUser({ email, password });
    setToken(session.access_token);
    setRole(session.role);

    // Fetch full profile from backend
    try {
      const profile = await fetchMyProfile(session.access_token);
      setUser({
        id: profile.id,
        email: profile.email,
        fullName: profile.full_name || '',
        role: profile.role,
      });
      setRole(profile.role);
      return { success: true, role: profile.role };
    } catch (err) {
      setUser({
        id: session.user?.id,
        email: session.user?.email,
        fullName: session.user?.user_metadata?.full_name || '',
        role: session.role,
      });
      return { success: true, role: session.role };
    }
  };

  // Register handler
  const register = async (email, password, fullName) => {
    await registerUser({ email, password, fullName });
    // After successful signup, immediately log the user in
    return await login(email, password);
  };

  // Logout handler
  const logout = async () => {
    await logoutUser();
    setUser(null);
    setRole(null);
    setToken(null);
  };

  // Re-fetch profile
  const refreshProfile = async () => {
    if (token) {
      try {
        const profile = await fetchMyProfile(token);
        setUser({
          id: profile.id,
          email: profile.email,
          fullName: profile.full_name || '',
          role: profile.role,
        });
        setRole(profile.role);
      } catch (err) {
        if (err?.status === 401) {
          clearSession();
          setUser(null);
          setRole(null);
          setToken(null);
        } else {
          console.error('Failed to refresh profile:', err);
        }
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        token,
        loading,
        isAuthenticated: !!user,
        isAdmin: role === 'admin',
        login,
        register,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

