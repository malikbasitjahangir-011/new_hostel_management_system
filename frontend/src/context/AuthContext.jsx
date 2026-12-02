import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { loginUser, setAccessToken, setUnauthorizedHandler } from "../service/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState({ accessToken: null, expiresIn: 0, user: null });

  const logout = useCallback(() => {
    setAccessToken(null);
    setSession({ accessToken: null, expiresIn: 0, user: null });
  }, []);

  const login = useCallback(async (credentials) => {
    const response = await loginUser(credentials);
    const { accessToken, expiresIn, user } = response.data;

    setAccessToken(accessToken);
    setSession({ accessToken, expiresIn, user });
    return response.data;
  }, []);

  const updateUser = useCallback((user) => {
    setSession((current) => ({ ...current, user }));
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  useEffect(() => {
    if (!session.accessToken || !session.expiresIn) {
      return undefined;
    }

    const timeoutId = window.setTimeout(logout, session.expiresIn * 1000);
    return () => window.clearTimeout(timeoutId);
  }, [session.accessToken, session.expiresIn, logout]);

  const value = useMemo(() => ({
    user: session.user,
    login,
    logout,
    updateUser
  }), [session.user, login, logout, updateUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
