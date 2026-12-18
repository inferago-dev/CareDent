import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { authApi, setToken, clearToken, getToken } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));

  // Clear React user state whenever any API call gets a 401 and clears the token.
  useEffect(() => {
    const onUnauthorized = () => setUser(null);
    window.addEventListener('caredent:unauthorized', onUnauthorized);
    return () => window.removeEventListener('caredent:unauthorized', onUnauthorized);
  }, []);

  // Restore the session on first load if a token is already stored.
  useEffect(() => {
    // `loading` already starts false when there is no token, so there is
    // nothing to restore and nothing to set.
    if (!getToken()) return undefined;
    const controller = new AbortController();
    authApi
      .me({ signal: controller.signal })
      .then((res) => setUser(res.user))
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        clearToken();
        setUser(null);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  /** Shared tail of every way in: keep the token, adopt the account. */
  const adopt = useCallback((res) => {
    setToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const login = useCallback(
    async (email, password) => {
      const res = await authApi.login(email, password);
      if (res.requiresOtp) return res;
      return adopt(res);
    },
    [adopt]
  );

  /** Signs in with a code emailed to the address, instead of a password. */
  const loginWithCode = useCallback(
    async (email, code) => adopt(await authApi.verifyOtp(email, code)),
    [adopt]
  );

  /**
   * Finishes a Google sign-in. The callback redirects back with a one-time
   * code rather than the session itself, so this is where the session is
   * actually collected.
   */
  const completeGoogleSignIn = useCallback(
    async (code) => adopt(await authApi.exchangeGoogleCode(code)),
    [adopt]
  );

  const register = useCallback(
    async (data) => {
      const res = await authApi.register(data);
      if (res.requiresOtp) return res;
      return adopt(res);
    },
    [adopt]
  );

  /**
   * Completes a reset from an emailed link. The API signs the account in on
   * success - they have just proved they hold the mailbox, and sending them
   * back to a login form is how people end up requesting a second link.
   */
  const resetPassword = useCallback(
    async (data) => adopt(await authApi.resetPassword(data)),
    [adopt]
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      /* the local session is cleared either way */
    }
    clearToken();
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (data) => {
    const res = await authApi.updateMe(data);
    setUser(res.user);
    return res.user;
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      login,
      loginWithCode,
      completeGoogleSignIn,
      register,
      resetPassword,
      logout,
      updateProfile,
    }),
    [user, loading, login, loginWithCode, completeGoogleSignIn, register, resetPassword, logout, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/* eslint-disable-next-line react-refresh/only-export-components --
   colocating the provider with its consumer hook is the documented React
   pattern; splitting them across modules to satisfy a Fast Refresh hint costs
   more than the hot-reload it buys. */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

export default AuthContext;
