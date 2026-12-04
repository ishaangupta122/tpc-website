import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authApi } from "../lib/api";
import {
  AUTH_EXPIRED_EVENT,
  clearSession,
  getStoredUser,
  getToken,
  isTokenExpired,
  storeSession,
} from "../lib/auth";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const token = getToken();
    return token && !isTokenExpired(token) ? getStoredUser() : null;
  });

  const login = useCallback(async (email, password) => {
    const { accessToken, user: profile } = await authApi.login(email, password);
    storeSession(accessToken, profile);
    setUser(profile);
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  useEffect(() => {
    if (user) authApi.me().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    window.addEventListener(AUTH_EXPIRED_EVENT, logout);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, logout);
  }, [logout]);

  useEffect(() => {
    const timer = setInterval(() => {
      const token = getToken();
      if (user && (!token || isTokenExpired(token))) logout();
    }, 30_000);
    return () => clearInterval(timer);
  }, [user, logout]);

  const value = useMemo(
    () => ({ user, isAuthenticated: Boolean(user), login, logout }),
    [user, login, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
};
