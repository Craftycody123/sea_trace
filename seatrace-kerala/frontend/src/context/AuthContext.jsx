import { createContext, useEffect, useState } from "react";
import * as authService from "../services/auth";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  async function loadUser() {
    if (!authService.isAuthenticated()) {
      setLoading(false);
      return;
    }

    try {
      const me = await authService.currentUser();
      setUser(me);
    } catch {
      authService.logout();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUser();
  }, []);

  async function login(username, password) {
    const result = await authService.login(username, password);
    await loadUser();
    return result;
  }

  function logout() {
    authService.logout();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, reloadUser: loadUser }}>
      {children}
    </AuthContext.Provider>
  );
}
